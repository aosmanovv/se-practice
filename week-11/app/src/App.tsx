import { useRef, useState } from 'react'
import { availabilityReason, canBook, type Result } from './booking'
import { existingBookings } from './bookings'
import {
  explainAvailability,
  failingAdapter,
  mockAdapter,
  type ExplainInput,
  type ExplainResult,
} from './explain'
import { minutesOfDay, parseTime } from './timeInput'
import './App.css'

const ROOM_LABEL = 'Room 101'
const EXPLAIN_TIMEOUT_MS = 3000

function formatTime(minutes: number) {
  const h = String(Math.floor(minutes / 60)).padStart(2, '0')
  const m = String(minutes % 60).padStart(2, '0')
  return `${h}:${m}`
}

function App() {
  const [startText, setStartText] = useState('')
  const [endText, setEndText] = useState('')
  const [blocked, setBlocked] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  // The decision that was checked; the explanation is only ever about this snapshot.
  const [checked, setChecked] = useState<ExplainInput | null>(null)
  const [explanation, setExplanation] = useState<ExplainResult | null>(null)
  const [explaining, setExplaining] = useState(false)
  const [simulateFailure, setSimulateFailure] = useState(false)
  const latestCheck = useRef(0)

  function handleCheck(event: React.FormEvent) {
    event.preventDefault()
    const start = parseTime(startText)
    const end = parseTime(endText)
    const now = minutesOfDay(new Date())
    const request = { start, end, now, blocked, bookings: existingBookings }
    const status = canBook(request)

    latestCheck.current += 1 // a late explanation for an older check is ignored
    setResult(status)
    setChecked({
      roomLabel: ROOM_LABEL,
      start: startText,
      end: endText,
      isAvailable: status === 'Available',
      reasonCode: availabilityReason(request),
    })
    setExplanation(null)
    setExplaining(false)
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
      <p className="subtitle">Smart Campus · Room 101 (fictional)</p>

      <form className="card" onSubmit={handleCheck}>
        <label>
          Start
          <input type="time" value={startText} onChange={(e) => setStartText(e.target.value)} />
        </label>
        <label>
          End
          <input type="time" value={endText} onChange={(e) => setEndText(e.target.value)} />
        </label>
        <label className="checkbox">
          <input type="checkbox" checked={blocked} onChange={(e) => setBlocked(e.target.checked)} />
          Room is blocked (maintenance)
        </label>
        <button type="submit">Check availability</button>
      </form>

      {result && (
        <p className={result === 'Available' ? 'result ok' : 'result no'} role="status">
          {result}
        </p>
      )}

      {result && checked && (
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
        <ul>
          {existingBookings.map((b) => (
            <li key={b.start}>
              {formatTime(b.start)} – {formatTime(b.end)}
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}

export default App
