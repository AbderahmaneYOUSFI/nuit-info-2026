import { sessionsToCsv } from '../../domain/exportCsv'
import type { SurfSession } from '../../domain/surfSession'

/** Marque d'ordre des octets UTF-8 : Excel lit alors correctement les accents. */
export const UTF8_BOM = String.fromCodePoint(0xfeff)

export const CSV_MIME_TYPE = 'text/csv;charset=utf-8'

/** Ce dont le téléchargement a besoin, injectable pour les tests. */
export interface DownloadDeps {
  readonly now: Date
  readonly createUrl: (blob: Blob) => string
  readonly revokeUrl: (url: string) => void
  /** Déclenche le téléchargement de `url` sous le nom `fileName`. */
  readonly click: (url: string, fileName: string) => void
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

/** Nom du fichier : `surf-tracker-sessions-AAAA-MM-JJ.csv` (date locale). */
export function csvFileName(now: Date): string {
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
  return `surf-tracker-sessions-${date}.csv`
}

/** Contenu du fichier : BOM UTF-8 puis le CSV anonymisé. */
export function csvContent(sessions: readonly SurfSession[]): string {
  return UTF8_BOM + sessionsToCsv(sessions)
}

/** Crée le fichier CSV et le télécharge. Renvoie le nom du fichier. */
export function downloadCsv(sessions: readonly SurfSession[], deps: DownloadDeps): string {
  const fileName = csvFileName(deps.now)
  const blob = new Blob([csvContent(sessions)], { type: CSV_MIME_TYPE })
  const url = deps.createUrl(blob)
  try {
    deps.click(url, fileName)
  } finally {
    deps.revokeUrl(url)
  }
  return fileName
}

/** Clic sur un lien `<a download>` créé à la volée, puis retiré. */
export function clickDownloadLink(url: string, fileName: string): void {
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.hidden = true
  document.body.append(link)
  link.click()
  link.remove()
}

/** Dépendances réelles du navigateur. */
export function browserDownloadDeps(): DownloadDeps {
  return {
    now: new Date(),
    createUrl: (blob) => URL.createObjectURL(blob),
    // Libération différée : certains navigateurs annulent un téléchargement révoqué trop tôt.
    revokeUrl: (url) => {
      setTimeout(() => URL.revokeObjectURL(url), 0)
    },
    click: clickDownloadLink,
  }
}
