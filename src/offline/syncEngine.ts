import type { SurfSession } from '../domain/surfSession'
import type { SessionSender } from './sessionSender'
import type { SessionStorage } from './storage'
import {
  enqueue,
  markFailed,
  markSent,
  nextToSend,
  pendingCount,
  type SyncQueue,
} from './syncQueue'

export interface FlushResult {
  readonly sent: number
  readonly failed: number
  readonly remaining: number
}

export interface FlushOptions {
  storage: SessionStorage
  sender: SessionSender
  /** Horodatage (ms) noté sur les éléments en échec. */
  now: number
}

/** Vidages en cours, par stockage : un seul à la fois. */
const inFlight = new WeakMap<SessionStorage, Promise<FlushResult>>()

/**
 * Vide la file dans l'ordre. Au premier échec, l'élément garde sa place
 * (tentatives + 1) et le vidage s'arrête pour ne pas doubler les suivants.
 * Si un vidage est déjà en cours sur ce stockage, renvoie celui-ci.
 */
export function flushQueue(options: FlushOptions): Promise<FlushResult> {
  const running = inFlight.get(options.storage)
  if (running) return running
  const flushing = runFlush(options).finally(() => inFlight.delete(options.storage))
  inFlight.set(options.storage, flushing)
  return flushing
}

async function runFlush({ storage, sender, now }: FlushOptions): Promise<FlushResult> {
  let sent = 0
  let failed = 0
  let item = nextToSend(await storage.getQueue())
  while (item) {
    const { sessionId } = item
    const session = await storage.getSession(sessionId)
    if (!session) {
      // Session introuvable en local : rien à envoyer, on la retire de la file.
      item = nextToSend(await storage.updateQueue((queue) => markSent(queue, sessionId)))
      continue
    }
    try {
      await sender.send(session)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      await storage.updateQueue((queue) => markFailed(queue, sessionId, message, now))
      failed += 1
      break
    }
    sent += 1
    item = nextToSend(await storage.updateQueue((queue) => markSent(queue, sessionId)))
  }
  return { sent, failed, remaining: pendingCount(await storage.getQueue()) }
}

export interface RecordOptions {
  storage: SessionStorage
  session: SurfSession
  now: number
}

/**
 * Enregistre une session saisie : d'abord en local, puis dans la file d'envoi.
 * Aucun appel réseau ici. Renvoie la file à jour.
 */
export async function recordSession({ storage, session, now }: RecordOptions): Promise<SyncQueue> {
  await storage.saveSession(session)
  return storage.updateQueue((queue) => enqueue(queue, session.id, now))
}
