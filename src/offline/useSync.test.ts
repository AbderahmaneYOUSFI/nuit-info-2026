import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { SurfSession } from '../domain/surfSession'
import type { NetworkStatus } from './networkStatus'
import { createFakeSender, type SessionSender } from './sessionSender'
import { createMemoryStorage, type SessionStorage } from './storage'
import { recordSession } from './syncEngine'
import { useSync } from './useSync'

function session(id: string): SurfSession {
  return {
    id,
    city: 'Seignosse',
    spot: 'Les Estagnots',
    date: '2026-12-03',
    startTime: '11:00',
    endTime: '12:00',
    durationMinutes: 60,
    products: [],
    attendance: {
      swimmers: 0,
      waterSports: 4,
      fishingBoats: 0,
      leisureBoats: 0,
      sailingBoats: 0,
    },
    pollution: [],
    symptoms: ['otite'],
  }
}

/** Envoi contrôlé par le test : chaque appel attend qu'on le libère. */
function controlledSender() {
  const releases: Array<() => void> = []
  const sender: SessionSender = {
    send: () =>
      new Promise<void>((resolve) => {
        releases.push(resolve)
      }),
  }
  return { sender, releases }
}

function renderSync(
  storage: SessionStorage,
  sender: SessionSender,
  status: NetworkStatus,
  now = () => 1000,
) {
  return renderHook(
    ({ status: current }: { status: NetworkStatus }) =>
      useSync({ storage, sender, status: current, now }),
    { initialProps: { status } },
  )
}

describe('useSync', () => {
  it('lit le nombre de sessions déjà en attente au montage', async () => {
    const storage = createMemoryStorage()
    await recordSession({ storage, session: session('a'), now: 0 })
    const { result } = renderSync(storage, createFakeSender(), 'offline')
    await waitFor(() => expect(result.current.pending).toBe(1))
    expect(result.current.lastSyncedCount).toBe(0)
  })

  it('garde les sessions saisies hors connexion en attente, sans les envoyer', async () => {
    const storage = createMemoryStorage()
    const sender = createFakeSender()
    const { result } = renderSync(storage, sender, 'offline')
    await act(() => result.current.record(session('a')))
    await act(() => result.current.record(session('b')))
    expect(result.current.pending).toBe(2)
    expect(sender.sent).toEqual([])
    expect(await storage.listSessions()).toHaveLength(2)
  })

  it('vide la file au passage à online et annonce les sessions arrivées', async () => {
    const storage = createMemoryStorage()
    const sender = createFakeSender()
    const { result, rerender } = renderSync(storage, sender, 'offline')
    await act(() => result.current.record(session('a')))
    await act(() => result.current.record(session('b')))

    rerender({ status: 'degraded' })
    expect(sender.sent).toEqual([])

    rerender({ status: 'online' })
    await waitFor(() => expect(result.current.lastSyncedCount).toBe(2))
    expect(result.current.pending).toBe(0)
    expect(sender.sent.map((s) => s.id)).toEqual(['a', 'b'])

    act(() => result.current.acknowledgeSynced())
    expect(result.current.lastSyncedCount).toBe(0)
  })

  it('envoie tout de suite une session saisie en ligne', async () => {
    const storage = createMemoryStorage()
    const sender = createFakeSender()
    const { result } = renderSync(storage, sender, 'online')
    await act(() => result.current.record(session('a')))
    expect(sender.sent.map((s) => s.id)).toEqual(['a'])
    expect(result.current.pending).toBe(0)
    expect(result.current.lastSyncedCount).toBe(1)
  })

  it('garde la session en attente quand l’envoi échoue', async () => {
    const storage = createMemoryStorage()
    const sender = createFakeSender({ shouldFail: () => true })
    const { result } = renderSync(storage, sender, 'online', () => 777)
    await act(() => result.current.record(session('a')))
    expect(result.current.pending).toBe(1)
    expect(result.current.lastSyncedCount).toBe(0)
    expect((await storage.getQueue())[0]).toMatchObject({
      attempts: 1,
      lastAttemptAt: 777,
    })
  })

  it('n’annonce l’arrivée qu’une fois l’envoi terminé', async () => {
    const storage = createMemoryStorage()
    await recordSession({ storage, session: session('a'), now: 0 })
    const { sender, releases } = controlledSender()
    const { result } = renderSync(storage, sender, 'online')
    await waitFor(() => expect(releases).toHaveLength(1))
    expect(result.current.pending).toBe(1)
    expect(result.current.lastSyncedCount).toBe(0)
    await act(async () => releases.shift()?.())
    await waitFor(() => expect(result.current.lastSyncedCount).toBe(1))
    expect(result.current.pending).toBe(0)
  })

  it('ne met plus l’état à jour après le démontage', async () => {
    const storage = createMemoryStorage()
    await recordSession({ storage, session: session('a'), now: 0 })
    const { sender, releases } = controlledSender()
    const { result, unmount } = renderSync(storage, sender, 'online')
    await waitFor(() => expect(releases).toHaveLength(1))
    const { flush, record } = result.current
    const before = result.current
    unmount()
    releases.shift()?.()
    await waitFor(() => expect(storage.getQueue()).resolves.toEqual([]))
    expect(result.current).toBe(before)

    // Un appel tardif après démontage aboutit sans toucher à l'état.
    const recording = record(session('b'))
    await waitFor(() => expect(releases).toHaveLength(1))
    releases.shift()?.()
    await recording
    expect(await storage.getQueue()).toEqual([])
    expect(await flush()).toEqual({ sent: 0, failed: 0, remaining: 0 })
    expect(result.current).toBe(before)
  })

  it('ignore le compteur initial si le composant est démonté avant la lecture', async () => {
    const storage = createMemoryStorage()
    let answer: (count: number) => void = () => undefined
    vi.spyOn(storage, 'getQueue').mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          answer = (count) =>
            resolve(
              Array.from({ length: count }, (_, i) => ({
                sessionId: `s${i}`,
                attempts: 0,
                enqueuedAt: 0,
              })),
            )
        }),
    )
    const { result, unmount } = renderSync(storage, createFakeSender(), 'offline')
    unmount()
    await act(async () => answer(3))
    expect(result.current.pending).toBe(0)
  })
})

describe('useSync en cas de stockage en panne', () => {
  function brokenStorage(): SessionStorage {
    const fail = () => Promise.reject(new Error('disque plein'))
    return {
      ...createMemoryStorage(),
      getQueue: fail,
      updateQueue: fail,
    }
  }

  it('garde un compteur à 0 sans planter si la file est illisible', async () => {
    const storage = brokenStorage()
    const getQueue = vi.spyOn(storage, 'getQueue')
    const { result } = renderSync(storage, createFakeSender(), 'offline')
    await waitFor(() => expect(getQueue).toHaveBeenCalled())
    expect(result.current.pending).toBe(0)
  })

  it('ne plante pas si le vidage automatique échoue au retour du réseau', async () => {
    const storage = brokenStorage()
    const updateQueue = vi.spyOn(storage, 'updateQueue')
    const getQueue = vi.spyOn(storage, 'getQueue')
    const { result } = renderSync(storage, createFakeSender(), 'online')
    await waitFor(() => expect(getQueue.mock.calls.length + updateQueue.mock.calls.length).toBeGreaterThan(1))
    expect(result.current.lastSyncedCount).toBe(0)
  })
})
