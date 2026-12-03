import type { SurfSession } from './surfSession'

export interface SessionSummary {
  readonly count: number
  readonly totalMinutes: number
  /** Spot le plus fréquenté ; en cas d'égalité, le premier rencontré. `null` sans session. */
  readonly topSpot: string | null
}

/** Résume un ensemble de sessions : nombre, temps total dans l'eau et spot favori. */
export function summarizeSessions(sessions: readonly SurfSession[]): SessionSummary {
  const visits = new Map<string, number>()
  let totalMinutes = 0
  for (const { spot, durationMinutes } of sessions) {
    totalMinutes += durationMinutes
    visits.set(spot, (visits.get(spot) ?? 0) + 1)
  }

  // La Map garde l'ordre de première apparition : une égalité favorise le premier spot.
  let topSpot: string | null = null
  let topVisits = 0
  for (const [spot, count] of visits) {
    if (count > topVisits) {
      topSpot = spot
      topVisits = count
    }
  }

  return { count: sessions.length, totalMinutes, topSpot }
}
