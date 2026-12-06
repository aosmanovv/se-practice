// "Explain availability": a short, student-friendly explanation of a decision that
// canBook / availabilityReason already made.
//
// The booking rules stay the source of truth. Nothing in this file decides
// availability or touches bookings: the explanation only describes a decision it is given.
// Both the input and whatever an adapter returns are treated as untrusted data.
// No network, no secret and no provider SDK live in this file; a real provider
// would be plugged in later as another ExplainAdapter behind a server.

import type { ReasonCode } from './booking'

export type { ReasonCode }

export const REASON_CODES: readonly ReasonCode[] = [
  'invalid_time',
  'past_time',
  'too_long',
  'room_blocked',
  'overlap',
  'available',
]

export type ExplainInput = {
  roomLabel: string // 1-60 characters after trimming
  start: string // "HH:MM"
  end: string // "HH:MM"
  isAvailable: boolean // from canBook
  reasonCode: ReasonCode // from availabilityReason
}

export type ExplainOutput = { explanation: string }

// An adapter turns validated input into text. It receives an AbortSignal that fires on timeout.
export type ExplainAdapter = (input: ExplainInput, signal: AbortSignal) => Promise<unknown>

export type ExplainResult = {
  explanation: string
  source: 'model' | 'fallback'
  // Why the fallback was used (for logs and tests); absent when the model text was accepted.
  fallbackReason?: string
}

// The instruction a real model adapter would send as its system prompt (prompt C, chosen in
// lab-report.md section 5.4). The mock adapter does not read it.
export const SYSTEM_INSTRUCTION = `Explain a room availability decision to a student in one or two short, friendly sentences. The decision in isAvailable is final and comes from the booking rules; reasonCode says why. Use only the facts in the input and do not invent anything. Reply only with {"explanation": "..."}.

Example
Input: {"roomLabel": "Room 205", "start": "09:00", "end": "11:30", "isAvailable": false, "reasonCode": "too_long"}
Output: {"explanation": "Room 205 is not available from 09:00 to 11:30, because a booking can be at most 120 minutes long."}`

export const MAX_EXPLANATION_LENGTH = 280
export const MAX_SENTENCES = 2
export const MAX_LABEL_LENGTH = 60
export const DEFAULT_TIMEOUT_MS = 3000

// ---------- input validation ----------

const TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$|^24:00$/
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/

export type InputCheck = { ok: true; input: ExplainInput } | { ok: false; problem: string }

export function validateInput(value: unknown): InputCheck {
  if (typeof value !== 'object' || value === null) return { ok: false, problem: 'input is not an object' }
  const v = value as Record<string, unknown>

  if (typeof v.roomLabel !== 'string') return { ok: false, problem: 'roomLabel is not a string' }
  const roomLabel = v.roomLabel.trim()
  if (roomLabel.length < 1 || roomLabel.length > MAX_LABEL_LENGTH) {
    return { ok: false, problem: 'roomLabel must be 1-60 characters' }
  }
  if (CONTROL_CHARS.test(roomLabel)) return { ok: false, problem: 'roomLabel has control characters' }

  if (typeof v.start !== 'string' || !TIME_PATTERN.test(v.start)) {
    return { ok: false, problem: 'start is not HH:MM' }
  }
  if (typeof v.end !== 'string' || !TIME_PATTERN.test(v.end)) {
    return { ok: false, problem: 'end is not HH:MM' }
  }
  if (typeof v.isAvailable !== 'boolean') return { ok: false, problem: 'isAvailable is not a boolean' }
  if (typeof v.reasonCode !== 'string' || !REASON_CODES.includes(v.reasonCode as ReasonCode)) {
    return { ok: false, problem: 'reasonCode is not one of the six codes' }
  }
  const reasonCode = v.reasonCode as ReasonCode
  // The two deterministic values must agree; if they do not, something upstream is wrong.
  if (v.isAvailable !== (reasonCode === 'available')) {
    return { ok: false, problem: 'isAvailable and reasonCode disagree' }
  }

  return { ok: true, input: { roomLabel, start: v.start, end: v.end, isAvailable: v.isAvailable, reasonCode } }
}

