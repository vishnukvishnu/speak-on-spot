import { useState } from 'react'
import Home from './home/Home'
import SpeakingSession from './session/SpeakingSession'

function App() {
  const [page, setPage] = useState('home')
  const [session, setSession] = useState({ topic: '', category: '', duration: '2m' })

  function handleStartSpeaking(topic, category, duration) {
    setSession({ topic, category, duration })
    setPage('session')
  }

  function handleFinish() {
    setPage('home')
  }

  if (page === 'session') {
    return (
      <SpeakingSession
        topic={session.topic}
        duration={session.duration}
        onFinish={handleFinish}
      />
    )
  }

  return <Home onStartSpeaking={handleStartSpeaking} />
}

export default App
