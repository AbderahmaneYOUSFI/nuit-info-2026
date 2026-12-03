import { useCallback, useEffect, useRef, useState } from 'react'
import type { SurfSession } from '../domain/surfSession'
import type { NetworkStatus } from './networkStatus'
import type { SessionSender } from './sessionSender'
import type { SessionStorage } from './storage'
import { flushQueue, recordSession, type FlushResult } from './syncEngine'
import { pendingCount } from './syncQueue'

export interface UseSyncOptions {
  /** Doit rester la même instance d'un rendu à l'autre. */
  storage: SessionStorage
  sender: SessionSender
  status: NetworkStatus
  /** Horloge injectable pour les tests. */
  now?: () => number
}

export interface SyncState {
  /** Sessions en attente d'envoi. */
  pending: number
  /** Sessions arrivées chez Surfrider lors du dernier vidage réussi (0 sinon). */
  lastSyncedCount: number
  /** Enregistre une session en local, puis l'envoie tout de suite si on est en ligne. */
  record: (session: SurfSession) => Promise<void>
  /** Lance un vidage de la file. */
  flush: () => Promise<FlushResult>
  /** Efface le message « sessions arrivées » une fois affiché. */
  acknowledgeSynced: () => void
}

/**
 * Un stockage ou un envoi en échec ne casse pas l'interface : on garde le compteur affiché,
 * la file est intacte et sera relue au prochain essai.
 */
function keepCurrentState(): void {
  // Rien à faire volontairement.
}

/** Branche la file d'envoi sur l'état réseau : elle se vide au passage à `online`. */
export function useSync({ storage, sender, status, now = Date.now }: UseSyncOptions): SyncState {
  const [pending, setPending] = useState(0)
  const [lastSyncedCount, setLastSyncedCount] = useState(0)

  const deps = useRef({ storage, sender, now, status })
  const mounted = useRef(false)

  useEffect(() => {
    deps.current = { storage, sender, now, status }
  })

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const flush = useCallback(async () => {
    const current = deps.current
    const result = await flushQueue({
      storage: current.storage,
      sender: current.sender,
      now: current.now(),
    })
    // On relit la file : une session a pu être saisie pendant le vidage,
    // `result.remaining` serait alors déjà périmé.
    const remaining = pendingCount(await current.storage.getQueue())
    if (mounted.current) {
      setPending(remaining)
      if (result.sent > 0) setLastSyncedCount(result.sent)
    }
    return result
  }, [])

  const record = useCallback(
    async (session: SurfSession) => {
      const current = deps.current
      const queue = await recordSession({
        storage: current.storage,
        session,
        now: current.now(),
      })
      if (mounted.current) setPending(pendingCount(queue))
      if (deps.current.status === 'online') await flush()
    },
    [flush],
  )

  const acknowledgeSynced = useCallback(() => setLastSyncedCount(0), [])

  // Compteur initial : la file a pu être remplie lors d'une visite précédente.
  useEffect(() => {
    let cancelled = false
    // `void` : promesse volontairement non attendue, son échec est traité dans la chaîne.
    void storage
      .getQueue()
      .then((queue) => {
        if (!cancelled) setPending(pendingCount(queue))
      })
      .catch(keepCurrentState)
    return () => {
      cancelled = true
    }
  }, [storage])

  useEffect(() => {
    // `void` : en cas d'échec, les sessions restent dans la file et repartiront au prochain retour du réseau.
    if (status === 'online') void flush().catch(keepCurrentState)
  }, [status, flush])

  return {
    pending,
    lastSyncedCount,
    record,
    flush,
    acknowledgeSynced,
  }
}
