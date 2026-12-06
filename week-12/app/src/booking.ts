// Room availability rules for the Smart Campus room checker.
// All times are whole minutes since midnight (10:00 = 600, 24:00 = 1440).

export type Booking = {
  start: number
  end: number
}

export type BookingRequest = {
  start: number
  end: number
  now: number
  blocked: boolean
  bookings: Booking[]
}

export type Result = 'Available' | 'Unavailable'

export type ReasonCode =
  | 'invalid_time'
  | 'past_time'
  | 'too_long'
  | 'room_blocked'
  | 'overlap'
  | 'available'

export const MAX_DURATION = 120
export const DAY_END = 1440

// The one place where the booking rules live. The checks run in a fixed order,
// and the first rule that fails decides the reason code.
export function availabilityReason(request: BookingRequest): ReasonCode {
  const { start, end, now, blocked, bookings } = request

  // AC1: a valid interval inside the day, not in the past
  // NaN makes every comparison below false, so reject non-finite times first.
  if (!Number.isFinite(start) || !Number.isFinite(end)) return 'invalid_time'
  if (start < 0 || end > DAY_END) return 'invalid_time'
  if (start >= end) return 'invalid_time'
  // Week 12 contract (README 3.3): the start must be strictly after now; start = now is past_time.
  if (start <= now) return 'past_time'

  // AC2: at most 120 minutes
  if (end - start > MAX_DURATION) return 'too_long'

  // AC3: a blocked room cannot be booked
  if (blocked) return 'room_blocked'

  // AC4: no overlap; touching at the endpoints is allowed
  for (const booking of bookings) {
    if (start < booking.end && booking.start < end) return 'overlap'
  }

  // AC5: nothing above changes `bookings`
  return 'available'
}

// Week 12 contract: the request as a start and a whole-minute duration (end = start + duration).
// Validation of the raw text happens in validation.ts; this function only decides.
export type DurationRequest = {
  start: number // minutes since midnight
  durationMinutes: number
  now: number // minutes since midnight
  roomBlocked: boolean
  bookings: readonly Booking[]
}

export type Decision = {
  isAvailable: boolean
  reasonCode: ReasonCode
}

export function checkAvailability(request: DurationRequest): Decision {
  const { start, durationMinutes, now, roomBlocked, bookings } = request
  // Rule 1 (invalid_time): the duration must be a whole number above 0, and the end inside the day.
  if (!Number.isInteger(durationMinutes) || durationMinutes <= 0) {
    return { isAvailable: false, reasonCode: 'invalid_time' }
  }
  const reasonCode = availabilityReason({
    start,
    end: start + durationMinutes,
    now,
    blocked: roomBlocked,
    bookings: [...bookings],
  })
  return { isAvailable: reasonCode === 'available', reasonCode }
}

export function canBook(request: BookingRequest): Result {
  return availabilityReason(request) === 'available' ? 'Available' : 'Unavailable'
}
