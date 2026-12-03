import { isValidTime, sessionDurationMinutes } from './session'

/**
 * Modèle d'une session de surf remontée à Surfrider.
 * Le domaine ne contient que des identifiants stables et des emojis :
 * les libellés traduits vivent dans `src/i18n/`.
 */

interface ReferenceEntry<Id extends string> {
  readonly id: Id
  readonly emoji: string
}

/** Produits utilisés dans la journée, dans l'ordre de la fiche Surfrider. */
export const PRODUCTS = [
  { id: 'creme-solaire', emoji: '🧴' },
  { id: 'creme-hydratante', emoji: '💧' },
  { id: 'maquillage', emoji: '💄' },
  { id: 'parfum-deodorant', emoji: '🌸' },
  { id: 'cigarette', emoji: '🚬' },
  { id: 'essence', emoji: '⛽' },
  { id: 'engrais-pesticides', emoji: '🌾' },
  { id: 'peintures', emoji: '🎨' },
  { id: 'autre', emoji: '➕' },
] as const satisfies readonly ReferenceEntry<string>[]

/** Signes de pollution visible observés sur le spot. */
export const POLLUTION_SIGNS = [
  { id: 'dechets', emoji: '🗑️' },
  { id: 'mousse', emoji: '🫧' },
  { id: 'couleur-anormale', emoji: '🟤' },
  { id: 'odeur', emoji: '👃' },
  { id: 'hydrocarbures', emoji: '🛢️' },
] as const satisfies readonly ReferenceEntry<string>[]

/** Symptômes après la session. `aucun` est exclusif. */
export const SYMPTOMS = [
  { id: 'otite', emoji: '👂' },
  { id: 'gastro-enterite', emoji: '🤢' },
  { id: 'irritation-peau', emoji: '🔴' },
  { id: 'aucun', emoji: '✅' },
] as const satisfies readonly ReferenceEntry<string>[]

/** Catégories de fréquentation du spot (compteurs entiers ≥ 0). */
export const ATTENDANCE_KEYS = [
  { id: 'swimmers', emoji: '🏊' },
  { id: 'waterSports', emoji: '🏄' },
  { id: 'fishingBoats', emoji: '🎣' },
  { id: 'leisureBoats', emoji: '🚤' },
  { id: 'sailingBoats', emoji: '⛵' },
] as const satisfies readonly ReferenceEntry<string>[]

export type Product = (typeof PRODUCTS)[number]['id']
export type PollutionSign = (typeof POLLUTION_SIGNS)[number]['id']
export type Symptom = (typeof SYMPTOMS)[number]['id']
export type AttendanceKey = (typeof ATTENDANCE_KEYS)[number]['id']

/** Fréquentation du spot : nombre de personnes ou de bateaux par catégorie. */
export type Attendance = Readonly<Record<AttendanceKey, number>>

/** Durée maximale acceptée pour une session : 12 h. */
export const MAX_SESSION_MINUTES = 12 * 60

export interface SurfSession {
  readonly id: string
  readonly city: string
  readonly spot: string
  /** Date ISO `YYYY-MM-DD`. */
  readonly date: string
  /** Heure d'entrée dans l'eau `hh:mm`. */
  readonly startTime: string
  /** Heure de sortie de l'eau `hh:mm` (peut être le lendemain). */
  readonly endTime: string
  readonly durationMinutes: number
  readonly products: readonly Product[]
  /** Texte libre, présent seulement si `autre` est dans `products`. */
  readonly otherProduct?: string
  readonly attendance: Attendance
  readonly pollution: readonly PollutionSign[]
  readonly symptoms: readonly Symptom[]
}

/** Brouillon saisi dans le formulaire : champs possiblement vides ou invalides. */
export interface SessionDraft {
  city: string
  spot: string
  date: string
  startTime: string
  endTime: string
  products: readonly string[]
  otherProduct?: string
  /** `null` = compteur laissé vide. */
  attendance: Record<AttendanceKey, number | null>
  pollution: readonly string[]
  symptoms: readonly string[]
}

export type SessionErrorCode =
  | 'required'
  | 'invalid-date'
  | 'invalid-time'
  | 'zero-duration'
  | 'too-long'
  | 'negative'
  | 'not-integer'
  | 'duplicate'
  | 'unknown-value'
  | 'none-combined'

export type SessionField =
  | 'city'
  | 'spot'
  | 'date'
  | 'startTime'
  | 'endTime'
  | 'durationMinutes'
  | 'products'
  | 'otherProduct'
  | 'pollution'
  | 'symptoms'
  | `attendance.${AttendanceKey}`

export type SessionErrors = Partial<Record<SessionField, SessionErrorCode>>

export type SessionValidation =
  | { readonly ok: true; readonly value: SurfSession }
  | { readonly ok: false; readonly errors: SessionErrors }

