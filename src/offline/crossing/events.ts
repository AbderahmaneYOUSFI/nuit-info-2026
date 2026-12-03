/**
 * Scénario de la traversée sous la Manche (défi Eurotunnel).
 * Logique pure : aucun accès au DOM ni à React. Le hook `useCrossing`
 * se contente d'appliquer les effets calculés ici.
 */

/** Durée réelle d'une traversée, en minutes. */
export const CROSSING_DURATION_MIN = 35

/** Facteur d'accélération de la démo : 35 minutes jouées en 70 secondes. */
export const DEMO_SPEEDUP = 30

export type CrossingLanguage = 'fr' | 'en'

export type Direction = 'fr-to-uk' | 'uk-to-fr'

export type Terminal = 'coquelles' | 'folkestone'

export type CrossingEvent =
  | { type: 'departure'; from: Terminal }
  | { type: 'tunnelEnter' }
  | { type: 'remous' }
  | { type: 'ukBorder' }
  | { type: 'franceReturn' }
  | { type: 'familyBreak' }
  | { type: 'tunnelExit' }
  | { type: 'arrival'; to: Terminal }

export type CrossingEventType = CrossingEvent['type']

export interface CrossingStep {
  /** Minute de la traversée à laquelle l'événement se produit. */
  at: number
  event: CrossingEvent
}

/** Ce que l'interface doit faire quand un événement se produit. */
export interface CrossingEffect {
  theme?: 'dark' | 'light'
  lang?: CrossingLanguage
  shake?: boolean
  openQuiz?: boolean
}

/**
 * Renvoie la liste ordonnée des étapes de la traversée.
 * Dans le sens France → Royaume-Uni, le contrôle britannique bascule en anglais ;
 * dans le sens inverse, le retour côté français rebascule en français.
 */
export function crossingScenario(direction: Direction): CrossingStep[] {
  const forward = direction === 'fr-to-uk'
  return [
    { at: 0, event: { type: 'departure', from: forward ? 'coquelles' : 'folkestone' } },
    { at: 3, event: { type: 'tunnelEnter' } },
    { at: 9, event: { type: 'remous' } },
    { at: 14, event: { type: 'familyBreak' } },
    { at: 21, event: { type: 'remous' } },
    { at: 27, event: forward ? { type: 'ukBorder' } : { type: 'franceReturn' } },
    { at: 32, event: { type: 'tunnelExit' } },
    { at: CROSSING_DURATION_MIN, event: { type: 'arrival', to: forward ? 'folkestone' : 'coquelles' } },
  ]
}

/** Langue de l'interface au départ d'un terminal. */
export function departureLanguage(from: Terminal): CrossingLanguage {
  return from === 'coquelles' ? 'fr' : 'en'
}

/** Traduit un événement en effets à appliquer sur l'interface. */
export function eventEffect(event: CrossingEvent): CrossingEffect {
  switch (event.type) {
    case 'departure':
      return { lang: departureLanguage(event.from), theme: 'light' }
    case 'tunnelEnter':
      return { theme: 'dark' }
    case 'remous':
      return { shake: true }
    case 'ukBorder':
      return { lang: 'en' }
    case 'franceReturn':
      return { lang: 'fr' }
    case 'familyBreak':
      return { openQuiz: true }
    case 'tunnelExit':
      return { theme: 'light' }
    case 'arrival':
      return {}
  }
}

/** Convertit un temps écoulé (ms) en minutes de traversée, selon l'accélération. */
export function elapsedToMinutes(elapsedMs: number, speedup = DEMO_SPEEDUP): number {
  if (speedup <= 0) throw new RangeError(`Accélération invalide : ${speedup}`)
  return (Math.max(0, elapsedMs) * speedup) / 60_000
}

/** Délai réel (ms) avant une minute donnée de la traversée, selon l'accélération. */
export function minutesToElapsedMs(minute: number, speedup = DEMO_SPEEDUP): number {
  if (speedup <= 0) throw new RangeError(`Accélération invalide : ${speedup}`)
  return (minute * 60_000) / speedup
}

/** Nombre d'étapes déjà atteintes à une minute donnée (index de la prochaine étape). */
export function reachedStepCount(scenario: readonly CrossingStep[], minute: number): number {
  return scenario.filter((step) => step.at <= minute).length
}

/** Avancement de la traversée, entre 0 et 1. */
export function crossingProgress(minute: number): number {
  return Math.min(1, Math.max(0, minute / CROSSING_DURATION_MIN))
}
