import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { NetworkStatus, PingResult } from './networkStatus'
import { createFetchPing, useNetworkStatus } from './useNetworkStatus'

function setNavigatorOnline(value: boolean) {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(value)
}

/** Ping contrôlé par le test : chaque appel attend qu'on le résolve. */
function controlledPing() {
  const pending: Array<(result: PingResult) => void> = []
  const ping = vi.fn(
    () =>
      new Promise<PingResult>((resolve) => {
        pending.push(resolve)
      }),
  )
  async function answer(result: PingResult) {
    await act(async () => {
      pending.shift()?.(result)
    })
  }
  return { ping, answer, pending }
}

beforeEach(() => {
  vi.useFakeTimers()
  setNavigatorOnline(true)
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('useNetworkStatus', () => {
  it('part de l’état du navigateur et lance un ping au montage', () => {
    const { ping } = controlledPing()
    const { result } = renderHook(() => useNetworkStatus({ ping }))
    expect(result.current).toBe('online')
    expect(ping).toHaveBeenCalledTimes(1)
  })

  it('démarre hors connexion si le navigateur est hors ligne', () => {
    setNavigatorOnline(false)
    const { ping } = controlledPing()
    const { result } = renderHook(() => useNetworkStatus({ ping }))
    expect(result.current).toBe('offline')
  })

  it('passe hors connexion quand le ping échoue', async () => {
    const { ping, answer } = controlledPing()
    const { result } = renderHook(() => useNetworkStatus({ ping }))
    await answer({ ok: false, durationMs: 50 })
    expect(result.current).toBe('offline')
  })

  it('passe en dégradé quand le ping est lent', async () => {
    const { ping, answer } = controlledPing()
    const { result } = renderHook(() => useNetworkStatus({ ping }))
    await answer({ ok: true, durationMs: 3500 })
    expect(result.current).toBe('degraded')
  })

  it('considère un ping qui lève une erreur comme un échec', async () => {
    const ping = vi.fn(() => Promise.reject(new Error('réseau coupé')))
    const { result } = renderHook(() => useNetworkStatus({ ping }))
    await act(async () => {})
    expect(result.current).toBe('offline')
  })

  it('relance un ping à chaque intervalle', async () => {
    const { ping, answer } = controlledPing()
    const { result } = renderHook(() => useNetworkStatus({ ping, intervalMs: 5000 }))
    await answer({ ok: false, durationMs: 10 })
    expect(result.current).toBe('offline')

    act(() => {
      vi.advanceTimersByTime(4999)
    })
    expect(ping).toHaveBeenCalledTimes(1)
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(ping).toHaveBeenCalledTimes(2)
    await answer({ ok: true, durationMs: 80 })
    expect(result.current).toBe('online')
  })

  it('réagit aux événements offline et online du navigateur', async () => {
    const { ping, answer } = controlledPing()
    const { result } = renderHook(() => useNetworkStatus({ ping }))
    await answer({ ok: true, durationMs: 80 })

    act(() => {
      window.dispatchEvent(new Event('offline'))
    })
    expect(result.current).toBe('offline')

    act(() => {
      window.dispatchEvent(new Event('online'))
    })
    expect(result.current).toBe('online')
    expect(ping).toHaveBeenCalledTimes(2)
  })

  it('prend en compte un réseau 2g annoncé par le navigateur', () => {
    Object.defineProperty(navigator, 'connection', {
      configurable: true,
      value: { effectiveType: '2g' },
    })
    try {
      const { ping } = controlledPing()
      const { result } = renderHook(() => useNetworkStatus({ ping }))
      expect(result.current).toBe('degraded')
    } finally {
      Reflect.deleteProperty(navigator, 'connection')
    }
  })

  it('laisse l’état forcé primer', async () => {
    const { ping, answer } = controlledPing()
    const { result, rerender } = renderHook<NetworkStatus, { forced?: NetworkStatus }>(
      ({ forced }) => useNetworkStatus({ ping, forced }),
      { initialProps: { forced: 'offline' } },
    )
    await answer({ ok: true, durationMs: 50 })
    expect(result.current).toBe('offline')
    rerender({ forced: undefined })
    expect(result.current).toBe('online')
  })

  it('nettoie timers et écouteurs au démontage', async () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const { ping, answer, pending } = controlledPing()
    const { unmount } = renderHook(() => useNetworkStatus({ ping, intervalMs: 1000 }))
    unmount()

    expect(removeSpy).toHaveBeenCalledWith('online', expect.any(Function))
    expect(removeSpy).toHaveBeenCalledWith('offline', expect.any(Function))
    expect(vi.getTimerCount()).toBe(0)
    vi.advanceTimersByTime(5000)
    expect(ping).toHaveBeenCalledTimes(1)
    // Une réponse tardive après démontage ne provoque pas d'erreur.
    expect(pending).toHaveLength(1)
    await answer({ ok: true, durationMs: 10 })
  })
})

describe('createFetchPing', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('mesure la durée d’une réponse réussie', async () => {
    let clock = 1000
    const fetchMock = vi.fn(async () => {
      clock += 300
      return new Response(null, { status: 200 })
    })
    vi.stubGlobal('fetch', fetchMock)
    const ping = createFetchPing({ url: '/ping', now: () => clock })

    await expect(ping()).resolves.toEqual({ ok: true, durationMs: 300 })
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/^\/ping\?t=\d+$/),
      expect.objectContaining({ method: 'HEAD', cache: 'no-store' }),
    )
  })

  it('signale un échec sur une réponse HTTP en erreur', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 503 })))
    const ping = createFetchPing({ url: '/ping', now: () => 0 })
    await expect(ping()).resolves.toEqual({ ok: false, durationMs: 0 })
  })

  it('signale un échec quand la requête n’aboutit pas', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('Failed to fetch'))))
    const ping = createFetchPing({ url: '/ping', now: () => 0 })
    await expect(ping()).resolves.toEqual({ ok: false, durationMs: 0 })
  })

  it('abandonne la requête après le délai maximal', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_url: string, init: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            init.signal?.addEventListener('abort', () => reject(new DOMException('abort')))
          }),
      ),
    )
    const ping = createFetchPing({ url: '/ping', timeoutMs: 5000 })
    const result = ping()
    vi.advanceTimersByTime(5000)
    await expect(result).resolves.toMatchObject({ ok: false })
  })
})
