import { useEffect, useState } from 'react'
import { computeNetworkStatus, type NetworkStatus, type PingResult } from './networkStatus'

export type Ping = () => Promise<PingResult>

interface FetchPingOptions {
  /** Adresse interrogée. Par défaut la racine de l'app, servie par le même serveur. */
  url?: string
  /** Au-delà, la requête est abandonnée et compte comme un échec. */
  timeoutMs?: number
  now?: () => number
}

/** Ping réel : requête HEAD sans cache, chronométrée, qui ne lève jamais d'erreur. */
export function createFetchPing({
  url = import.meta.env.BASE_URL,
  timeoutMs = 5000,
  now = () => performance.now(),
}: FetchPingOptions = {}): Ping {
  return async () => {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    const started = now()
    try {
      const response = await fetch(`${url}?t=${Date.now()}`, {
        method: 'HEAD',
        cache: 'no-store',
        signal: controller.signal,
      })
      return { ok: response.ok, durationMs: now() - started }
    } catch {
      return { ok: false, durationMs: now() - started }
    } finally {
      clearTimeout(timer)
    }
  }
}

interface NetworkInformationLike {
  effectiveType?: string
}

function readEffectiveType(): string | undefined {
  const connection = (navigator as Navigator & { connection?: NetworkInformationLike }).connection
  return connection?.effectiveType
}

export interface UseNetworkStatusOptions {
  ping?: Ping
  /** Délai entre deux pings, en ms. */
  intervalMs?: number
  /** État imposé par le panneau de démo. */
  forced?: NetworkStatus
}

const defaultPing = createFetchPing()

/**
 * Branche le navigateur (événements online/offline, ping périodique) sur
 * `computeNetworkStatus`. Toute la décision reste dans la fonction pure.
 */
export function useNetworkStatus({
  ping = defaultPing,
  intervalMs = 15_000,
  forced,
}: UseNetworkStatusOptions = {}): NetworkStatus {
  const [navigatorOnline, setNavigatorOnline] = useState(() => navigator.onLine)
  const [lastPing, setLastPing] = useState<PingResult | undefined>(undefined)

  useEffect(() => {
    let active = true

    const runPing = () => {
      // `void` : le résultat est traité dans la chaîne, rien à attendre ici.
      void ping()
        .catch((): PingResult => ({ ok: false, durationMs: 0 }))
        .then((result) => {
          if (active) setLastPing(result)
        })
    }
    const handleOnline = () => {
      setNavigatorOnline(true)
      // L'ancien ping en échec ne doit pas masquer le retour du réseau.
      setLastPing(undefined)
      runPing()
    }
    const handleOffline = () => setNavigatorOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    runPing()
    const interval = setInterval(runPing, intervalMs)

    return () => {
      active = false
      clearInterval(interval)
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [ping, intervalMs])

  return computeNetworkStatus({
    navigatorOnline,
    lastPing,
    effectiveType: readEffectiveType(),
    forced,
  })
}
