import { useCallback, useState } from 'react'
import type { SurfSession } from '../../domain/surfSession'
import { useSetLanguage } from '../../i18n/useT'
import { useCrossing, type CrossingControls } from '../../offline/crossing/useCrossing'
import type { NetworkStatus } from '../../offline/networkStatus'
import { createFakeSender, type SessionSender } from '../../offline/sessionSender'
import type { SessionStorage } from '../../offline/storage'
import { createAppStorage } from '../../offline/storageFactory'
import { useNetworkStatus, type Ping } from '../../offline/useNetworkStatus'
import { useStoredSessions } from '../../offline/useStoredSessions'
import { useSync, type SyncState } from '../../offline/useSync'

// Une seule base et un seul envoi pour toute l'application (instances stables pour useSync).
const appStorage = createAppStorage()
// Pas encore de backend : l'envoi est simulé, avec un petit délai pour voir le compteur bouger.
const appSender = createFakeSender({ delayMs: 400 })

/** Un stockage en panne ne doit pas bloquer le formulaire : la session reste affichée à l'écran. */
function keepFormUsable(): void {
  // Rien à faire volontairement : le compteur « en attente » n'augmente simplement pas.
}

export interface UseEurotunnelOptions {
  storage?: SessionStorage
  sender?: SessionSender
  ping?: Ping
}

export interface EurotunnelState {
  networkStatus: NetworkStatus
  /** État réseau imposé depuis le panneau de démo (`undefined` = signaux réels). */
  forcedNetwork: NetworkStatus | undefined
  forceNetwork: (status: NetworkStatus | undefined) => void
  crossing: CrossingControls
  sync: SyncState
  /** Enregistre une session en local puis l'envoie dès que le réseau le permet. */
  recordSession: (session: SurfSession) => void
  /** Sessions gardées sur l'appareil (historique, badges, tableau de bord). */
  sessions: readonly SurfSession[]
  quizOpen: boolean
  openQuiz: () => void
  closeQuiz: () => void
}

/** Branche ensemble l'état réseau, la file d'envoi, la traversée et le quiz (défi Eurotunnel). */
export function useEurotunnel({
  storage = appStorage,
  sender = appSender,
  ping,
}: UseEurotunnelOptions = {}): EurotunnelState {
  const setLanguage = useSetLanguage()
  const [forcedNetwork, forceNetwork] = useState<NetworkStatus | undefined>(undefined)
  const networkStatus = useNetworkStatus({ forced: forcedNetwork, ...(ping ? { ping } : {}) })
  const [quizOpen, setQuizOpen] = useState(false)
  const openQuiz = useCallback(() => setQuizOpen(true), [])
  const closeQuiz = useCallback(() => setQuizOpen(false), [])
  const crossing = useCrossing({ setLanguage, openQuiz })
  const sync = useSync({ storage, sender, status: networkStatus })
  const { sessions, refresh } = useStoredSessions(storage)

  const { record } = sync
  const recordSession = useCallback(
    (session: SurfSession) => {
      // `void` : la saisie n'attend jamais le stockage ni le réseau.
      // La liste est relue dans tous les cas : la session est écrite en local avant l'envoi.
      void record(session).catch(keepFormUsable).finally(refresh)
    },
    [record, refresh],
  )

  return {
    networkStatus,
    forcedNetwork,
    forceNetwork,
    crossing,
    sync,
    recordSession,
    sessions,
    quizOpen,
    openQuiz,
    closeQuiz,
  }
}
