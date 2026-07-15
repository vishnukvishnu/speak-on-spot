import { useState, useEffect, useRef } from 'react'
import './Prepare.css'
import '../session/SpeakingSession.css'

function parseDuration(d) {
  const mins = parseInt(d, 10)
  return isNaN(mins) ? 120 : mins * 60
}

export default function Prepare({ topic, category, duration, onBack, onFinish }) {
  const totalSeconds              = parseDuration(duration)
  const [started, setStarted]     = useState(false)
  const [remaining, setRemaining] = useState(totalSeconds)
  const [paused, setPaused]       = useState(false)
  const intervalRef               = useRef(null)
  const onFinishRef               = useRef(onFinish)

  useEffect(() => { onFinishRef.current = onFinish }, [onFinish])

  // Run countdown after start
  useEffect(() => {
    if (!started) return

    if (paused) {
      clearInterval(intervalRef.current)
      return
    }

    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current)
          onFinishRef.current()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(intervalRef.current)
  }, [started, paused])

  function handleStart() {
    setRemaining(parseDuration(duration))
    setStarted(true)
  }

  const elapsed  = totalSeconds - remaining
  const progress = totalSeconds > 0 ? (elapsed / totalSeconds) * 100 : 0
  const mins     = Math.floor(remaining / 60)
  const secs     = remaining % 60

  // ── Session (timer) view ──────────────────────────────────
  if (started) {
    return (
      <div className="session-root">
        {/* top progress bar */}
        <div className="session-progress-track">
          <div className="session-progress-bar" style={{ width: `${progress}%` }} />
        </div>

        <button className="session-help" aria-label="Help">?</button>

        <main className="session-main">
          <p className="session-topic">{topic}</p>

          <div className="session-timer" aria-live="polite">
            <span className="timer-mins">{mins}</span>
            <span className="timer-colon">:</span>
            <span className="timer-secs">{String(secs).padStart(2, '0')}</span>
          </div>
        </main>

        <div className="session-controls">
          <button className="ctrl-btn ctrl-pause" onClick={() => setPaused((p) => !p)}>
            {paused
              ? <><span className="ctrl-icon">▶</span> Resume</>
              : <><span className="ctrl-icon">⏸</span> Pause</>
            }
          </button>
          <button className="ctrl-btn ctrl-finish" onClick={onFinish}>
            <span className="ctrl-icon">✓</span> Finish Early
          </button>
        </div>
      </div>
    )
  }

  // ── Prepare (config) view ─────────────────────────────────
  return (
    <div className="prepare-root">
      <button className="prepare-help" aria-label="Help">?</button>

      <main className="prepare-main">
        <button className="prepare-back" onClick={onBack} aria-label="Back">
          ← Back
        </button>

        <p className="prepare-label">
          PREPARE YOURSELF &nbsp;
          <span className="prepare-category-badge">
            <span className="pcb-icon">⚡</span>
            {category}
          </span>
        </p>

        <h1 className="prepare-topic">{topic}</h1>

        <button className="btn-start-now" onClick={handleStart}>
          🎙&nbsp; Start Speaking Now
        </button>
      </main>
    </div>
  )
}
