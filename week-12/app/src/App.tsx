// UI display (Week 12, part 3 of 3): reads the form, calls validation.ts and booking.ts,
// and shows isAvailable, reasonCode and the message as plain text (React escapes it).
import { useRef, useState } from 'react'
import { checkAvailability, type ReasonCode } from './booking'
import { ROOM_LABEL, existingBookings } from './bookings'
import {
  explainAvailability,
  failingAdapter,
  mockAdapter,
  type ExplainInput,
  type ExplainResult,
} from './explain'
import { formatTime, messageFor } from './message'
import { validateForm } from './validation'
import './App.css'

const EXPLAIN_TIMEOUT_MS = 3000

type Shown = { isAvailable: boolean; reasonCode: ReasonCode; message: string }

function App() {
  const [startText, setStartText] = useState('')
  const [durationText, setDurationText] = useState('')
  const [nowText, setNowText] = useState('09:00')
  const [blocked, setBlocked] = useState(false)
  const [shown, setShown] = useState<Shown | null>(null)
  // The decision that was checked; the explanation is only ever about this snapshot.
  const [checked, setChecked] = useState<ExplainInput | null>(null)
  const [explanation, setExplanation] = useState<ExplainResult | null>(null)
  const [explaining, setExplaining] = useState(false)
  const [simulateFailure, setSimulateFailure] = useState(false)
  const latestCheck = useRef(0)

  function handleCheck(event: React.FormEvent) {
    event.preventDefault()
    latestCheck.current += 1 // a late explanation for an older check is ignored
    setExplanation(null)
    setExplaining(false)

    const form = validateForm(startText, durationText, nowText)
    if (!form.ok) {
      setShown({
        isAvailable: false,
        reasonCode: form.reasonCode,
        message: messageFor('invalid_time', ROOM_LABEL, 0, 0, 0, existingBookings),
      })
      setChecked(null)
      return
    }
    const { start, durationMinutes, now } = form.value
    const decision = checkAvailability({
      start,
      durationMinutes,
      now,
      roomBlocked: blocked,
      bookings: existingBookings,
    })
    setShown({
      ...decision,
      message: messageFor(decision.reasonCode, ROOM_LABEL, start, durationMinutes, now, existingBookings),
    })
    const end = start + durationMinutes
    setChecked(
      end <= 1440 && durationMinutes > 0
        ? {
            roomLabel: ROOM_LABEL,
            start: formatTime(start),
            end: formatTime(end),
            isAvailable: decision.isAvailable,
            reasonCode: decision.reasonCode,
          }
        : null,
    )
  }

  async function handleExplain() {
    if (!checked) return
    const check = latestCheck.current
    setExplaining(true)
    const adapter = simulateFailure ? failingAdapter : mockAdapter
    const explained = await explainAvailability(checked, adapter, EXPLAIN_TIMEOUT_MS)
    if (check !== latestCheck.current) return
    setExplanation(explained)
    setExplaining(false)
  }

  return (
    <main className="page">
      <h1>Room Availability Checker</h1>
      <p className="subtitle">Smart Campus · {ROOM_LABEL} (fictional)</p>

      <form className="card" onSubmit={handleCheck}>
        <label>
          Start
          <input type="time" name="start" value={startText} onChange={(e) => setStartText(e.target.value)} />
        </label>
        <label>
          Duration (minutes)
          <input
            type="text"
            inputMode="numeric"
            name="durationMinutes"
            value={durationText}
            onChange={(e) => setDurationText(e.target.value)}
            placeholder="1-120"
          />
        </label>
        <label>
          Current time (now)
          <input type="time" name="now" value={nowText} onChange={(e) => setNowText(e.target.value)} />
        </label>
        <label className="checkbox">
          <input type="checkbox" name="roomBlocked" checked={blocked} onChange={(e) => setBlocked(e.target.checked)} />
          Room is blocked (maintenance)
        </label>
        <button type="submit">Check availability</button>
      </form>

      {shown && (
        <section className={shown.isAvailable ? 'result ok' : 'result no'} role="status" aria-live="polite">
          <p className="decision">{shown.isAvailable ? 'Available' : 'Unavailable'}</p>
          <p className="message">{shown.message}</p>
          <dl className="fields">
            <dt>isAvailable</dt>
            <dd data-testid="isAvailable">{String(shown.isAvailable)}</dd>
            <dt>reasonCode</dt>
            <dd data-testid="reasonCode">{shown.reasonCode}</dd>
          </dl>
        </section>
      )}

      {shown && checked && (
        <section className="card explain" aria-label="Explanation">
          <label className="checkbox">
            <input
              type="checkbox"
              checked={simulateFailure}
              onChange={(e) => setSimulateFailure(e.target.checked)}
            />
            Simulate API failure
          </label>
          <button type="button" onClick={handleExplain} disabled={explaining}>
            {explaining ? 'Explaining…' : 'Explain availability'}
          </button>
          {explanation && (
            <div className="explanation" aria-live="polite">
              <p className="explanation-label">
                {explanation.source === 'model'
                  ? 'Generated explanation (mock), not a booking decision'
                  : 'Fallback text, generated from the booking rules, not a booking decision'}
              </p>
              <p>{explanation.explanation}</p>
            </div>
          )}
        </section>
      )}

      <section className="card">
        <h2>Existing bookings today</h2>
        <ul data-testid="bookings">
          {existingBookings.map((b) => (
            <li key={b.id}>
              {b.id} {formatTime(b.start)}-{formatTime(b.end)}
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}

export default App
