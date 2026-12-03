import type { SurfSession } from './surfSession'

/**
 * Badges de motivation calculés à partir de l'historique des sessions.
 * Le domaine n'expose que des identifiants, des emojis et des seuils :
 * les libellés traduits vivent dans `src/i18n/`.
 */

interface BadgeDefinition<Id extends string> {
  readonly id: Id
  readonly emoji: string
  /** Valeur à atteindre pour gagner le badge. */
  readonly target: number
}

/** Badges dans l'ordre d'affichage. */
export const BADGES = [
  { id: 'first-session', emoji: '🏄', target: 1 },
  { id: 'ten-hours', emoji: '⏱️', target: 600 },
  { id: 'sentinel', emoji: '🔎', target: 5 },
  { id: 'early-bird', emoji: '🌅', target: 1 },
  { id: 'winter-surfer', emoji: '❄️', target: 1 },
  { id: 'explorer', emoji: '🧭', target: 3 },
  { id: 'regular', emoji: '🌊', target: 10 },
] as const satisfies readonly BadgeDefinition<string>[]

export type BadgeId = (typeof BADGES)[number]['id']

export interface BadgeProgress {
  readonly current: number
  readonly target: number
}

/** Heure (exclue) avant laquelle une entrée dans l'eau compte pour `early-bird`. */
const EARLY_BIRD_LIMIT = '07:00'
/** Mois d'hiver (numérotés de 1 à 12) pour `winter-surfer`. */
const WINTER_MONTHS: readonly number[] = [12, 1, 2]

type Counter = (sessions: readonly SurfSession[]) => number

const COUNTERS: Record<BadgeId, Counter> = {
  'first-session': (sessions) => sessions.length,
  'ten-hours': (sessions) => sum(sessions, (s) => s.durationMinutes),
  sentinel: (sessions) => sum(sessions, (s) => s.pollution.length),
  // Les heures `hh:mm` valides se comparent correctement dans l'ordre lexicographique.
  'early-bird': (sessions) => sessions.filter((s) => s.startTime < EARLY_BIRD_LIMIT).length,
  'winter-surfer': (sessions) => sessions.filter((s) => WINTER_MONTHS.includes(monthOf(s.date))).length,
  explorer: (sessions) => new Set(sessions.map(spotKey)).size,
  regular: (sessions) => sessions.length,
}

/** Avancement de chaque badge, plafonné à son seuil (pour afficher une jauge). */
export function badgeProgress(sessions: readonly SurfSession[]): Record<BadgeId, BadgeProgress> {
  const entries = BADGES.map(({ id, target }) => {
    const current = Math.min(COUNTERS[id](sessions), target)
    return [id, { current, target }] as const
  })
  return Object.fromEntries(entries) as Record<BadgeId, BadgeProgress>
}

/** Badges gagnés, dans l'ordre de `BADGES`. */
export function earnedBadges(sessions: readonly SurfSession[]): BadgeId[] {
  const progress = badgeProgress(sessions)
  return BADGES.filter(({ id }) => progress[id].current >= progress[id].target).map(({ id }) => id)
}

/** Badges gagnés grâce à l'ajout de sessions (pour l'animation d'arrivée). */
export function newlyEarnedBadges(
  before: readonly SurfSession[],
  after: readonly SurfSession[],
): BadgeId[] {
  const already = new Set(earnedBadges(before))
  return earnedBadges(after).filter((id) => !already.has(id))
}

function sum(sessions: readonly SurfSession[], value: (session: SurfSession) => number): number {
  return sessions.reduce((total, session) => total + value(session), 0)
}

/** Mois d'une date ISO `YYYY-MM-DD`. */
function monthOf(date: string): number {
  return Number(date.slice(5, 7))
}

/** Un spot est identifié par sa ville et son nom, sans tenir compte de la casse ni des espaces. */
function spotKey({ city, spot }: SurfSession): string {
  return `${normalize(city)}\u0000${normalize(spot)}`
}

function normalize(text: string): string {
  return text.trim().toLocaleLowerCase('fr')
}
