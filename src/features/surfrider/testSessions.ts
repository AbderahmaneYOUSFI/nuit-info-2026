import type { SurfSession } from '../../domain/surfSession'

/** Fabrique une session de test complète ; on ne précise que ce qui compte pour le test. */
export function makeSession(overrides: Partial<SurfSession> = {}): SurfSession {
  return {
    id: 'session-1',
    city: 'Biarritz',
    spot: 'La Côte des Basques',
    date: '2026-12-03',
    startTime: '09:00',
    endTime: '10:30',
    durationMinutes: 90,
    products: [],
    attendance: {
      swimmers: 0,
      waterSports: 0,
      fishingBoats: 0,
      leisureBoats: 0,
      sailingBoats: 0,
    },
    pollution: [],
    symptoms: ['aucun'],
    ...overrides,
  }
}

/** Quatre sessions variées, partagées par les tests du tableau de bord. */
export const SAMPLE_SESSIONS: readonly SurfSession[] = [
  makeSession({
    id: 'a',
    pollution: ['dechets', 'mousse'],
    symptoms: ['otite'],
    durationMinutes: 90,
  }),
  makeSession({
    id: 'b',
    city: 'Anglet',
    spot: 'Les Cavaliers',
    pollution: ['dechets'],
    symptoms: ['aucun'],
    durationMinutes: 60,
  }),
  makeSession({
    id: 'c',
    pollution: ['hydrocarbures', 'dechets'],
    symptoms: ['otite', 'irritation-peau'],
    durationMinutes: 120,
  }),
  makeSession({
    id: 'd',
    city: 'Hossegor',
    spot: 'La Gravière',
    symptoms: ['aucun'],
    durationMinutes: 45,
  }),
]
