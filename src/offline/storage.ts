import type { SurfSession } from '../domain/surfSession'
import type { SyncQueue } from './syncQueue'

/**
 * Stockage local des sessions et de la file d'envoi.
 * Asynchrone pour pouvoir être implémenté avec IndexedDB : une table `sessions`
 * (clé `id`) et une table `queue`. `updateQueue` correspond à une transaction
 * `readwrite` unique, ce qui évite qu'une saisie et un vidage se marchent dessus.
 */
export interface SessionStorage {
  /** Enregistre (ou remplace) une session, identifiée par son `id`. */
  saveSession(session: SurfSession): Promise<void>
  getSession(id: string): Promise<SurfSession | undefined>
  /** Toutes les sessions, dans l'ordre d'enregistrement. */
  listSessions(): Promise<readonly SurfSession[]>
  getQueue(): Promise<SyncQueue>
  /**
   * Applique une transformation pure à la file de façon atomique et renvoie la nouvelle file.
   * `update` doit être synchrone (contrainte des transactions IndexedDB).
   */
  updateQueue(update: (queue: SyncQueue) => SyncQueue): Promise<SyncQueue>
}

export interface MemoryStorageSeed {
  sessions?: readonly SurfSession[]
  queue?: SyncQueue
}

/** Stockage en mémoire, pour les tests et la démo. Perdu au rechargement de la page. */
export function createMemoryStorage(seed: MemoryStorageSeed = {}): SessionStorage {
  const sessions = new Map<string, SurfSession>()
  for (const session of seed.sessions ?? []) sessions.set(session.id, session)
  let queue: SyncQueue = [...(seed.queue ?? [])]

  return {
    async saveSession(session) {
      sessions.set(session.id, session)
    },
    async getSession(id) {
      return sessions.get(id)
    },
    async listSessions() {
      return [...sessions.values()]
    },
    async getQueue() {
      return queue
    },
    async updateQueue(update) {
      queue = update(queue)
      return queue
    },
  }
}
