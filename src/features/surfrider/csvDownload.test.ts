import { afterEach, describe, expect, it, vi } from 'vitest'
import { sessionsToCsv } from '../../domain/exportCsv'
import {
  browserDownloadDeps,
  clickDownloadLink,
  CSV_MIME_TYPE,
  csvContent,
  csvFileName,
  downloadCsv,
  UTF8_BOM,
  type DownloadDeps,
} from './csvDownload'
import { SAMPLE_SESSIONS } from './testSessions'

/** Fausses dépendances : `blobs` garde chaque fichier créé. */
function fakeDeps(overrides: Partial<DownloadDeps> = {}) {
  const blobs: Blob[] = []
  const deps = {
    now: new Date(2026, 11, 4, 2, 30),
    createUrl: (blob: Blob) => {
      blobs.push(blob)
      return 'blob:surf'
    },
    revokeUrl: vi.fn(),
    click: vi.fn(),
    ...overrides,
  }
  return { deps, blobs }
}

describe('csvFileName', () => {
  it('date le fichier au jour local, avec des zéros', () => {
    expect(csvFileName(new Date(2026, 0, 5))).toBe('surf-tracker-sessions-2026-01-05.csv')
  })
})

describe('csvContent', () => {
  it('commence par le BOM UTF-8 puis le CSV anonymisé', () => {
    const content = csvContent(SAMPLE_SESSIONS)
    expect(content.startsWith(UTF8_BOM)).toBe(true)
    expect(content.slice(1)).toBe(sessionsToCsv(SAMPLE_SESSIONS))
    expect(content).not.toContain('session-1')
  })
})

describe('downloadCsv', () => {
  it('crée un Blob CSV, le télécharge puis libère l’URL', async () => {
    const { deps, blobs } = fakeDeps()
    const fileName = downloadCsv(SAMPLE_SESSIONS, deps)

    expect(fileName).toBe('surf-tracker-sessions-2026-12-04.csv')
    expect(deps.click).toHaveBeenCalledWith('blob:surf', fileName)
    expect(deps.revokeUrl).toHaveBeenCalledWith('blob:surf')

    expect(blobs).toHaveLength(1)
    const [blob] = blobs
    expect(blob).toBeInstanceOf(Blob)
    expect(blob?.type).toBe(CSV_MIME_TYPE)
    const bytes = new Uint8Array((await blob?.arrayBuffer()) ?? new ArrayBuffer(0))
    expect(Array.from(bytes.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf])
    // TextDecoder retire le BOM : il reste exactement le CSV du domaine.
    expect(new TextDecoder().decode(bytes)).toBe(sessionsToCsv(SAMPLE_SESSIONS))
  })

  it('libère l’URL même si le clic échoue', () => {
    const { deps } = fakeDeps({
      click: () => {
        throw new Error('bloqué')
      },
    })
    expect(() => downloadCsv([], deps)).toThrow('bloqué')
    expect(deps.revokeUrl).toHaveBeenCalledWith('blob:surf')
  })
})

describe('clickDownloadLink', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('clique un lien de téléchargement temporaire', () => {
    const clicked: HTMLAnchorElement[] = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      clicked.push(this)
    })

    clickDownloadLink('blob:surf', 'sessions.csv')

    expect(clicked).toHaveLength(1)
    expect(clicked[0]?.getAttribute('href')).toBe('blob:surf')
    expect(clicked[0]?.download).toBe('sessions.csv')
    expect(document.querySelector('a[download]')).toBeNull()
  })
})

describe('browserDownloadDeps', () => {
  const { createObjectURL, revokeObjectURL } = URL

  afterEach(() => {
    vi.useRealTimers()
    URL.createObjectURL = createObjectURL
    URL.revokeObjectURL = revokeObjectURL
  })

  it('s’appuie sur URL.createObjectURL et libère l’URL après le clic', () => {
    vi.useFakeTimers()
    const create = vi.fn(() => 'blob:real')
    const revoke = vi.fn()
    URL.createObjectURL = create
    URL.revokeObjectURL = revoke

    const deps = browserDownloadDeps()
    expect(deps.now).toBeInstanceOf(Date)
    expect(deps.click).toBe(clickDownloadLink)
    expect(deps.createUrl(new Blob(['x']))).toBe('blob:real')

    deps.revokeUrl('blob:real')
    expect(revoke).not.toHaveBeenCalled()
    vi.runAllTimers()
    expect(revoke).toHaveBeenCalledWith('blob:real')
  })
})
