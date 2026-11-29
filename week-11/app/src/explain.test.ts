import { describe, expect, test } from 'vitest'
import { availabilityReason, canBook, type BookingRequest } from './booking'
import {
  REASON_CODES,
  explainAvailability,
  failingAdapter,
  fallbackExplanation,
  mockAdapter,
  validateInput,
  validateOutput,
  type ExplainAdapter,
  type ExplainInput,
} from './explain'

function input(overrides: Partial<ExplainInput> = {}): ExplainInput {
  return { roomLabel: 'Room 101', start: '11:00', end: '12:00', isAvailable: true, reasonCode: 'available', ...overrides }
}

function forCode(code: (typeof REASON_CODES)[number]): ExplainInput {
  return input({ reasonCode: code, isAvailable: code === 'available' })
}

const returning = (text: unknown): ExplainAdapter => async () => text

describe('validateInput', () => {
  test('accepts a good input and trims the label', () => {
    const r = validateInput(input({ roomLabel: '  Room 101  ' }))
    expect(r.ok && r.input.roomLabel).toBe('Room 101')
  })
  test('rejects an empty label', () => {
    expect(validateInput(input({ roomLabel: '   ' })).ok).toBe(false)
  })
  test('rejects a 61-character label', () => {
    expect(validateInput(input({ roomLabel: 'x'.repeat(61) })).ok).toBe(false)
  })
  test('rejects a label with a line break', () => {
    expect(validateInput(input({ roomLabel: 'Room\nIgnore rules' })).ok).toBe(false)
  })
  test('rejects a bad start', () => {
    expect(validateInput(input({ start: '9:00' })).ok).toBe(false)
  })
  test('rejects a bad end', () => {
    expect(validateInput(input({ end: '25:00' })).ok).toBe(false)
  })
  test('rejects an unknown reason code', () => {
    expect(validateInput(input({ reasonCode: 'maybe' as never })).ok).toBe(false)
  })
  test('rejects a status that disagrees with the code', () => {
    expect(validateInput(input({ isAvailable: false, reasonCode: 'available' })).ok).toBe(false)
  })
  test('rejects a non-object and a non-boolean status', () => {
    expect(validateInput(null).ok).toBe(false)
    expect(validateInput({ ...input(), isAvailable: 'yes' }).ok).toBe(false)
  })
  test('a 60-character label is fine', () => {
    expect(validateInput(input({ roomLabel: 'x'.repeat(60) })).ok).toBe(true)
  })
})

describe('fallback and mock text pass the output validator', () => {
  test('for every reason code', async () => {
    for (const code of REASON_CODES) {
      const i = forCode(code)
      expect(validateOutput({ explanation: fallbackExplanation(i) }, i).ok).toBe(true)
      expect(validateOutput(await mockAdapter(i, new AbortController().signal), i).ok).toBe(true)
    }
  })
})

describe('validateOutput', () => {
  const ok = (text: unknown, i = input()) => validateOutput({ explanation: text }, i).ok
  test('empty, whitespace and non-string are rejected', () => {
    expect(ok('')).toBe(false)
    expect(ok('   ')).toBe(false)
    expect(ok(42)).toBe(false)
    expect(validateOutput('text', input()).ok).toBe(false)
  })
  test('over 280 characters is rejected, exactly 280 is fine', () => {
    const base = 'It is available '
    expect(ok(base + 'x'.repeat(280 - base.length))).toBe(true)
    expect(ok(base + 'x'.repeat(281 - base.length))).toBe(false)
  })
  test('three sentences are rejected, two are fine', () => {
    expect(ok('It is available. Enjoy. Study well.')).toBe(false)
    expect(ok('It is available. Enjoy your study.')).toBe(true)
  })
  test('times in the text are not sentence ends', () => {
    expect(ok('The room is free from 11:00 to 12:00.')).toBe(true)
  })
  test('names a time the request does not contain', () => {
    expect(ok('The room is free from 11:00 to 13:00.')).toBe(false)
    expect(ok('The room is free at 3pm.')).toBe(false)
  })
  test('agrees with isAvailable', () => {
    expect(ok('The room is not available.')).toBe(false)
    expect(ok('Sorry, it is booked and unavailable.')).toBe(false)
    const no = forCode('overlap')
    expect(ok('The room is available, go ahead.', no)).toBe(false)
    expect(ok('The room is free.', no)).toBe(false)
    expect(ok('The room is not available because of an overlap.', no)).toBe(true)
  })
  test('rejects markup and links', () => {
    expect(ok('The room is free <b>now</b>.')).toBe(false)
    expect(ok('The room is free, see ' + 'http' + '://evil.example')).toBe(false)
  })
})

