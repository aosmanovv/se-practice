// Presentation text for a decision (part of the UI display, Week 12).
// Pure: it reads the decision and the bookings, never changes them.

import type { Booking, ReasonCode } from './booking'
import { DAY_END, MAX_DURATION } from './booking'

export function formatTime(minutes: number): string {
  const h = String(Math.floor(minutes / 60)).padStart(2, '0')
  const m = String(minutes % 60).padStart(2, '0')
  return `${h}:${m}`
}

export function messageFor(
  reasonCode: ReasonCode,
  roomLabel: string,
  start: number,
  durationMinutes: number,
  now: number,
  bookings: readonly Booking[],
): string {
  const end = start + durationMinutes
  switch (reasonCode) {
    case 'invalid_time':
      return `Enter a valid start time and a whole duration from 1 to ${MAX_DURATION} minutes that ends by ${formatTime(DAY_END)}.`
    case 'past_time':
      return `Choose a start time later than now (${formatTime(now)}).`
    case 'too_long':
      return `A booking can last at most ${MAX_DURATION} minutes.`
    case 'room_blocked':
      return `${roomLabel} is blocked.`
    case 'overlap': {
      const hit = bookings.find((b) => start < b.end && end > b.start)
      return hit
        ? `Overlaps the booking ${formatTime(hit.start)}-${formatTime(hit.end)}.`
        : 'Overlaps an existing booking.'
    }
    case 'available':
      return `${roomLabel} is available ${formatTime(start)}-${formatTime(end)}.`
  }
}
