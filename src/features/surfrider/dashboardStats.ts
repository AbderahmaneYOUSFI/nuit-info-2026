import type { PollutionSign, SurfSession, Symptom } from '../../domain/surfSession'

/**
 * Statistiques du tableau de bord Surfrider, calculées à partir des sessions.
 * Logique pure : aucun accès au DOM ni à React.
 */

/** Nombre d'occurrences d'un identifiant. */
export interface Tally<Id extends string> {
  readonly id: Id
  readonly count: number
}

/** Nombre de sessions sur un spot (un spot est identifié par sa ville et son nom). */
export interface SpotTally {
  readonly city: string
  readonly spot: string
  readonly count: number
}

/** Symptôme réel (tout sauf « aucun »). */
export type ReportedSymptom = Exclude<Symptom, 'aucun'>

export interface SymptomStats {
  /** Symptômes réels, du plus déclaré au moins déclaré. */
  readonly reported: readonly Tally<ReportedSymptom>[]
  /** Nombre de sessions où le surfeur a déclaré n'avoir rien eu. */
  readonly none: number
}

export interface ExposureStats {
  readonly totalMinutes: number
  /** Moyenne arrondie à la minute (0 sans session). */
  readonly averageMinutes: number
}

export interface DashboardStats {
  readonly sessionCount: number
  readonly bySpot: readonly SpotTally[]
  readonly pollution: readonly Tally<PollutionSign>[]
  readonly symptoms: SymptomStats
  readonly exposure: ExposureStats
  /** Part des sessions avec au moins un symptôme réel, en % arrondi. */
  readonly symptomRate: number
}

/** Tri : du plus grand compte au plus petit, puis ordre alphabétique de l'identifiant. */
function byCountThenId<Id extends string>(a: Tally<Id>, b: Tally<Id>): number {
  return b.count - a.count || a.id.localeCompare(b.id, 'fr')
}

/**
 * Compte les identifiants renvoyés par `keysOf` pour chaque élément.
 * Les identifiants absents n'apparaissent pas (pas de zéro).
 */
export function tally<T, Id extends string>(
  items: readonly T[],
  keysOf: (item: T) => readonly Id[],
): Tally<Id>[] {
  const counts = new Map<Id, number>()
  for (const item of items) {
    for (const key of keysOf(item)) counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return Array.from(counts, ([id, count]) => ({ id, count })).sort(byCountThenId)
}

/** Séparateur invisible entre la ville et le spot dans la clé de comptage. */
const SPOT_KEY_SEPARATOR = '\u001F'

export function sessionsBySpot(sessions: readonly SurfSession[]): SpotTally[] {
  return tally(sessions, ({ city, spot }) => [`${city}${SPOT_KEY_SEPARATOR}${spot}`]).map(
    ({ id, count }) => {
      const cut = id.indexOf(SPOT_KEY_SEPARATOR)
      return { city: id.slice(0, cut), spot: id.slice(cut + 1), count }
    },
  )
}

export function pollutionCounts(sessions: readonly SurfSession[]): Tally<PollutionSign>[] {
  return tally(sessions, (session) => session.pollution)
}

function isReported(symptom: Symptom): symptom is ReportedSymptom {
  return symptom !== 'aucun'
}

function hasSymptom(session: SurfSession): boolean {
  return session.symptoms.some(isReported)
}

export function symptomStats(sessions: readonly SurfSession[]): SymptomStats {
  return {
    reported: tally(sessions, (session) => session.symptoms.filter(isReported)),
    none: sessions.filter((session) => session.symptoms.includes('aucun')).length,
  }
}

export function exposureStats(sessions: readonly SurfSession[]): ExposureStats {
  const totalMinutes = sessions.reduce((sum, session) => sum + session.durationMinutes, 0)
  const averageMinutes = sessions.length === 0 ? 0 : Math.round(totalMinutes / sessions.length)
  return { totalMinutes, averageMinutes }
}

/** Part des sessions avec au moins un symptôme réel, en pourcentage arrondi (0 sans session). */
export function symptomRate(sessions: readonly SurfSession[]): number {
  if (sessions.length === 0) return 0
  return Math.round((sessions.filter(hasSymptom).length / sessions.length) * 100)
}

export function computeDashboardStats(sessions: readonly SurfSession[]): DashboardStats {
  return {
    sessionCount: sessions.length,
    bySpot: sessionsBySpot(sessions),
    pollution: pollutionCounts(sessions),
    symptoms: symptomStats(sessions),
    exposure: exposureStats(sessions),
    symptomRate: symptomRate(sessions),
  }
}

/** Découpe une durée en heures et minutes restantes (pour l'affichage « 3 h 05 »). */
export function splitMinutes(totalMinutes: number): {
  hours: number
  minutes: number
} {
  return { hours: Math.floor(totalMinutes / 60), minutes: totalMinutes % 60 }
}

/** Largeur d'une barre en % par rapport au plus grand compte (0 si max nul). */
export function barPercent(count: number, max: number): number {
  return max <= 0 ? 0 : Math.round((count / max) * 100)
}