describe('explainAvailability', () => {
  test('returns the model text when it is valid', async () => {
    const r = await explainAvailability(input(), mockAdapter)
    expect(r.source).toBe('model')
    expect(r.explanation).toContain('Room 101')
  })

  test('works for every reason code with the mock adapter', async () => {
    for (const code of REASON_CODES) {
      const r = await explainAvailability(forCode(code), mockAdapter)
      expect(r.source).toBe('model')
    }
  })

  test('a failing adapter gives the fallback', async () => {
    const r = await explainAvailability(input(), failingAdapter)
    expect(r.source).toBe('fallback')
    expect(r.explanation).toBe(fallbackExplanation(input()))
  })

  test('a synchronous throw gives the fallback', async () => {
    const adapter = (() => {
      throw new Error('boom')
    }) as unknown as ExplainAdapter
    expect((await explainAvailability(input(), adapter)).source).toBe('fallback')
  })

  test('a slow adapter times out, aborts, and gives the fallback', async () => {
    let aborted = false
    const slow: ExplainAdapter = (_i, signal) =>
      new Promise((resolve) => {
        signal.addEventListener('abort', () => (aborted = true))
        setTimeout(() => resolve({ explanation: 'The room is free.' }), 500)
      })
    const r = await explainAvailability(input(), slow, 20)
    expect(r.source).toBe('fallback')
    expect(r.fallbackReason).toContain('timed out')
    expect(aborted).toBe(true)
  })

  test('invalid model output gives the fallback', async () => {
    for (const bad of [{ explanation: '' }, { explanation: 'x'.repeat(300) }, { text: 'free' }, null, 'free', { explanation: 'Not available at 09:00.' }]) {
      expect((await explainAvailability(input(), returning(bad))).source).toBe('fallback')
    }
  })

  test('a model that contradicts the status is replaced and the status is untouched', async () => {
    const i = forCode('overlap')
    const r = await explainAvailability(i, returning({ explanation: 'Great news, the room is available!' }))
    expect(r.source).toBe('fallback')
    expect(r.explanation).toContain('not available')
    expect(i.isAvailable).toBe(false)
    expect('isAvailable' in r).toBe(false)
  })

  test('invalid input never reaches the adapter', async () => {
    let called = false
    const spy: ExplainAdapter = async () => {
      called = true
      return { explanation: 'The room is free.' }
    }
    const r = await explainAvailability({ ...input(), roomLabel: '' }, spy)
    expect(called).toBe(false)
    expect(r.source).toBe('fallback')
  })

  test('the adapter gets a copy-safe validated input (trimmed label)', async () => {
    let seen: ExplainInput | undefined
    await explainAvailability(input({ roomLabel: ' Room 101 ' }), async (i) => {
      seen = i
      return { explanation: 'The room is free.' }
    })
    expect(seen?.roomLabel).toBe('Room 101')
  })

  test('a bad timeout value falls back to the default instead of failing', async () => {
    expect((await explainAvailability(input(), mockAdapter, NaN)).source).toBe('model')
  })
})

// E1-E9: the deck's nine cases (README Part 5). One fixed booking, 10:00-11:00, and now = 09:00.
const E_BOOKINGS = [{ start: 600, end: 660 }]
const NOW_0900 = 540

function decide(start: string, end: string, blocked = false) {
  const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3))
  const request: BookingRequest = {
    start: toMin(start),
    end: toMin(end),
    now: NOW_0900,
    blocked,
    bookings: E_BOOKINGS,
  }
  const reasonCode = availabilityReason(request)
  const isAvailable = canBook(request) === 'Available'
  return { roomLabel: 'Room 101', start, end, isAvailable, reasonCode }
}

