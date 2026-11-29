# Smart Campus Room Availability Checker

React + TypeScript (Vite). One fictional room, fictional bookings, no login, no database.

- `npm install`, `npm run dev`, `npm test`, `npm run build`

## Explain availability (optional)

After a check, "Explain availability" shows a short explanation labelled as generated text.
The status (Available / Unavailable) always comes from `canBook`; the explanation can never change it.

- `availabilityReason(request)` in `src/booking.ts` returns `invalid_time | past_time | too_long | room_blocked | overlap | available`. `canBook` returns `'Available'` exactly when `availabilityReason(...)` is `'available'`, and `'Unavailable'` otherwise.
- `explainAvailability(input, adapter, timeoutMs)` in `src/explain.ts` validates the input, calls the adapter with a timeout, validates the output (non-empty, at most 280 characters, at most two sentences, agrees with the status, names no other time) and otherwise returns a deterministic fallback.
- `mockAdapter` is the only adapter in use: no network, no key. The "Simulate API failure" checkbox switches to `failingAdapter` to show the fallback.
- A real provider must stay behind a server; keys never belong in `src/`.
