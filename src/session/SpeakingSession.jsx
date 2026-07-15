import { useState, useEffect, useRef } from 'react'
import './SpeakingSession.css'

export default function SpeakingSession({ topic, duration, onFinish }) {
  // Parse duration string like '2m' → seconds
  function parseDuration(d) {
    const mins = parseInt(d, 10)
    return isNaN(mins) ? 120 : mins * 60
  }

  const initialSeconds = parseDuration(duration)
  const [totalSeconds, setTotalSeconds] = useState(initialSeconds)
  const [remaining, setRemaining] = useState(initialSeconds)
  const [paused, setPaused] = useState(false)
  const intervalRef = useRef(null)

  useEffect(() => {
    if (paused) {
      clearInterval(intervalRef.current)
      return
    }

    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current)
          onFinish()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(intervalRef.current)
  }, [paused])

  const mins = Math.floor(remaining / 60)
  const secs = remaining % 60

  function handlePause() {
    setPaused((p) => !p)
  }

  function handleAdjust(delta) {
    const newRemaining = Math.max(10, remaining + delta)
    setRemaining(newRemaining)
    // Reset total to new remaining so arc snaps back to full
    setTotalSeconds(newRemaining)
  }

  return (
    <div className="session-root">
      {/* floating ? */}
      <button className="session-help" aria-label="Help">?</button>

      {/* centred content */}
      <main className="session-main">
        <p className="session-topic">{topic}</p>

        <div className="timer-ring-wrap">
          {/* SVG arc ring */}
          <svg className="timer-svg" viewBox="0 0 220 220">
            {/* grey track */}
            <circle className="timer-track" cx="110" cy="110" r="96" />
            {/* coloured progress arc */}
            <circle
              className="timer-arc"
              cx="110" cy="110" r="96"
              strokeDasharray={`${2 * Math.PI * 96}`}
              strokeDashoffset={`${2 * Math.PI * 96 * (1 - remaining / totalSeconds)}`}
            />
          </svg>
          {/* centred content over the SVG */}
          <div className="timer-ring-inner">
            <div className="session-timer" aria-live="polite">
              <span className="timer-mins">{mins}</span>
              <span className="timer-colon">:</span>
              <span className="timer-secs">{String(secs).padStart(2, '0')}</span>
            </div>
            <div className="timer-adjust">
              <button className="timer-adjust-btn" onClick={() => handleAdjust(-30)}>−0:30</button>
              <button className="timer-adjust-btn" onClick={() => handleAdjust(+30)}>+0:30</button>
            </div>
          </div>
        </div>
      </main>

      {/* bottom controls */}
      <div className="session-controls">
        <button className="ctrl-btn ctrl-pause" onClick={handlePause}>
          {paused ? (
            <>
              <span className="ctrl-icon">▶</span> Resume
            </>
          ) : (
            <>
              <span className="ctrl-icon">⏸</span> Pause
            </>
          )}
        </button>
        <button className="ctrl-btn ctrl-finish" onClick={onFinish}>
          <span className="ctrl-icon">✓</span> Finish Early
        </button>
      </div>
    </div>
  )
}
