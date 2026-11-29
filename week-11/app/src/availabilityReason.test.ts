import { describe, expect, test } from 'vitest'
import { availabilityReason, canBook, type BookingRequest } from './booking'

const bookings = [
  { start: 600, end: 660 },
  { start: 780, end: 840 },
]

function request(overrides: Partial<BookingRequest> = {}): BookingRequest {
  return { start: 700, end: 760, now: 540, blocked: false, bookings, ...overrides }
}

describe('availabilityReason', () => {
  test('available', () => expect(availabilityReason(request())).toBe('available'))
  test('start equal to end is invalid_time', () =>
    expect(availabilityReason(request({ start: 700, end: 700 }))).toBe('invalid_time'))
  test('reversed interval is invalid_time', () =>
    expect(availabilityReason(request({ start: 760, end: 700 }))).toBe('invalid_time'))
  test('end after 24:00 is invalid_time', () =>
    expect(availabilityReason(request({ start: 1400, end: 1500 }))).toBe('invalid_time'))
  test('NaN is invalid_time', () =>
    expect(availabilityReason(request({ start: NaN }))).toBe('invalid_time'))
  test('start in the past is past_time', () =>
    expect(availabilityReason(request({ now: 720 }))).toBe('past_time'))
  test('121 minutes is too_long', () =>
    expect(availabilityReason(request({ start: 860, end: 981, bookings: [] }))).toBe('too_long'))
  test('blocked room is room_blocked', () =>
    expect(availabilityReason(request({ blocked: true }))).toBe('room_blocked'))
  test('overlap is overlap', () =>
    expect(availabilityReason(request({ start: 630, end: 690 }))).toBe('overlap'))
  test('touching endpoints is available', () =>
    expect(availabilityReason(request({ start: 660, end: 720 }))).toBe('available'))

  test('rule order: invalid_time beats past, too_long, blocked, overlap', () => {
    expect(availabilityReason(request({ start: 700, end: 700, now: 900, blocked: true }))).toBe('invalid_time')
  })
  test('rule order: past_time beats too_long, blocked, overlap', () => {
    expect(availabilityReason(request({ start: 610, end: 900, now: 700, blocked: true }))).toBe('past_time')
  })
  test('rule order: too_long beats blocked and overlap', () => {
    expect(availabilityReason(request({ start: 590, end: 800, blocked: true }))).toBe('too_long')
  })
  test('rule order: room_blocked beats overlap', () => {
    expect(availabilityReason(request({ start: 630, end: 690, blocked: true }))).toBe('room_blocked')
  })

  test('canBook agrees with the reason code for every start/end/blocked/now combination on a grid', () => {
    for (let start = -10; start <= 1450; start += 20) {
      for (let end = -10; end <= 1450; end += 20) {
        for (const blocked of [false, true]) {
          for (const now of [0, 650, 1000]) {
            const r = request({ start, end, blocked, now })
            const expected = availabilityReason(r) === 'available' ? 'Available' : 'Unavailable'
            expect(canBook(r)).toBe(expected)
          }
        }
      }
    }
  })

  test('the bookings list is not changed', () => {
    const before = JSON.stringify(bookings)
    availabilityReason(request({ start: 630, end: 690 }))
    expect(JSON.stringify(bookings)).toBe(before)
  })
})
