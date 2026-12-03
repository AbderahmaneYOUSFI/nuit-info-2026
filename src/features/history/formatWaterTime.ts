import type { TranslateFn } from '../../i18n/languageContext'

/** Temps dans l'eau lisible : « 3 h 05 » ou « 45 min » (selon la langue). */
export function formatWaterTime(minutes: number, t: TranslateFn): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return t('history.minutes', { m })
  return t('history.hours', { h, m: String(m).padStart(2, '0') })
}
