import { IDBFactory } from 'fake-indexeddb'
import { beforeEach, describe, expect, it } from 'vitest'
import type { SurfSession } from '../domain/surfSession'
import { createIndexedDbStorage, done, openSurfDatabase, promisify } from './indexedDbStorage'
import type { SessionStorage } from './storage'
import { enqueue, markSent } from './syncQueue'

function session(id: string, spot = 'La Gravière'): SurfSession {
  return {
    id,
    city: 'Hossegor',
    spot,
    date: '2026-12-03',
    startTime: '09:00',
    endTime: '10:30',
    durationMinutes: 90,
    products: ['creme-solaire'],
    attendance: { swimmers: 2, waterSports: 5, fishingBoats: 0, leisureBoats: 1, sailingBoats: 0 },
    pollution: [],
    symptoms: ['aucun'],
  }
}

let factory: IDBFactory
let storage: SessionStorage

beforeEach(async () => {
  factory = new IDBFactory()
  storage = createIndexedDbStorage(await openSurfDatabase(factory))
})

describe('createIndexedDbStorage', () => {
  it('démarre vide', async () => {
    expect(await storage.listSessions()).toEqual([])
    expect(await storage.getQueue()).toEqual([])
    expect(await storage.getSession('a')).toBeUndefined()
  })

  it('relit les sessions dans l’ordre d’enregistrement, pas dans l’ordre des identifiants', async () => {
    await storage.saveSession(session('z'))
    await storage.saveSession(session('a'))
    expect((await storage.listSessions()).map((s) => s.id)).toEqual(['z', 'a'])
    expect(await storage.getSession('a')).toEqual(session('a'))
  })

  it('remplace une session de même identifiant sans changer sa place', async () => {
    await storage.saveSession(session('a'))
    await storage.saveSession(session('b'))
    await storage.saveSession(session('a', 'Les Culs Nuls'))
    const all = await storage.listSessions()
    expect(all.map((s) => s.id)).toEqual(['a', 'b'])
    expect(all[0].spot).toBe('Les Culs Nuls')
  })

  it('met à jour la file de façon atomique', async () => {
    const first = await storage.updateQueue((queue) => enqueue(queue, 'a', 1))
    expect(first).toEqual([{ sessionId: 'a', attempts: 0, enqueuedAt: 1 }])
    await storage.updateQueue((queue) => enqueue(queue, 'b', 2))
    const after = await storage.updateQueue((queue) => markSent(queue, 'a'))
    expect(after.map((item) => item.sessionId)).toEqual(['b'])
    expect(await storage.getQueue()).toEqual(after)
  })

  it('garde les données quand on rouvre la base (rechargement de la page)', async () => {
    await storage.saveSession(session('a'))
    await storage.updateQueue((queue) => enqueue(queue, 'a', 1))
    const reopened = createIndexedDbStorage(await openSurfDatabase(factory))
    expect(await reopened.getSession('a')).toEqual(session('a'))
    expect(await reopened.getQueue()).toHaveLength(1)
  })

  it('n’écrit rien si la transformation de la file échoue', async () => {
    await storage.updateQueue((queue) => enqueue(queue, 'a', 1))
    await expect(
      storage.updateQueue(() => {
        throw new Error('boum')
      }),
    ).rejects.toThrow('boum')
    expect(await storage.getQueue()).toHaveLength(1)
  })
})

describe('erreurs IndexedDB', () => {
  it('refuse d’ouvrir une base plus récente que l’application', async () => {
    const newer = await promisify(factory.open('ancienne-app', 5))
    newer.close()
    await expect(openSurfDatabase(factory, 'ancienne-app')).rejects.toMatchObject({ name: 'VersionError' })
  })

  it('signale une transaction annulée', async () => {
    const db = await openSurfDatabase(factory, 'annulation')
    const transaction = db.transaction('meta', 'readwrite')
    const finished = done(transaction)
    transaction.abort()
    await expect(finished).rejects.toMatchObject({ name: 'AbortError' })
  })
})
