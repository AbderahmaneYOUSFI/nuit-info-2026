import { afterEach, describe, expect, it, vi } from 'vitest'
import type { SurfSession } from '../domain/surfSession'
import { createFakeSender, FAKE_SEND_ERROR } from './sessionSender'

function session(id: string): SurfSession {
  return {
    id,
    city: 'Biarritz',
    spot: 'Côte des Basques',
    date: '2026-12-03',
    startTime: '14:00',
    endTime: '15:00',
    durationMinutes: 60,
    products: [],
    attendance: {
      swimmers: 0,
      waterSports: 3,
      fishingBoats: 0,
      leisureBoats: 0,
      sailingBoats: 0,
    },
    pollution: ['mousse'],
    symptoms: [],
  }
}

afterEach(() => {
  vi.useRealTimers()
})

describe('createFakeSender', () => {
  it('envoie tout de suite par défaut et garde la trace des sessions arrivées', async () => {
    const sender = createFakeSender()
    await sender.send(session('a'))
    await sender.send(session('b'))
    expect(sender.sent.map((s) => s.id)).toEqual(['a', 'b'])
  })

  it('attend le délai configuré avant d’aboutir', async () => {
    vi.useFakeTimers()
    const sender = createFakeSender({ delayMs: 500 })
    const done = vi.fn()
    const sending = sender.send(session('a')).then(done)
    await vi.advanceTimersByTimeAsync(499)
    expect(done).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    await sending
    expect(done).toHaveBeenCalled()
    expect(sender.sent).toHaveLength(1)
  })

  it('échoue quand la fonction de décision le demande, avec le numéro de tentative', async () => {
    const shouldFail = vi.fn((_session: SurfSession, attempt: number) => attempt === 1)
    const sender = createFakeSender({ shouldFail })
    await expect(sender.send(session('a'))).rejects.toThrow(FAKE_SEND_ERROR)
    await sender.send(session('a'))
    expect(shouldFail).toHaveBeenNthCalledWith(2, session('a'), 2)
    expect(sender.sent).toHaveLength(1)
  })

  it('utilise le message d’erreur fourni', async () => {
    const sender = createFakeSender({
      shouldFail: () => true,
      errorMessage: 'tunnel',
    })
    await expect(sender.send(session('a'))).rejects.toThrow('tunnel')
    expect(sender.sent).toEqual([])
  })
})
