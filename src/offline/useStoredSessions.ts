import { useCallback, useEffect, useRef, useState } from 'react'
import type { SurfSession } from '../domain/surfSession'
import type { SessionStorage } from './storage'

export interface StoredSessions {
  /** Sessions gardées sur l'appareil, dans l'ordre de saisie. */
  sessions: readonly SurfSession[]
  /** Relit le stockage (après une saisie, par exemple). */
  refresh: () => void
}

/** Liste des sessions enregistrées sur l'appareil, relue au montage et à la demande. */
export function useStoredSessions(storage: SessionStorage): StoredSessions {
  const [sessions, setSessions] = useState<readonly SurfSession[]>([])
  const mounted = useRef(true)

  const refresh = useCallback(() => {
    // `void` : lecture en arrière-plan ; en cas d'échec, on garde la liste déjà affichée.
    void storage
      .listSessions()
      .then((list) => {
        if (mounted.current) setSessions(list)
      })
      .catch(keepDisplayedList)
  }, [storage])

  useEffect(() => {
    mounted.current = true
    refresh()
    return () => {
      mounted.current = false
    }
  }, [refresh])

  return { sessions, refresh }
}

function keepDisplayedList(): void {
  // Rien à faire volontairement : la liste affichée reste la dernière lue.
}
