import data from './spots.json'

/**
 * Fiche d'un spot avant la session : houle, vent, marées, température de l'eau.
 * Les conditions de `spots.json` sont des DONNÉES D'EXEMPLE (aucune prévision réelle,
 * aucun appel réseau) ; ce module vérifie leur forme au chargement et fait les calculs.
 * Les directions sont en degrés, « d'où vient » la houle ou le vent (0 = nord).
 */

export type TideType = 'high' | 'low'

export interface Tide {
  time: string
  type: TideType
  coefficient: number
}

export interface Spot {
  id: string
  name: string
  city: string
  region: string
  /** Direction vers laquelle la plage regarde la mer. */
  beachFacingDeg: number
  swell: { heightM: number; periodS: number; directionDeg: number }
  wind: { speedKmh: number; directionDeg: number }
  tides: Tide[]
  waterTempC: number
}

export const CARDINALS = [
  'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
  'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW',
] as const

export type Cardinal = (typeof CARDINALS)[number]

export type WindKind = 'offshore' | 'onshore' | 'sideshore'

export type ConditionsRating = 'flat' | 'petit' | 'bon' | 'gros'

const MINUTES_PER_DAY = 24 * 60
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/

/** Ramène un angle dans [0, 360). */
export function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360
}

/** Point cardinal (16 directions, codes anglais : N, NNE… W, NNW). */
export function toCardinal(deg: number): Cardinal {
  const step = 360 / CARDINALS.length
  return CARDINALS[Math.round(normalizeDeg(deg) / step) % CARDINALS.length]
}

/** Écart angulaire le plus court entre deux directions, dans [0, 180]. */
export function angleBetween(a: number, b: number): number {
  const diff = normalizeDeg(a - b)
  return diff > 180 ? 360 - diff : diff
}

/**
 * Offshore : le vent vient de la terre (à l'opposé de la direction de la plage).
 * Onshore : il vient du large. Entre les deux : side-shore.
 */
export function windKind(windFromDeg: number, beachFacingDeg: number): WindKind {
  const diff = angleBetween(windFromDeg, beachFacingDeg)
  if (diff >= 135) return 'offshore'
  if (diff <= 45) return 'onshore'
  return 'sideshore'
}

/** Convertit « hh:mm » en minutes depuis minuit. */
export function toMinutes(time: string): number {
  const match = TIME_PATTERN.exec(time)
  if (!match) throw new RangeError(`Heure invalide : ${time}`)
  return Number(match[1]) * 60 + Number(match[2])
}

/** Heure locale d'une date au format « hh:mm ». */
export function toHhMm(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export interface NextTide {
  tide: Tide
  /** Vrai si la prochaine marée est celle du lendemain (même horaire, approximation). */
  tomorrow: boolean
}

/** Prochaine marée à partir de `now` (« hh:mm ») ; après la dernière, celle du lendemain. */
export function nextTide(tides: readonly Tide[], now: string): NextTide | null {
  if (tides.length === 0) return null
  const sorted = [...tides].sort((a, b) => toMinutes(a.time) - toMinutes(b.time))
  const current = toMinutes(now) % MINUTES_PER_DAY
  const today = sorted.find((tide) => toMinutes(tide.time) >= current)
  return today ? { tide: today, tomorrow: false } : { tide: sorted[0], tomorrow: true }
}

/** Note simple des conditions, depuis la hauteur de houle et le vent. */
export function rateConditions(heightM: number, windSpeedKmh: number, kind: WindKind): ConditionsRating {
  if (heightM < 0.5) return 'flat'
  if (heightM >= 2.5) return 'gros'
  if (heightM < 1) return 'petit'
  const blownOut = kind === 'onshore' && windSpeedKmh >= 25
  return blownOut ? 'petit' : 'bon'
}

/** Raccourci : note d'un spot. */
export function rateSpot(spot: Spot): ConditionsRating {
  return rateConditions(
    spot.swell.heightM,
    spot.wind.speedKmh,
    windKind(spot.wind.directionDeg, spot.beachFacingDeg),
  )
}

// --- Validation des données JSON ---

type RawSpot = (typeof data)[number]
type RawTide = RawSpot['tides'][number]

function assertRange(value: number, min: number, max: number, label: string): void {
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new RangeError(`${label} hors limites : ${value}`)
  }
}

function isTideType(value: string): value is TideType {
  return value === 'high' || value === 'low'
}

function parseTide(raw: RawTide, spotId: string): Tide {
  if (!isTideType(raw.type)) throw new TypeError(`Type de marée inconnu : ${raw.type} (${spotId})`)
  toMinutes(raw.time)
  assertRange(raw.coefficient, 20, 120, `Coefficient (${spotId})`)
  return { ...raw, type: raw.type }
}

function assertText(value: string, label: string): void {
  if (value.trim() === '') throw new TypeError(`${label} vide`)
}

/** Vérifie un spot brut du JSON ; une donnée invalide fait échouer le chargement. */
export function parseSpot(raw: RawSpot): Spot {
  assertText(raw.id, 'Identifiant')
  assertText(raw.name, `Nom (${raw.id})`)
  assertRange(raw.beachFacingDeg, 0, 360, `Orientation (${raw.id})`)
  assertRange(raw.swell.heightM, 0, 20, `Houle (${raw.id})`)
  assertRange(raw.swell.periodS, 1, 30, `Période (${raw.id})`)
  assertRange(raw.swell.directionDeg, 0, 360, `Direction de houle (${raw.id})`)
  assertRange(raw.wind.speedKmh, 0, 200, `Vent (${raw.id})`)
  assertRange(raw.wind.directionDeg, 0, 360, `Direction du vent (${raw.id})`)
  assertRange(raw.waterTempC, -2, 35, `Température (${raw.id})`)
  if (raw.tides.length === 0) throw new RangeError(`Aucune marée (${raw.id})`)
  return { ...raw, tides: raw.tides.map((tide) => parseTide(tide, raw.id)) }
}

export const SPOTS: readonly Spot[] = data.map(parseSpot)
