// Week 12: the shared contract (README 3.3) and the eight cases T1-T8 (README 3.5).
import { describe, expect, test } from 'vitest'
import { checkAvailability, type ReasonCode } from './booking'
import { existingBookings } from './bookings'
import { messageFor } from './message'
import { validateForm } from './validation'

const snapshot = JSON.stringify(existingBookings)

// The page's path: raw text -> validation.ts -> booking.ts.
function run(start: string, duration: string, blocked = false, now = '09:00'): ReasonCode {
  const form = validateForm(start, duration, now)
  if (!form.ok) return form.reasonCode
  return checkAvailability({ ...form.value, roomBlocked: blocked, bookings: existingBookings }).reasonCode
}

describe('T1-T8 (README 3.5), now = 09:00, bookings B1 and B2', () => {
  test('T1 11:30, 60 min -> available', () => expect(run('11:30', '60')).toBe('available'))
  test('T2 10:30, 60 min -> overlap', () => expect(run('10:30', '60')).toBe('overlap'))
  test('T3 11:30, 60 min, blocked -> room_blocked', () => expect(run('11:30', '60', true)).toBe('room_blocked'))
  test('T4 11:30, 0 min -> invalid_time', () => expect(run('11:30', '0')).toBe('invalid_time'))
  test('T5 11:30, 121 min -> too_long', () => expect(run('11:30', '121')).toBe('too_long'))
  test('T6 08:00, 30 min -> past_time', () => expect(run('08:00', '30')).toBe('past_time'))
  test('T7 13:00, 60 min (ends when B2 starts) -> available', () => expect(run('13:00', '60')).toBe('available'))
  test('T8 after T1-T7 the bookings are still exactly B1 and B2', () => {
    expect(JSON.stringify(existingBookings)).toBe(snapshot)
    expect(existingBookings.map((b) => [b.id, b.start, b.end])).toEqual([
      ['B1', 600, 660],
      ['B2', 840, 900],
    ])
    expect(Object.isFrozen(existingBookings)).toBe(true)
  })
})

describe('the rule order and edges of README 3.3', () => {
  test('start equal to now is past_time', () => expect(run('09:00', '30')).toBe('past_time'))
  test('120 minutes is not too_long', () => expect(run('11:00', '120')).toBe('available'))
  test('a booking that ends after 24:00 is invalid_time', () => expect(run('23:30', '60')).toBe('invalid_time'))
  test('ending exactly at 24:00 is available', () => expect(run('23:00', '60')).toBe('available'))
  test('invalid_time wins over past_time', () => expect(run('08:00', '0')).toBe('invalid_time'))
  test('past_time wins over too_long', () => expect(run('08:00', '121')).toBe('past_time'))
  test('too_long wins over room_blocked', () => expect(run('11:30', '121', true)).toBe('too_long'))
  test('room_blocked wins over overlap', () => expect(run('10:30', '60', true)).toBe('room_blocked'))
  test('touching B1 at its end is available', () => expect(run('11:00', '30')).toBe('available'))
  test('overlapping B2 is overlap', () => expect(run('14:30', '15')).toBe('overlap'))
})

describe('hostile and malformed input (security review, section 8)', () => {
  test('duration "abc" is invalid_time', () => expect(run('11:30', 'abc')).toBe('invalid_time'))
  test('duration "-5" is invalid_time', () => expect(run('11:30', '-5')).toBe('invalid_time'))
  test('duration "1.5" is invalid_time', () => expect(run('11:30', '1.5')).toBe('invalid_time'))
  test('an HTML payload is invalid_time', () =>
    expect(run('11:30', '<img src=x onerror=alert(1)>')).toBe('invalid_time'))
  test('an empty start is invalid_time', () => expect(run('', '60')).toBe('invalid_time'))
  test('a malformed now is invalid_time', () => expect(run('11:30', '60', false, '9am')).toBe('invalid_time'))
})

describe('messages (SC6)', () => {
  test('every reason code has a non-empty message without markup', () => {
    for (const code of ['invalid_time', 'past_time', 'too_long', 'room_blocked', 'overlap', 'available'] as const) {
      const m = messageFor(code, 'Room A-101', 630, 60, 540, existingBookings)
      expect(m.length).toBeGreaterThan(10)
      expect(m).not.toMatch(/[<>]/)
    }
  })
  test('the overlap message names the booking', () =>
    expect(messageFor('overlap', 'Room A-101', 630, 60, 540, existingBookings)).toBe('Overlaps the booking 10:00-11:00.'))
})
