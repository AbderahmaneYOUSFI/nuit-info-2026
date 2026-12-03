import type { SurfSession } from '../domain/surfSession'
import type { SessionStorage } from './storage'
import type { SyncQueue } from './syncQueue'

export const DB_NAME = 'surf-tracker'
const DB_VERSION = 1
const SESSIONS = 'sessions'
const META = 'meta'
const QUEUE_KEY = 'queue'

/** Une session et son rang d'enregistrement (pour relire dans l'ordre de saisie). */
interface SessionRecord {
  id: string
  seq: number
  session: SurfSession
}

/** Transforme une requête IndexedDB en promesse. */
export function promisify<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

/** Attend la fin d'une transaction ; la promesse échoue si elle est annulée. */
export function done(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve()
    transaction.onabort = () => reject(transaction.error ?? new DOMException('Transaction annulée', 'AbortError'))
  })
}

/** Ouvre (et crée au besoin) la base : une table `sessions` et une table `meta` pour la file. */
export function openSurfDatabase(factory: IDBFactory = indexedDB, name = DB_NAME): Promise<IDBDatabase> {
  const request = factory.open(name, DB_VERSION)
  request.onupgradeneeded = () => {
    const db = request.result
    const sessions = db.createObjectStore(SESSIONS, { keyPath: 'id' })
    sessions.createIndex('seq', 'seq', { unique: true })
    db.createObjectStore(META)
  }
  return promisify(request)
}

/**
 * Stockage persistant dans IndexedDB : les sessions survivent au rechargement
 * et à la coupure du réseau. Chaque écriture est une transaction unique.
 */
export function createIndexedDbStorage(db: IDBDatabase): SessionStorage {
  return {
    async saveSession(session) {
      const transaction = db.transaction(SESSIONS, 'readwrite')
      const store = transaction.objectStore(SESSIONS)
      const existing = await promisify<SessionRecord | undefined>(store.get(session.id))
      const last = await promisify(store.index('seq').openCursor(null, 'prev'))
      const lastSeq = last ? (last.value as SessionRecord).seq : 0
      const record: SessionRecord = { id: session.id, seq: existing?.seq ?? lastSeq + 1, session }
      store.put(record)
      await done(transaction)
    },

    async getSession(id) {
      const store = db.transaction(SESSIONS, 'readonly').objectStore(SESSIONS)
      const record = await promisify<SessionRecord | undefined>(store.get(id))
      return record?.session
    },

    async listSessions() {
      const index = db.transaction(SESSIONS, 'readonly').objectStore(SESSIONS).index('seq')
      const records = await promisify<SessionRecord[]>(index.getAll())
      return records.map((record) => record.session)
    },

    async getQueue() {
      const store = db.transaction(META, 'readonly').objectStore(META)
      return (await promisify<SyncQueue | undefined>(store.get(QUEUE_KEY))) ?? []
    },

    async updateQueue(update) {
      const transaction = db.transaction(META, 'readwrite')
      const store = transaction.objectStore(META)
      const current = (await promisify<SyncQueue | undefined>(store.get(QUEUE_KEY))) ?? []
      const next = update(current)
      store.put(next, QUEUE_KEY)
      await done(transaction)
      return next
    },
  }
}
