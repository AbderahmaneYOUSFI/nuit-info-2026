import { useState } from 'react'
import { formatDuration, sessionDurationMinutes } from './domain/session'
import { Wave } from './ui/Wave'
import './App.css'

function App() {
  const [start, setStart] = useState('09:00')
  const [end, setEnd] = useState('10:30')

  let duration: string
  try {
    duration = formatDuration(sessionDurationMinutes(start, end))
  } catch {
    duration = '--:--'
  }

  return (
    <>
      <header className="hero">
        <h1>
          Surf Tracker <span aria-hidden="true">🏄</span>
        </h1>
        <p className="hero__tagline">Tes sessions, la santé de l’océan.</p>
        <Wave />
      </header>

      <main className="page">
        <section className="card" aria-labelledby="new-session">
          <h2 id="new-session">Nouvelle session</h2>
          <div className="times">
            <label className="field">
              <span className="field__label">Entrée dans l’eau</span>
              <input type="time" value={start} onChange={(e) => setStart(e.target.value)} />
            </label>
            <label className="field">
              <span className="field__label">Sortie de l’eau</span>
              <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
            </label>
          </div>
          <p className="duration">
            <span className="duration__label">Durée de la session</span>
            <output className="duration__value">{duration}</output>
          </p>
        </section>
      </main>
    </>
  )
}

export default App
