import { IDBFactory } from 'fake-indexeddb'
import { describe, expect, it, vi } from 'vitest'
import type { SurfSession } from '../domain/surfSession'
import { createIndexedDbStorage, openSurfDatabase } from './indexedDbStorage'
import { createAppStorage } from './storageFactory'
import { enqueue } from './syncQueue'

const SESSION: SurfSession = {
  id: 'a',
  city: 'Lacanau',
  spot: 'La Centrale',
  date: '2026-12-03',
  startTime: '08:00',
  endTime: '09:00',
  durationMinutes: 60,
  products: [],
  attendance: { swimmers: 0, waterSports: 3, fishingBoats: 0, leisureBoats: 0, sailingBoats: 0 },
  pollution: ['mousse'],
  symptoms: ['aucun'],
}

describe('createAppStorage', () => {
  it('écrit dans IndexedDB quand le navigateur le propose', async () => {
    const factory = new IDBFactory()
    const storage = createAppStorage(factory)
    await storage.saveSession(SESSION)
    await storage.updateQueue((queue) => enqueue(queue, 'a', 1))
    expect(await storage.getSession('a')).toEqual(SESSION)
    expect(await storage.listSessions()).toEqual([SESSION])

    const direct = createIndexedDbStorage(await openSurfDatabase(factory))
    expect(await direct.getQueue()).toHaveLength(1)
    expect(await storage.getQueue()).toHaveLength(1)
  })

  it('n’ouvre la base qu’une seule fois', async () => {
    const factory = new IDBFactory()
    const open = vi.spyOn(factory, 'open')
    const storage = createAppStorage(factory)
    await Promise.all([storage.listSessions(), storage.getQueue()])
    expect(open).toHaveBeenCalledTimes(1)
  })

  it('se replie sur la mémoire sans IndexedDB', async () => {
    const storage = createAppStorage(undefined)
    await storage.saveSession(SESSION)
    expect(await storage.listSessions()).toEqual([SESSION])
  })

  it('se replie sur la mémoire si la base refuse de s’ouvrir', async () => {
    const factory = new IDBFactory()
    vi.spyOn(factory, 'open').mockImplementation(() => {
      const request = {} as IDBOpenDBRequest
      queueMicrotask(() => request.onerror?.(new Event('error')))
      return request
    })
    const storage = createAppStorage(factory)
    await storage.saveSession(SESSION)
    expect(await storage.getSession('a')).toEqual(SESSION)
  })
})
