import { useEffect, useState } from 'react'
import type { SurfSession } from './domain/surfSession'
import { CrossingLayer } from './features/crossing/CrossingLayer'
import { NetworkBanner } from './features/crossing/NetworkBanner'
import { useEurotunnel } from './features/crossing/useEurotunnel'
import { SessionForm } from './features/session/SessionForm'
import { useT } from './i18n/useT'
import { Wave } from './ui/Wave'
import './App.css'

const SPLASH_MS = 900

function App() {
  const { t } = useT()
  // Défi Eurotunnel : réseau, stockage local + envoi, traversée et quiz.
  const eurotunnel = useEurotunnel()
  const { networkStatus, recordSession } = eurotunnel
  // Compteur de la visite en cours ; les sessions elles-mêmes sont gardées dans IndexedDB.
  const [sessions, setSessions] = useState<SurfSession[]>([])
  const [splash, setSplash] = useState(false)

  useEffect(() => {
    if (!splash) return
    const timer = window.setTimeout(() => setSplash(false), SPLASH_MS)
    return () => window.clearTimeout(timer)
  }, [splash])

  const handleSubmit = (session: SurfSession) => {
    setSessions((current) => [...current, session])
    recordSession(session)
    setSplash(true)
  }

  return (
    <>
      <NetworkBanner status={networkStatus} />
      <header className="hero">
        <h1>
          {t('app.title')} <span aria-hidden="true">🏄</span>
        </h1>
        <p className="hero__tagline">{t('app.tagline')}</p>
        <Wave splash={splash} amplitude={eurotunnel.crossing.remous ? 2 : 1} />
      </header>

      <main className="page">
        <h2 className="page__title">{t('session.new')}</h2>
        {sessions.length > 0 && (
          <p className="page__count">{t('app.savedCount', { count: sessions.length })}</p>
        )}
        <SessionForm onSubmit={handleSubmit} />
      </main>
      <CrossingLayer eurotunnel={eurotunnel} />
    </>
  )
}

export default App
