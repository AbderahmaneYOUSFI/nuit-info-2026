import { describe, expect, it } from 'vitest'
import { computeNetworkStatus, SLOW_PING_MS, type NetworkStatus } from './networkStatus'

const okPing = (durationMs: number) => ({ ok: true, durationMs })
const failedPing = { ok: false, durationMs: 120 }

describe('computeNetworkStatus', () => {
  it('fixe le seuil de lenteur à 2 secondes', () => {
    expect(SLOW_PING_MS).toBe(2000)
  })

  it('est en ligne quand le navigateur est en ligne et qu’aucun ping n’a encore eu lieu', () => {
    expect(computeNetworkStatus({ navigatorOnline: true })).toBe('online')
  })

  it('est en ligne quand le ping répond vite', () => {
    expect(computeNetworkStatus({ navigatorOnline: true, lastPing: okPing(150) })).toBe('online')
  })

  it('reste en ligne quand le ping met exactement 2 secondes', () => {
    expect(computeNetworkStatus({ navigatorOnline: true, lastPing: okPing(2000) })).toBe('online')
  })

  it('passe en dégradé quand le ping met plus de 2 secondes', () => {
    expect(computeNetworkStatus({ navigatorOnline: true, lastPing: okPing(2001) })).toBe(
      'degraded',
    )
  })

  it.each(['slow-2g', '2g'])('passe en dégradé quand le réseau annonce %s', (effectiveType) => {
    expect(computeNetworkStatus({ navigatorOnline: true, effectiveType })).toBe('degraded')
    expect(
      computeNetworkStatus({ navigatorOnline: true, effectiveType, lastPing: okPing(100) }),
    ).toBe('degraded')
  })

  it.each(['3g', '4g', ''])('ne se méfie pas d’un réseau %s', (effectiveType) => {
    expect(computeNetworkStatus({ navigatorOnline: true, effectiveType })).toBe('online')
  })

  it('est hors connexion quand le navigateur se dit hors ligne', () => {
    expect(computeNetworkStatus({ navigatorOnline: false })).toBe('offline')
  })

  it('est hors connexion quand le navigateur est hors ligne, même avec un ancien ping réussi', () => {
    expect(computeNetworkStatus({ navigatorOnline: false, lastPing: okPing(100) })).toBe('offline')
  })

  it('est hors connexion quand le ping échoue alors que le navigateur se croit en ligne', () => {
    expect(computeNetworkStatus({ navigatorOnline: true, lastPing: failedPing })).toBe('offline')
  })

  it('préfère hors connexion à dégradé quand le ping échoue sur un réseau 2g', () => {
    expect(
      computeNetworkStatus({ navigatorOnline: true, lastPing: failedPing, effectiveType: '2g' }),
    ).toBe('offline')
  })

  it.each<NetworkStatus>(['online', 'degraded', 'offline'])(
    'laisse l’état forcé %s par le panneau de démo primer sur les signaux',
    (forced) => {
      expect(computeNetworkStatus({ navigatorOnline: false, lastPing: failedPing, forced })).toBe(
        forced,
      )
      expect(
        computeNetworkStatus({ navigatorOnline: true, lastPing: okPing(10), forced }),
      ).toBe(forced)
    },
  )
})
