import { useEffect, useState } from 'react'
import type { SurfSession } from './domain/surfSession'
import { NetworkBanner } from './features/crossing/NetworkBanner'
import { SessionForm } from './features/session/SessionForm'
import { useT } from './i18n/useT'
import { useNetworkStatus } from './offline/useNetworkStatus'
import { Wave } from './ui/Wave'
import './App.css'

const SPLASH_MS = 900

function App() {
  const { t } = useT()
  const networkStatus = useNetworkStatus()
  // En attendant le stockage hors connexion, les sessions vivent en mémoire.
  const [sessions, setSessions] = useState<SurfSession[]>([])
  const [splash, setSplash] = useState(false)

  useEffect(() => {
    if (!splash) return
    const timer = window.setTimeout(() => setSplash(false), SPLASH_MS)
    return () => window.clearTimeout(timer)
  }, [splash])

  const handleSubmit = (session: SurfSession) => {
    setSessions((current) => [...current, session])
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
        <Wave splash={splash} />
      </header>

      <main className="page">
        <h2 className="page__title">{t('session.new')}</h2>
        {sessions.length > 0 && (
          <p className="page__count">{t('app.savedCount', { count: sessions.length })}</p>
        )}
        <SessionForm onSubmit={handleSubmit} />
      </main>
    </>
  )
}

export default App