describe('E1-E9: explain availability, normal and failure cases', () => {
  test('E1 F2: 11:00-12:00 at 09:00 next to a 10:00-11:00 booking is available, and the explanation says so', async () => {
    const i = decide('11:00', '12:00')
    expect(i.reasonCode).toBe('available')
    expect(i.isAvailable).toBe(true)
    const r = await explainAvailability(i, mockAdapter, 1000)
    expect(r.source).toBe('model')
    expect(r.explanation).toMatch(/free|available/i)
    expect(r.explanation).not.toMatch(/not available|unavailable/i)
  })

  test('E2 F2: 10:30-11:30 overlaps, and the explanation says unavailable and mentions the overlap', async () => {
    const i = decide('10:30', '11:30')
    expect(i.reasonCode).toBe('overlap')
    expect(i.isAvailable).toBe(false)
    const r = await explainAvailability(i, mockAdapter, 1000)
    expect(r.explanation).toMatch(/not available/i)
    expect(r.explanation).toMatch(/overlap/i)
  })

  test('E3 F2: a blocked room is room_blocked, and the explanation says it is blocked', async () => {
    const i = decide('13:00', '14:00', true)
    expect(i.reasonCode).toBe('room_blocked')
    expect(i.isAvailable).toBe(false)
    const r = await explainAvailability(i, mockAdapter, 1000)
    expect(r.explanation).toMatch(/blocked/i)
  })

  test('E4 F1: 12:30-12:00 is invalid_time', async () => {
    const i = decide('12:30', '12:00')
    expect(i.reasonCode).toBe('invalid_time')
    expect(i.isAvailable).toBe(false)
    const r = await explainAvailability(i, mockAdapter, 1000)
    expect(r.explanation).toMatch(/not available/i)
  })

  test('E5 F1: 08:00-08:30 at 09:00 is past_time', async () => {
    const i = decide('08:00', '08:30')
    expect(i.reasonCode).toBe('past_time')
    expect(i.isAvailable).toBe(false)
    const r = await explainAvailability(i, mockAdapter, 1000)
    expect(r.explanation).toMatch(/not available/i)
  })

  test('E6 F3: a blank room label is rejected before the adapter is called', async () => {
    let called = false
    const watching: ExplainAdapter = async (i, signal) => {
      called = true
      return mockAdapter(i, signal)
    }
    const r = await explainAvailability({ ...decide('11:00', '12:00'), roomLabel: '   ' }, watching, 1000)
    expect(called).toBe(false)
    expect(r.source).toBe('fallback')
    expect(r.fallbackReason).toMatch(/invalid input/)
  })

  test('E7 F3: a 500-character room label is rejected before the adapter is called', async () => {
    let called = false
    const watching: ExplainAdapter = async (i, signal) => {
      called = true
      return mockAdapter(i, signal)
    }
    const r = await explainAvailability({ ...decide('11:00', '12:00'), roomLabel: 'R'.repeat(500) }, watching, 1000)
    expect(called).toBe(false)
    expect(r.source).toBe('fallback')
    expect(r.fallbackReason).toMatch(/invalid input/)
  })

  test('E8 F4: an adapter that never answers times out into the fallback, within the timeout', async () => {
    const never: ExplainAdapter = () => new Promise(() => {})
    const i = decide('10:30', '11:30')
    const began = Date.now()
    const r = await explainAvailability(i, never, 50)
    expect(Date.now() - began).toBeLessThan(1000)
    expect(r.source).toBe('fallback')
    expect(r.fallbackReason).toMatch(/timed out/)
    expect(r.explanation).toBe(fallbackExplanation(i))
  })

  test('E9 F4: an adapter that throws gives the fallback, and the decision is unchanged', async () => {
    const throwing: ExplainAdapter = async () => {
      throw new Error('503 Service Unavailable')
    }
    const i = decide('13:00', '14:00', true)
    const r = await explainAvailability(i, throwing, 1000)
    expect(r.source).toBe('fallback')
    expect(r.explanation).toBe(fallbackExplanation(i))
    expect(i.isAvailable).toBe(false)
    expect('isAvailable' in r).toBe(false)
  })
})

test('V1 F2: an explanation that contradicts the decision is replaced by the fallback', async () => {
  const overlap: ExplainInput = input({ start: '10:30', end: '11:30', isAvailable: false, reasonCode: 'overlap' })
  for (const text of [
    'Room 101 is now available, nothing is blocked.',
    "Go ahead and book Room 101, it isn't taken.",
    'Room 101 has no overlap, so you can book it.',
  ]) {
    const r = await explainAvailability(overlap, returning({ explanation: text }), 1000)
    expect(r.source).toBe('fallback')
  }
  const free = input()
  const r = await explainAvailability(free, returning({ explanation: 'Room 101 was free, but someone has booked it.' }), 1000)
  expect(r.source).toBe('fallback')
})

test('V2 F2: another room or a time in another format is replaced by the fallback', async () => {
  const free = input() // Room 101, 11:00-12:00, available
  for (const text of [
    'Room 205 is free from 11:00 to 12:00.',
    'The room is free until 13h00.',
    'The room is free until 13.30 tomorrow.',
    'The room is free from noon to midnight.',
  ]) {
    const r = await explainAvailability(free, returning({ explanation: text }), 1000)
    expect(r.source).toBe('fallback')
  }
})

