export type NetworkStatus = 'online' | 'degraded' | 'offline'

/** Au-delà de ce délai (en ms), un ping réussi signale une connexion faible. */
export const SLOW_PING_MS = 2000

/** Types de réseau annoncés par `navigator.connection` considérés comme trop lents. */
const SLOW_EFFECTIVE_TYPES = new Set(['slow-2g', '2g'])

export interface PingResult {
  ok: boolean
  durationMs: number
}

export interface NetworkSignals {
  /** `navigator.onLine` : peut être vrai sans réseau réel, d'où le ping. */
  navigatorOnline: boolean
  /** Résultat du dernier ping, absent tant qu'aucun n'a répondu. */
  lastPing?: PingResult
  /** `navigator.connection.effectiveType`, quand le navigateur le fournit. */
  effectiveType?: string
  /** État imposé par le panneau de démo : prioritaire sur tous les signaux. */
  forced?: NetworkStatus
}

export function computeNetworkStatus(signals: NetworkSignals): NetworkStatus {
  const { navigatorOnline, lastPing, effectiveType, forced } = signals
  if (forced) return forced
  if (!navigatorOnline || lastPing?.ok === false) return 'offline'
  if (lastPing && lastPing.durationMs > SLOW_PING_MS) return 'degraded'
  if (effectiveType && SLOW_EFFECTIVE_TYPES.has(effectiveType)) return 'degraded'
  return 'online'
}
