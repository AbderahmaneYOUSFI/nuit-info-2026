import { describe, expect, it } from 'vitest'
import {
  barPercent,
  computeDashboardStats,
  exposureStats,
  pollutionCounts,
  sessionsBySpot,
  splitMinutes,
  symptomRate,
  symptomStats,
  tally,
} from './dashboardStats'
import { makeSession, SAMPLE_SESSIONS } from './testSessions'

describe('tally', () => {
  it('compte les identifiants, du plus fréquent au moins fréquent', () => {
    const result = tally([['b', 'a'], ['b'], ['c', 'b']], (keys) => keys)
    expect(result[0]).toEqual({ id: 'b', count: 3 })
  })

  it('départage les égalités par ordre alphabétique', () => {
    expect(tally([['c'], ['a'], ['b']], (keys) => keys)).toEqual([
      { id: 'a', count: 1 },
      { id: 'b', count: 1 },
      { id: 'c', count: 1 },
    ])
  })

  it('renvoie une liste vide sans élément', () => {
    expect(tally([], (keys: readonly string[]) => keys)).toEqual([])
  })
})

describe('sessionsBySpot', () => {
  it('compte les sessions par ville et spot, triées', () => {
    expect(sessionsBySpot(SAMPLE_SESSIONS)).toEqual([
      { city: 'Biarritz', spot: 'La Côte des Basques', count: 2 },
      { city: 'Anglet', spot: 'Les Cavaliers', count: 1 },
      { city: 'Hossegor', spot: 'La Gravière', count: 1 },
    ])
  })

  it('distingue deux spots de même nom dans deux villes', () => {
    const result = sessionsBySpot([
      makeSession({ city: 'Lacanau', spot: 'La Plage' }),
      makeSession({ city: 'Biscarrosse', spot: 'La Plage' }),
    ])
    expect(result).toEqual([
      { city: 'Biscarrosse', spot: 'La Plage', count: 1 },
      { city: 'Lacanau', spot: 'La Plage', count: 1 },
    ])
  })
})

describe('pollutionCounts', () => {
  it('compte les signes signalés sans les zéros', () => {
    expect(pollutionCounts(SAMPLE_SESSIONS)).toEqual([
      { id: 'dechets', count: 3 },
      { id: 'hydrocarbures', count: 1 },
      { id: 'mousse', count: 1 },
    ])
  })
})

describe('symptomStats', () => {
  it('sépare les symptômes réels de « aucun »', () => {
    expect(symptomStats(SAMPLE_SESSIONS)).toEqual({
      reported: [
        { id: 'otite', count: 2 },
        { id: 'irritation-peau', count: 1 },
      ],
      none: 2,
    })
  })
})

describe('exposureStats', () => {
  it('cumule et moyenne le temps dans l’eau', () => {
    expect(exposureStats(SAMPLE_SESSIONS)).toEqual({
      totalMinutes: 315,
      averageMinutes: 79,
    })
  })

  it('vaut zéro sans session', () => {
    expect(exposureStats([])).toEqual({ totalMinutes: 0, averageMinutes: 0 })
  })
})

describe('symptomRate', () => {
  it('donne la part des sessions avec au moins un symptôme réel', () => {
    expect(symptomRate(SAMPLE_SESSIONS)).toBe(50)
  })

  it('vaut zéro sans session', () => {
    expect(symptomRate([])).toBe(0)
  })
})

describe('computeDashboardStats', () => {
  it('assemble toutes les statistiques', () => {
    const stats = computeDashboardStats(SAMPLE_SESSIONS)
    expect(stats.sessionCount).toBe(4)
    expect(stats.bySpot).toHaveLength(3)
    expect(stats.pollution[0]).toEqual({ id: 'dechets', count: 3 })
    expect(stats.symptoms.none).toBe(2)
    expect(stats.exposure.totalMinutes).toBe(315)
    expect(stats.symptomRate).toBe(50)
  })
})

describe('splitMinutes', () => {
  it('découpe en heures et minutes', () => {
    expect(splitMinutes(315)).toEqual({ hours: 5, minutes: 15 })
    expect(splitMinutes(45)).toEqual({ hours: 0, minutes: 45 })
  })
})

describe('barPercent', () => {
  it('rapporte un compte au maximum', () => {
    expect(barPercent(1, 3)).toBe(33)
    expect(barPercent(3, 3)).toBe(100)
  })

  it('vaut zéro si le maximum est nul', () => {
    expect(barPercent(0, 0)).toBe(0)
  })
})
