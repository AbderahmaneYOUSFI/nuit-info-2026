import { createIndexedDbStorage, openSurfDatabase } from './indexedDbStorage'
import { createMemoryStorage, type SessionStorage } from './storage'

/**
 * Stockage de l'application : IndexedDB si le navigateur le permet, sinon la mémoire
 * (navigation privée stricte, tests). La base s'ouvre au premier usage, une seule fois.
 */
export function createAppStorage(factory: IDBFactory | undefined = globalThis.indexedDB): SessionStorage {
  let ready: Promise<SessionStorage> | undefined
  const resolve = (): Promise<SessionStorage> => {
    ready ??= factory
      ? openSurfDatabase(factory).then(createIndexedDbStorage, () => createMemoryStorage())
      : Promise.resolve(createMemoryStorage())
    return ready
  }

  return {
    saveSession: async (session) => (await resolve()).saveSession(session),
    getSession: async (id) => (await resolve()).getSession(id),
    listSessions: async () => (await resolve()).listSessions(),
    getQueue: async () => (await resolve()).getQueue(),
    updateQueue: async (update) => (await resolve()).updateQueue(update),
  }
}
