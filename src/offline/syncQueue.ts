/**
 * File d'envoi des sessions vers Surfrider : logique pure sur des tableaux immuables.
 * Le temps est toujours fourni par l'appelant.
 */

export interface QueueItem {
  readonly sessionId: string
  readonly attempts: number
  readonly lastError?: string
  /** Horodatage (ms) de l'ajout dans la file. */
  readonly enqueuedAt: number
  /** Horodatage (ms) du dernier échec, absent tant qu'aucun envoi n'a échoué. */
  readonly lastAttemptAt?: number
}

export type SyncQueue = readonly QueueItem[]

/** Délai d'attente de base avant une nouvelle tentative (ms). */
export const RETRY_BASE_MS = 2000
/** Délai d'attente maximal entre deux tentatives (ms). */
export const RETRY_MAX_MS = 60_000

/** Ajoute une session en fin de file, sauf si elle y est déjà. */
export function enqueue(queue: SyncQueue, sessionId: string, now: number): SyncQueue {
  if (queue.some((item) => item.sessionId === sessionId)) return queue
  return [...queue, { sessionId, attempts: 0, enqueuedAt: now }]
}

/** Retire une session envoyée avec succès. */
export function markSent(queue: SyncQueue, sessionId: string): SyncQueue {
  return queue.filter((item) => item.sessionId !== sessionId)
}

/** Note un échec : l'élément garde sa place, son compteur de tentatives augmente. */
export function markFailed(
  queue: SyncQueue,
  sessionId: string,
  error: string,
  now: number,
): SyncQueue {
  return queue.map((item) =>
    item.sessionId === sessionId
      ? {
          ...item,
          attempts: item.attempts + 1,
          lastError: error,
          lastAttemptAt: now,
        }
      : item,
  )
}

export function pendingCount(queue: SyncQueue): number {
  return queue.length
}

/** Prochain élément à envoyer : la tête de file (l'ordre de saisie est respecté). */
export function nextToSend(queue: SyncQueue): QueueItem | undefined {
  return queue[0]
}

/** Délai d'attente après `attempts` échecs : 2 s, 4 s, 8 s… plafonné à 60 s. */
export function retryDelay(attempts: number): number {
  if (attempts <= 0) return 0
  return Math.min(RETRY_BASE_MS * 2 ** (attempts - 1), RETRY_MAX_MS)
}

/** Vrai si l'élément peut être (re)tenté à l'instant `now`. */
export function shouldRetry(item: QueueItem, now: number): boolean {
  if (item.lastAttemptAt === undefined) return true
  return now - item.lastAttemptAt >= retryDelay(item.attempts)
}