// ---------- output validation ----------

function normalizeTime(text: string): string {
  const [h, m] = text.split(':')
  return `${h.padStart(2, '0')}:${m}`
}

function countSentences(text: string): number {
  // A sentence ends with . ! or ? followed by whitespace or the end of the text,
  // so "10:30" or "1.5" do not count as sentence ends.
  return text.split(/[.!?]+(?=\s|$)/).filter((part) => part.trim().length > 0).length
}

// An available decision: the text must say the room IS available or free, and must not
// contain any wording of refusal or of the room being taken.
const SAYS_AVAILABLE = /\b(?:is|it's)\s+(?:available|free)\b/i
const NEGATIVE = /\b(?:not|unavailable|cannot|blocked|too long|in the past|overlaps?|booked|taken)\b|n't/i
// An unavailable decision: the text must say the room is NOT available, and must not
// claim or invite a booking ("now available", "go ahead and book", "no overlap").
const SAYS_UNAVAILABLE = /\b(?:is not available|isn't available|unavailable|cannot be booked)\b/i
const CLAIMS_AVAILABLE =
  /\b(?:is|are|it's|looks|seems|appears)\s+(?:now\s+|still\s+)?(?:available|free|open)\b|can be booked|\bcan book\b|\bbook it\b|\bgo ahead\b|\bno overlap\b|\bnot taken\b|\bisn't taken\b/i

export type OutputCheck = { ok: true; explanation: string } | { ok: false; problem: string }

export function validateOutput(value: unknown, input: ExplainInput): OutputCheck {
  if (typeof value !== 'object' || value === null) return { ok: false, problem: 'output is not an object' }
  const raw = (value as Record<string, unknown>).explanation
  if (typeof raw !== 'string') return { ok: false, problem: 'explanation is not a string' }

  const text = raw.trim()
  if (text.length === 0) return { ok: false, problem: 'explanation is empty' }
  if (text.length > MAX_EXPLANATION_LENGTH) return { ok: false, problem: 'explanation is too long' }
  if (CONTROL_CHARS.test(text)) return { ok: false, problem: 'explanation has control characters or line breaks' }
  if (/<|>|https?:\/\/|www\./i.test(text)) return { ok: false, problem: 'explanation has markup or links' }
  if (countSentences(text) > MAX_SENTENCES) return { ok: false, problem: 'explanation has too many sentences' }

  // It must not name a time the request does not contain.
  const allowed = new Set([normalizeTime(input.start), normalizeTime(input.end)])
  for (const match of text.match(/\b\d{1,2}:\d{2}\b/g) ?? []) {
    if (!allowed.has(normalizeTime(match))) return { ok: false, problem: `explanation names another time (${match})` }
  }
  // Times in other formats ("3pm", "13h00", "13.30") and day words are never in the request.
  if (
    /\b\d{1,2}\s?(?:am|pm|a\.m\.|p\.m\.)/i.test(text) ||
    /\b\d{1,2}\s?(?:o'clock|h)\b/i.test(text) ||
    /\b\d{1,2}[.h]\d{2}\b/i.test(text) ||
    /\b(?:noon|midnight|tonight|tomorrow|yesterday)\b/i.test(text)
  ) {
    return { ok: false, problem: 'explanation names a time in another format' }
  }
  // It must not name a room other than the one in the request.
  for (const match of text.match(/\b(?:room|lab|hall)\s+[a-z]?-?\d+[a-z]?\b/gi) ?? []) {
    if (match.toLowerCase() !== input.roomLabel.toLowerCase()) {
      return { ok: false, problem: `explanation names another room (${match})` }
    }
  }

  // It must agree with the deterministic status.
  if (input.isAvailable) {
    if (!SAYS_AVAILABLE.test(text) || NEGATIVE.test(text)) {
      return { ok: false, problem: 'explanation does not agree with Available' }
    }
  } else if (CLAIMS_AVAILABLE.test(text) || !SAYS_UNAVAILABLE.test(text)) {
    return { ok: false, problem: 'explanation does not agree with Unavailable' }
  }

  return { ok: true, explanation: text }
}

// ---------- deterministic fallback ----------

const GENERIC_FALLBACK =
  'No explanation could be generated for this request. The status above comes from the booking rules.'

export function fallbackExplanation(input: ExplainInput): string {
  const { roomLabel, start, end } = input
  switch (input.reasonCode) {
    case 'available':
      return `${roomLabel} is available from ${start} to ${end}, because the request passes all the booking rules.`
    case 'invalid_time':
      return `${roomLabel} is not available for this request, because the start and end times do not form a valid time inside the day.`
    case 'past_time':
      return `${roomLabel} is not available from ${start}, because that start time is already in the past.`
    case 'too_long':
      return `${roomLabel} is not available from ${start} to ${end}, because a booking can be at most 120 minutes long.`
    case 'room_blocked':
      return `${roomLabel} is not available from ${start} to ${end}, because the room is blocked.`
    case 'overlap':
      return `${roomLabel} is not available from ${start} to ${end}, because the time overlaps an existing booking.`
  }
}

// ---------- adapters ----------

// Mock adapter: deterministic, no network, no key. It stands in for a real model.
export const mockAdapter: ExplainAdapter = async (input) => {
  const { roomLabel, start, end } = input
  switch (input.reasonCode) {
    case 'available':
      return { explanation: `Good news: ${roomLabel} is free from ${start} to ${end}, so you can book it.` }
    case 'invalid_time':
      return { explanation: `${roomLabel} is not available, because the times you entered are not a valid slot in one day.` }
    case 'past_time':
      return { explanation: `${roomLabel} is not available, because ${start} has already passed.` }
    case 'too_long':
      return { explanation: `${roomLabel} is not available, because ${start} to ${end} is longer than the 120-minute limit.` }
    case 'room_blocked':
      return { explanation: `${roomLabel} is not available, because it is blocked right now.` }
    case 'overlap':
      return { explanation: `${roomLabel} is not available, because ${start} to ${end} overlaps a booking that already exists.` }
  }
}

// A deliberately failing adapter, for the "Simulate API failure" checkbox.
export const failingAdapter: ExplainAdapter = async () => {
  throw new Error('Simulated API failure')
}

// ---------- the one entry point ----------

function withTimeout(adapter: ExplainAdapter, input: ExplainInput, timeoutMs: number): Promise<unknown> {
  const controller = new AbortController()
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      controller.abort()
      reject(new Error('adapter timed out'))
    }, timeoutMs)
    // Promise.resolve().then also turns a synchronous throw from the adapter into a rejection.
    Promise.resolve()
      .then(() => adapter(input, controller.signal))
      .then(resolve, reject)
      .finally(() => clearTimeout(timer))
  })
}

// Validates the input, calls the adapter with a timeout, validates the output and returns the
// model's text or the deterministic fallback. It never throws and never changes isAvailable:
// the status is only read, never part of the result.
export async function explainAvailability(
  input: unknown,
  adapter: ExplainAdapter,
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
): Promise<ExplainResult> {
  const checked = validateInput(input)
  if (!checked.ok) {
    return { explanation: GENERIC_FALLBACK, source: 'fallback', fallbackReason: `invalid input: ${checked.problem}` }
  }

  const safeTimeout = Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : DEFAULT_TIMEOUT_MS
  const fallback = fallbackExplanation(checked.input)

  let raw: unknown
  try {
    raw = await withTimeout(adapter, checked.input, safeTimeout)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown error'
    return { explanation: fallback, source: 'fallback', fallbackReason: `adapter failed: ${message}` }
  }

  const output = validateOutput(raw, checked.input)
  if (!output.ok) {
    return { explanation: fallback, source: 'fallback', fallbackReason: `invalid output: ${output.problem}` }
  }
  return { explanation: output.explanation, source: 'model' }
}