/** Brouillon vierge pour la date donnée (la date du jour est fournie par l'appelant). */
export function createEmptyDraft(date: string): SessionDraft {
  return {
    city: '',
    spot: '',
    date,
    startTime: '',
    endTime: '',
    products: [],
    otherProduct: '',
    attendance: {
      swimmers: 0,
      waterSports: 0,
      fishingBoats: 0,
      leisureBoats: 0,
      sailingBoats: 0,
    },
    pollution: [],
    symptoms: [],
  }
}

/**
 * Valide un brouillon de session et renvoie soit la session complète,
 * soit un code d'erreur par champ (à traduire par l'interface).
 * L'identifiant est fourni par l'appelant.
 */
export function validateSessionDraft(draft: SessionDraft, id: string): SessionValidation {
  const errors: SessionErrors = {}

  const city = draft.city.trim()
  if (city === '') errors.city = 'required'
  const spot = draft.spot.trim()
  if (spot === '') errors.spot = 'required'

  const dateError = checkDate(draft.date)
  if (dateError) errors.date = dateError

  const startError = checkTime(draft.startTime)
  if (startError) errors.startTime = startError
  const endError = checkTime(draft.endTime)
  if (endError) errors.endTime = endError

  let durationMinutes = 0
  if (!startError && !endError) {
    durationMinutes = sessionDurationMinutes(draft.startTime, draft.endTime)
    if (durationMinutes === 0) errors.durationMinutes = 'zero-duration'
    else if (durationMinutes > MAX_SESSION_MINUTES) errors.durationMinutes = 'too-long'
  }

  const attendance = checkAttendance(draft.attendance, errors)

  const products = checkList(draft.products, PRODUCTS)
  if (!products.ok) errors.products = products.error
  const pollution = checkList(draft.pollution, POLLUTION_SIGNS)
  if (!pollution.ok) errors.pollution = pollution.error
  const symptoms = checkList(draft.symptoms, SYMPTOMS)
  if (!symptoms.ok) errors.symptoms = symptoms.error
  else if (symptoms.value.includes('aucun') && symptoms.value.length > 1) {
    errors.symptoms = 'none-combined'
  }

  const otherProduct = (draft.otherProduct ?? '').trim()
  const hasOther = products.ok && products.value.includes('autre')
  if (hasOther && otherProduct === '') errors.otherProduct = 'required'

  if (!attendance || !products.ok || !pollution.ok || !symptoms.ok || hasErrors(errors)) {
    return { ok: false, errors }
  }

  return {
    ok: true,
    value: {
      id,
      city,
      spot,
      date: draft.date,
      startTime: draft.startTime,
      endTime: draft.endTime,
      durationMinutes,
      products: products.value,
      ...(hasOther ? { otherProduct } : {}),
      attendance,
      pollution: pollution.value,
      symptoms: symptoms.value,
    },
  }
}

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

function checkDate(value: string): SessionErrorCode | undefined {
  if (value.trim() === '') return 'required'
  const match = DATE_PATTERN.exec(value)
  if (!match) return 'invalid-date'
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])]
  const date = new Date(Date.UTC(year, month - 1, day))
  const exists =
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  return exists ? undefined : 'invalid-date'
}

function checkTime(value: string): SessionErrorCode | undefined {
  if (value.trim() === '') return 'required'
  return isValidTime(value) ? undefined : 'invalid-time'
}

function checkCount(value: number | null): SessionErrorCode | undefined {
  if (value === null) return 'required'
  if (!Number.isInteger(value)) return 'not-integer'
  return value < 0 ? 'negative' : undefined
}

function isValidAttendance(
  draft: SessionDraft['attendance'],
): draft is Record<AttendanceKey, number> {
  return ATTENDANCE_KEYS.every(({ id }) => checkCount(draft[id]) === undefined)
}

function checkAttendance(
  draft: SessionDraft['attendance'],
  errors: SessionErrors,
): Attendance | undefined {
  for (const { id } of ATTENDANCE_KEYS) {
    const error = checkCount(draft[id])
    if (error) errors[`attendance.${id}`] = error
  }
  return isValidAttendance(draft) ? { ...draft } : undefined
}

type ListCheck<Id extends string> =
  | { ok: true; value: readonly Id[] }
  | { ok: false; error: SessionErrorCode }

function checkList<Id extends string>(
  values: readonly string[],
  reference: readonly ReferenceEntry<Id>[],
): ListCheck<Id> {
  const known: readonly string[] = reference.map((entry) => entry.id)
  const isKnown = (value: string): value is Id => known.includes(value)
  const ids = values.filter(isKnown)
  if (ids.length !== values.length) return { ok: false, error: 'unknown-value' }
  if (new Set(ids).size !== ids.length) return { ok: false, error: 'duplicate' }
  return { ok: true, value: ids }
}

function hasErrors(errors: SessionErrors): boolean {
  return Object.keys(errors).length > 0
}
