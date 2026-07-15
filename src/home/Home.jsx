import { useState, useRef, useEffect } from 'react'
import './Home.css'
import '../prepare/Prepare.css'
import { DURATIONS, DIFFICULTIES, CATEGORIES, TOPICS } from './constants'

// Generic dropdown component
function Dropdown({ value, options, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const selected = options.find(o => o.id === value) || options[0]

  useEffect(() => {
    function onClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  return (
    <div className="dropdown" ref={ref}>
      <button
        className={`dropdown-trigger${open ? ' open' : ''}`}
        onClick={() => setOpen(o => !o)}
      >
        <span className="dropdown-icon">{selected.icon}</span>
        {selected.label}
        <span className="dropdown-arrow">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <ul className="dropdown-menu">
          {options.map(opt => (
            <li
              key={opt.id}
              className={`dropdown-item${opt.id === value ? ' active' : ''}`}
              onClick={() => { onChange(opt.id); setOpen(false) }}
            >
              <span className="dropdown-item-icon">{opt.icon}</span>
              {opt.label}
              {opt.id === value && <span className="dropdown-check">✓</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Navbar() {
  const navItems = [
    { label: 'Practice',        active: true  },
    { label: 'Daily Challenge', active: false },
    { label: 'History',        active: false },
  ]

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="brand-icon">🎙</span>
        <span className="brand-name">SpeakOnSpot</span>
      </div>
      <div className="navbar-pill-group">
        {navItems.map((item) => (
          <button key={item.label} className={`nav-pill${item.active ? ' active' : ''}`}>
            {item.label}
          </button>
        ))}
      </div>
    </nav>
  )
}

export default function Home({ onStartSpeaking }) {
  const [activeCategory, setActiveCategory] = useState('random')
  const [activeDifficulty, setActiveDifficulty] = useState('random')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [duration] = useState('2m')
  const [spinning, setSpinning] = useState(false)
  const intervalRef = useRef(null)
  const endTimeoutRef = useRef(null)

  const topics = TOPICS[activeCategory] || TOPICS.random
  const prevTopic = topics[(currentIndex - 1 + topics.length) % topics.length]
  const currentTopic = topics[currentIndex]
  const nextTopic = topics[(currentIndex + 1) % topics.length]
  const categoryLabel = CATEGORIES.find(c => c.id === activeCategory)?.label

  function handleSpin() {
    if (spinning) return
    setSpinning(true)

    // Cycle through topics rapidly every 150ms for 2 seconds
    intervalRef.current = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % topics.length)
    }, 150)

    // After 2s, stop and land on a random topic
    endTimeoutRef.current = setTimeout(() => {
      clearInterval(intervalRef.current)
      const randomIndex = Math.floor(Math.random() * topics.length)
      setCurrentIndex(randomIndex)
      setSpinning(false)
    }, 1000)
  }

  function handleCategoryChange(id) {
    setActiveCategory(id)
    setCurrentIndex(0)
  }

  return (
    <div className="home-root">
      <Navbar />

      <main className="home-main">

        {/* Two dropdowns */}
        <section className="category-section">
          <Dropdown
            value={activeDifficulty}
            options={DIFFICULTIES}
            onChange={setActiveDifficulty}
          />
          <Dropdown
            value={activeCategory}
            options={CATEGORIES}
            onChange={handleCategoryChange}
          />
        </section>

        {/* Topic carousel */}
        <section className={`topic-section${spinning ? ' spinning' : ''}`}>
          <p className="topic-peek topic-peek--top" onClick={handleSpin}>{prevTopic}</p>
          <hr className="topic-divider" />
          <p className="topic-text">{currentTopic}</p>
          <hr className="topic-divider" />
          <p className="topic-peek topic-peek--bottom" onClick={handleSpin}>{nextTopic}</p>
        </section>

        {/* Bottom bar */}
        <section className="bottom-bar-inner">
          <button className="btn btn-outline spin-btn" onClick={handleSpin}>
            ↺&nbsp; Spin
          </button>
          <button
            className="btn-start-now"
            onClick={() => onStartSpeaking(currentTopic, categoryLabel, duration)}
          >
            🎙&nbsp; Start Speaking Now
          </button>
        </section>
      </main>



    </div>
  )
}
