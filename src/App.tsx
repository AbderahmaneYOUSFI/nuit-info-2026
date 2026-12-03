import { useState } from 'react'
import { formatDuration, sessionDurationMinutes } from './domain/session'
import { NetworkBanner } from './features/crossing/NetworkBanner'
import { useT } from './i18n/useT'
import { useNetworkStatus } from './offline/useNetworkStatus'
import { Wave } from './ui/Wave'
import './App.css'

function App() {
  const { t } = useT()
  const networkStatus = useNetworkStatus()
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
      <NetworkBanner status={networkStatus} />
      <header className="hero">
        <h1>
          {t('app.title')} <span aria-hidden="true">🏄</span>
        </h1>
        <p className="hero__tagline">{t('app.tagline')}</p>
        <Wave />
      </header>

      <main className="page">
        <section className="card" aria-labelledby="new-session">
          <h2 id="new-session">{t('session.new')}</h2>
          <div className="times">
            <label className="field">
              <span className="field__label">{t('session.entry')}</span>
              <input type="time" value={start} onChange={(e) => setStart(e.target.value)} />
            </label>
            <label className="field">
              <span className="field__label">{t('session.exit')}</span>
              <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
            </label>
          </div>
          <p className="duration">
            <span className="duration__label">{t('session.duration')}</span>
            <output className="duration__value">{duration}</output>
          </p>
        </section>
      </main>
    </>
  )
}

export default App
