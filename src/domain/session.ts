/**
 * Calcule la durée d'une session de surf en minutes à partir des heures
 * d'entrée et de sortie de l'eau, au format "hh:mm".
 * Une sortie antérieure à l'entrée est considérée comme passant minuit.
 */
export function sessionDurationMinutes(start: string, end: string): number {
  const startMin = parseTime(start)
  const endMin = parseTime(end)
  const diff = endMin - startMin
  return diff >= 0 ? diff : diff + 24 * 60
}

/** Formate une durée en minutes au format "hh:mm" utilisé par Surfrider. */
export function formatDuration(minutes: number): string {
  if (!Number.isInteger(minutes) || minutes < 0) {
    throw new RangeError(`Durée invalide : ${minutes}`)
  }
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/

/** Indique si une heure est au format "hh:mm" (de 00:00 à 23:59). */
export function isValidTime(value: string): boolean {
  return TIME_PATTERN.test(value)
}

function parseTime(value: string): number {
  const match = TIME_PATTERN.exec(value)
  if (!match) {
    throw new RangeError(`Heure invalide : "${value}" (format attendu hh:mm)`)
  }
  return Number(match[1]) * 60 + Number(match[2])
}
