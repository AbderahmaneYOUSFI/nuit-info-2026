import { motion } from 'motion/react'
import { lazy, Suspense, useEffect, useState } from 'react'
import type { SurfSession } from './domain/surfSession'
import { BadgeBoard } from './features/badges/BadgeBoard'
import { CrossingLayer } from './features/crossing/CrossingLayer'
import { SessionHistory } from './features/history/SessionHistory'
import type { Screen } from './features/navigation/screens'
import { TabBar } from './features/navigation/TabBar'
import { SpotCard } from './features/spot/SpotCard'
import { SurfriderDashboard } from './features/surfrider/SurfriderDashboard'
import { doux } from './styles/motion'
import { NetworkBanner } from './features/crossing/NetworkBanner'
import { useEurotunnel } from './features/crossing/useEurotunnel'
import { SessionForm } from './features/session/SessionForm'
import { useT } from './i18n/useT'
import { Wave } from './ui/Wave'
import './App.css'

// Océan 3D chargé à part : three.js ne ralentit pas l'ouverture de l'app (précaché pour le hors connexion).
const Ocean3D = lazy(() => import('./ui/ocean3d/Ocean3D'))

const SPLASH_MS = 900

function App() {
  const { t } = useT()
  // Défi Eurotunnel : réseau, stockage local + envoi, traversée et quiz.
  const eurotunnel = useEurotunnel()
  const { networkStatus, recordSession } = eurotunnel
  // Compteur de la visite en cours ; les sessions elles-mêmes sont gardées dans IndexedDB.
  const [sessions, setSessions] = useState<SurfSession[]>([])
  const [splash, setSplash] = useState(false)
  const [screen, setScreen] = useState<Screen>('session')

  useEffect(() => {
    if (!splash) return
    const timer = window.setTimeout(() => setSplash(false), SPLASH_MS)
    return () => window.clearTimeout(timer)
  }, [splash])

  const amplitude = eurotunnel.crossing.remous ? 2 : 1

  const handleSubmit = (session: SurfSession) => {
    setSessions((current) => [...current, session])
    recordSession(session)
    setSplash(true)
  }

  return (
    <>
      <NetworkBanner status={networkStatus} />
      <header className="hero">
        <Suspense fallback={null}>
          <Ocean3D splash={splash} amplitude={amplitude} />
        </Suspense>
        <h1 className="hero__title">{t('app.title')}</h1>
        <p className="hero__tagline">{t('app.tagline')}</p>
        <Wave splash={splash} amplitude={amplitude} />
      </header>

      <TabBar current={screen} onChange={setScreen} />

      <motion.main
        key={screen}
        className="page"
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={doux}
      >
        {screen === 'session' && (
          <>
            <h2 className="page__title">{t('session.new')}</h2>
            {sessions.length > 0 && (
              <p className="page__count">{t('app.savedCount', { count: sessions.length })}</p>
            )}
            <SessionForm onSubmit={handleSubmit} />
          </>
        )}
        {screen === 'spot' && <SpotCard />}
        {screen === 'history' && <SessionHistory sessions={eurotunnel.sessions} />}
        {screen === 'badges' && <BadgeBoard sessions={eurotunnel.sessions} />}
        {screen === 'surfrider' && <SurfriderDashboard sessions={eurotunnel.sessions} />}
      </motion.main>
      <CrossingLayer eurotunnel={eurotunnel} />
    </>
  )
}

export default App
