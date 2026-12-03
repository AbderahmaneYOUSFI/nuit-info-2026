import { ATTENDANCE_KEYS, type SurfSession } from './surfSession'

/**
 * Export CSV anonymisé des sessions pour Surfrider (RFC 4180).
 * L'identifiant interne n'est jamais exporté : il est remplacé par un numéro de ligne.
 */

const LIST_SEPARATOR = '|'
const FIELD_SEPARATOR = ','
const LINE_END = '\r\n'

/** Colonnes du fichier, dans l'ordre. */
export const CSV_COLUMNS = [
  'numero',
  'date',
  'ville',
  'spot',
  'heure_entree',
  'heure_sortie',
  'duree_minutes',
  'produits',
  'autre_produit',
  ...ATTENDANCE_KEYS.map(({ id }) => `frequentation_${id}` as const),
  'pollution',
  'symptomes',
] as const

/** Caractères qui déclenchent une formule dans un tableur s'ils ouvrent la cellule. */
const FORMULA_START = /^[=+\-@]/
const NEEDS_QUOTES = /[",\r\n]/

/**
 * Échappe un champ CSV : neutralise les formules tableur (préfixe `'`),
 * puis entoure de guillemets les champs contenant `,`, `"`, `\r` ou `\n`
 * en doublant les guillemets.
 */
export function escapeCsvField(value: string): string {
  const safe = FORMULA_START.test(value) ? `'${value}` : value
  return NEEDS_QUOTES.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe
}

/** Convertit des sessions en CSV : une ligne d'en-tête puis une ligne par session. */
export function sessionsToCsv(sessions: readonly SurfSession[]): string {
  const rows = [CSV_COLUMNS, ...sessions.map((session, index) => sessionRow(session, index + 1))]
  return rows.map((row) => row.map(escapeCsvField).join(FIELD_SEPARATOR) + LINE_END).join('')
}

function sessionRow(session: SurfSession, rowNumber: number): string[] {
  return [
    String(rowNumber),
    session.date,
    session.city,
    session.spot,
    session.startTime,
    session.endTime,
    String(session.durationMinutes),
    session.products.join(LIST_SEPARATOR),
    session.otherProduct ?? '',
    ...ATTENDANCE_KEYS.map(({ id }) => String(session.attendance[id])),
    session.pollution.join(LIST_SEPARATOR),
    session.symptoms.join(LIST_SEPARATOR),
  ]
}
