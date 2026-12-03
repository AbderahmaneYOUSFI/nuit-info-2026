import { describe, expect, it, vi } from 'vitest'
import type { SurfSession } from '../domain/surfSession'
import { createFakeSender, FAKE_SEND_ERROR, type SessionSender } from './sessionSender'
import { createMemoryStorage } from './storage'
import { flushQueue, recordSession } from './syncEngine'
import { enqueue } from './syncQueue'

function session(id: string): SurfSession {
  return {
    id,
    city: 'Lacanau',
    spot: 'Plage Centrale',
    date: '2026-12-03',
    startTime: '08:00',
    endTime: '09:15',
    durationMinutes: 75,
    products: ['creme-solaire'],
    attendance: {
      swimmers: 1,
      waterSports: 8,
      fishingBoats: 0,
      leisureBoats: 0,
      sailingBoats: 2,
    },
    pollution: ['dechets'],
    symptoms: ['aucun'],
  }
}

async function storageWith(...ids: string[]) {
  const storage = createMemoryStorage()
  for (const [index, id] of ids.entries()) {
    await recordSession({ storage, session: session(id), now: index })
  }
  return storage
}

describe('recordSession', () => {
  it('écrit la session en local avant de l’ajouter à la file', async () => {
    const storage = createMemoryStorage()
    const save = vi.spyOn(storage, 'saveSession')
    const update = vi.spyOn(storage, 'updateQueue')
    const queue = await recordSession({
      storage,
      session: session('a'),
      now: 42,
    })
    expect(save.mock.invocationCallOrder[0]).toBeLessThan(update.mock.invocationCallOrder[0])
    expect(queue).toEqual([{ sessionId: 'a', attempts: 0, enqueuedAt: 42 }])
    expect(await storage.getSession('a')).toEqual(session('a'))
  })

  it('n’ajoute pas deux fois la même session à la file', async () => {
    const storage = await storageWith('a')
    const queue = await recordSession({
      storage,
      session: session('a'),
      now: 99,
    })
    expect(queue).toHaveLength(1)
  })
})

describe('flushQueue', () => {
  it('ne fait rien sur une file vide', async () => {
    const sender = createFakeSender()
    const result = await flushQueue({
      storage: createMemoryStorage(),
      sender,
      now: 0,
    })
    expect(result).toEqual({ sent: 0, failed: 0, remaining: 0 })
    expect(sender.sent).toEqual([])
  })

  it('envoie toutes les sessions dans l’ordre et vide la file', async () => {
    const storage = await storageWith('a', 'b', 'c')
    const sender = createFakeSender()
    const result = await flushQueue({ storage, sender, now: 10 })
    expect(result).toEqual({ sent: 3, failed: 0, remaining: 0 })
    expect(sender.sent.map((s) => s.id)).toEqual(['a', 'b', 'c'])
    expect(await storage.getQueue()).toEqual([])
    expect(await storage.listSessions()).toHaveLength(3)
  })

  it('s’arrête au premier échec et garde l’élément à sa place', async () => {
    const storage = await storageWith('a', 'b', 'c')
    const sender = createFakeSender({ shouldFail: (s) => s.id === 'b' })
    const result = await flushQueue({ storage, sender, now: 500 })
    expect(result).toEqual({ sent: 1, failed: 1, remaining: 2 })
    expect(sender.sent.map((s) => s.id)).toEqual(['a'])
    const queue = await storage.getQueue()
    expect(queue.map((item) => item.sessionId)).toEqual(['b', 'c'])
    expect(queue[0]).toMatchObject({
      attempts: 1,
      lastError: FAKE_SEND_ERROR,
      lastAttemptAt: 500,
    })
  })

  it('note une erreur qui n’est pas une instance de Error', async () => {
    const storage = await storageWith('a')
    // Un envoi tiers peut rejeter avec autre chose qu'une Error.
    const sender: SessionSender = { send: () => Promise.reject('tunnel') }
    await flushQueue({ storage, sender, now: 1 })
    expect((await storage.getQueue())[0].lastError).toBe('tunnel')
  })

  it('retire de la file une session introuvable en local', async () => {
    const storage = createMemoryStorage({ queue: enqueue([], 'fantome', 0) })
    await storage.saveSession(session('b'))
    await storage.updateQueue((queue) => enqueue(queue, 'b', 1))
    const sender = createFakeSender()
    const result = await flushQueue({ storage, sender, now: 2 })
    expect(result).toEqual({ sent: 1, failed: 0, remaining: 0 })
    expect(sender.sent.map((s) => s.id)).toEqual(['b'])
  })

  it('ne lance pas deux vidages en parallèle sur le même stockage', async () => {
    const storage = await storageWith('a', 'b')
    const send = vi.fn(() => Promise.resolve())
    const first = flushQueue({ storage, sender: { send }, now: 0 })
    const second = flushQueue({ storage, sender: { send }, now: 0 })
    expect(second).toBe(first)
    expect(await first).toEqual({ sent: 2, failed: 0, remaining: 0 })
    expect(send).toHaveBeenCalledTimes(2)
  })

  it('autorise un nouveau vidage une fois le précédent terminé', async () => {
    const storage = await storageWith('a')
    const sender = createFakeSender({
      shouldFail: (_s, attempt) => attempt === 1,
    })
    expect(await flushQueue({ storage, sender, now: 0 })).toEqual({
      sent: 0,
      failed: 1,
      remaining: 1,
    })
    expect(await flushQueue({ storage, sender, now: 1 })).toEqual({
      sent: 1,
      failed: 0,
      remaining: 0,
    })
  })
})
