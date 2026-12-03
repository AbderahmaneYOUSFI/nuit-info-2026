import { describe, expect, it } from 'vitest'
import { summarizeSessions } from './sessionStats'
import type { SurfSession } from './surfSession'

function session(spot: string, durationMinutes: number): SurfSession {
  return {
    id: `${spot}-${durationMinutes}`,
    city: 'Biarritz',
    spot,
    date: '2026-12-03',
    startTime: '09:00',
    endTime: '10:00',
    durationMinutes,
    products: [],
    attendance: { swimmers: 0, waterSports: 0, fishingBoats: 0, leisureBoats: 0, sailingBoats: 0 },
    pollution: [],
    symptoms: [],
  }
}

describe('summarizeSessions', () => {
  it('renvoie un résumé vide sans session', () => {
    expect(summarizeSessions([])).toEqual({ count: 0, totalMinutes: 0, topSpot: null })
  })

  it('compte les sessions et additionne le temps passé dans l’eau', () => {
    const summary = summarizeSessions([session('Grande Plage', 60), session('Les Cavaliers', 45)])
    expect(summary.count).toBe(2)
    expect(summary.totalMinutes).toBe(105)
  })

  it('désigne le spot le plus fréquenté', () => {
    const summary = summarizeSessions([
      session('Grande Plage', 30),
      session('Les Cavaliers', 30),
      session('Les Cavaliers', 30),
    ])
    expect(summary.topSpot).toBe('Les Cavaliers')
  })

  it('départage une égalité en faveur du spot rencontré en premier', () => {
    const summary = summarizeSessions([
      session('Grande Plage', 30),
      session('Les Cavaliers', 30),
      session('Les Cavaliers', 30),
      session('Grande Plage', 30),
    ])
    expect(summary.topSpot).toBe('Grande Plage')
  })
})
