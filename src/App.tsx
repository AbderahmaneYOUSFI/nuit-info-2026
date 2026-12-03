import { useState } from 'react'
import { formatDuration, sessionDurationMinutes } from './domain/session'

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
    <main>
      <h1>🌊 Surf Tracker</h1>
      <p>Enregistrez vos sessions de surf et aidez Surfrider à surveiller la qualité de l’eau.</p>

      <section aria-labelledby="new-session">
        <h2 id="new-session">Nouvelle session</h2>
        <label>
          Entrée dans l’eau
          <input type="time" value={start} onChange={(e) => setStart(e.target.value)} />
        </label>
        <label>
          Sortie de l’eau
          <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
        </label>
        <p>
          Durée de la session : <output>{duration}</output>
        </p>
      </section>
    </main>
  )
}

export default App
