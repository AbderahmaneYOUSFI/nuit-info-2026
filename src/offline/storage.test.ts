import { describe, expect, it } from 'vitest'
import type { SurfSession } from '../domain/surfSession'
import { createMemoryStorage } from './storage'
import { enqueue } from './syncQueue'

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
    attendance: {
      swimmers: 2,
      waterSports: 5,
      fishingBoats: 0,
      leisureBoats: 1,
      sailingBoats: 0,
    },
    pollution: [],
    symptoms: ['aucun'],
  }
}

describe('createMemoryStorage', () => {
  it('démarre vide', async () => {
    const storage = createMemoryStorage()
    expect(await storage.listSessions()).toEqual([])
    expect(await storage.getQueue()).toEqual([])
    expect(await storage.getSession('a')).toBeUndefined()
  })

  it('enregistre et relit les sessions dans l’ordre', async () => {
    const storage = createMemoryStorage()
    await storage.saveSession(session('a'))
    await storage.saveSession(session('b'))
    expect((await storage.listSessions()).map((s) => s.id)).toEqual(['a', 'b'])
    expect(await storage.getSession('b')).toEqual(session('b'))
  })

  it('remplace une session de même identifiant', async () => {
    const storage = createMemoryStorage()
    await storage.saveSession(session('a'))
    await storage.saveSession(session('a', 'Les Culs Nuls'))
    const all = await storage.listSessions()
    expect(all).toHaveLength(1)
    expect(all[0].spot).toBe('Les Culs Nuls')
  })

  it('met à jour la file et renvoie la nouvelle version', async () => {
    const storage = createMemoryStorage()
    const updated = await storage.updateQueue((queue) => enqueue(queue, 'a', 5))
    expect(updated).toEqual([{ sessionId: 'a', attempts: 0, enqueuedAt: 5 }])
    expect(await storage.getQueue()).toEqual(updated)
  })

  it('peut être pré-remplie pour la démo', async () => {
    const queue = enqueue([], 'a', 1)
    const storage = createMemoryStorage({ sessions: [session('a')], queue })
    expect(await storage.getSession('a')).toEqual(session('a'))
    expect(await storage.getQueue()).toEqual(queue)
  })
})
