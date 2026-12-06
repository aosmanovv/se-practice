// Validation of the raw form values (Week 12, part 1 of 3).
// It turns text into numbers and rejects what the booking rules cannot read.
// It never decides availability: that is booking.ts.

import type { ReasonCode } from './booking'

const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/
const WHOLE_NUMBER = /^-?\d+$/

export type ParsedInput = {
  start: number
  durationMinutes: number
  now: number
}

export type Validation =
  | { ok: true; value: ParsedInput }
  | { ok: false; reasonCode: Extract<ReasonCode, 'invalid_time'>; field: 'start' | 'durationMinutes' | 'now' }

// "HH:MM" -> minutes since midnight, or NaN.
export function parseClock(text: string): number {
  const m = TIME.exec(text.trim())
  return m ? Number(m[1]) * 60 + Number(m[2]) : NaN
}

// "60" -> 60; "1.5", "abc", "" -> NaN. "-5" and "0" are numbers: the rules reject them (rule 1).
export function parseDuration(text: string): number {
  const t = text.trim()
  return WHOLE_NUMBER.test(t) ? Number(t) : NaN
}

export function validateForm(startText: string, durationText: string, nowText: string): Validation {
  const start = parseClock(startText)
  if (Number.isNaN(start)) return { ok: false, reasonCode: 'invalid_time', field: 'start' }
  const now = parseClock(nowText)
  if (Number.isNaN(now)) return { ok: false, reasonCode: 'invalid_time', field: 'now' }
  const durationMinutes = parseDuration(durationText)
  if (Number.isNaN(durationMinutes)) return { ok: false, reasonCode: 'invalid_time', field: 'durationMinutes' }
  return { ok: true, value: { start, durationMinutes, now } }
}
