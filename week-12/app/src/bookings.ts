import type { Booking } from './booking'

// The fixed, fictional bookings of the Week 12 contract (README 3.1) for Room A-101.
// Frozen: no check may change them (SC5, T8).
export const ROOM_LABEL = 'Room A-101'

export type NamedBooking = Booking & { id: string }

export const existingBookings: readonly NamedBooking[] = Object.freeze([
  Object.freeze({ id: 'B1', start: 600, end: 660 }), // 10:00-11:00
  Object.freeze({ id: 'B2', start: 840, end: 900 }), // 14:00-15:00
])
