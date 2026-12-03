import { describe, expect, it } from 'vitest'
import { CSV_COLUMNS, escapeCsvField, sessionsToCsv } from './exportCsv'
import type { SurfSession } from './surfSession'

function session(overrides: Partial<SurfSession> = {}): SurfSession {
  return {
    id: 'secret-id-123',
    city: 'Biarritz',
    spot: 'Grande Plage',
    date: '2026-12-03',
    startTime: '23:30',
    endTime: '00:15',
    durationMinutes: 45,
    products: [],
    attendance: { swimmers: 0, waterSports: 0, fishingBoats: 0, leisureBoats: 0, sailingBoats: 0 },
    pollution: [],
    symptoms: [],
    ...overrides,
  }
}

const HEADER =
  'numero,date,ville,spot,heure_entree,heure_sortie,duree_minutes,produits,autre_produit,' +
  'frequentation_swimmers,frequentation_waterSports,frequentation_fishingBoats,' +
  'frequentation_leisureBoats,frequentation_sailingBoats,pollution,symptomes'

describe('escapeCsvField', () => {
  it('laisse un champ simple intact', () => {
    expect(escapeCsvField('Biarritz')).toBe('Biarritz')
    expect(escapeCsvField('')).toBe('')
  })

  it('entoure de guillemets un champ contenant une virgule', () => {
    expect(escapeCsvField('Plage, nord')).toBe('"Plage, nord"')
  })

  it('double les guillemets et entoure le champ', () => {
    expect(escapeCsvField('Le "spot"')).toBe('"Le ""spot"""')
  })

  it('entoure un champ contenant un retour à la ligne ou un retour chariot', () => {
    expect(escapeCsvField('ligne1\nligne2')).toBe('"ligne1\nligne2"')
    expect(escapeCsvField('ligne1\r\nligne2')).toBe('"ligne1\r\nligne2"')
    expect(escapeCsvField('a\rb')).toBe('"a\rb"')
  })

  it('neutralise les formules tableur', () => {
    expect(escapeCsvField('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)")
    expect(escapeCsvField('+33')).toBe("'+33")
    expect(escapeCsvField('-1')).toBe("'-1")
    expect(escapeCsvField('@cmd')).toBe("'@cmd")
  })

  it('neutralise une formule puis l’échappe si besoin', () => {
    expect(escapeCsvField('=HYPERLINK("x","y")')).toBe(`"'=HYPERLINK(""x"",""y"")"`)
  })

  it('ne touche pas un signe au milieu du texte', () => {
    expect(escapeCsvField('a=b')).toBe('a=b')
  })
})

describe('sessionsToCsv', () => {
  it('ne contient que l’en-tête sans session', () => {
    expect(sessionsToCsv([])).toBe(`${HEADER}\r\n`)
  })

  it('expose les colonnes dans l’ordre attendu', () => {
    expect(CSV_COLUMNS.join(',')).toBe(HEADER)
  })

  it('écrit une ligne par session, numérotée, sans l’identifiant', () => {
    const csv = sessionsToCsv([
      session({
        products: ['creme-solaire', 'autre'],
        otherProduct: 'wax',
        attendance: { swimmers: 3, waterSports: 12, fishingBoats: 1, leisureBoats: 0, sailingBoats: 2 },
        pollution: ['dechets', 'mousse'],
        symptoms: ['aucun'],
      }),
      session({ city: 'Anglet', spot: 'Les Cavaliers', startTime: '08:00', endTime: '09:30', durationMinutes: 90 }),
    ])
    const lines = csv.split('\r\n')
    expect(lines).toEqual([
      HEADER,
      '1,2026-12-03,Biarritz,Grande Plage,23:30,00:15,45,creme-solaire|autre,wax,3,12,1,0,2,dechets|mousse,aucun',
      '2,2026-12-03,Anglet,Les Cavaliers,08:00,09:30,90,,,0,0,0,0,0,,',
      '',
    ])
    expect(csv).not.toContain('secret-id-123')
  })

  it('échappe les textes libres (virgules, guillemets, retours à la ligne, formules)', () => {
    const csv = sessionsToCsv([
      session({
        city: 'Saint-Jean-de-Luz, Sud',
        spot: 'Le "Point"',
        products: ['autre'],
        otherProduct: '=1+1\nencore',
      }),
    ])
    const row = csv.split('\r\n')[1]
    expect(row).toBe(
      `1,2026-12-03,"Saint-Jean-de-Luz, Sud","Le ""Point""",23:30,00:15,45,autre,"'=1+1\nencore",0,0,0,0,0,,`,
    )
  })

  it('termine chaque ligne par CRLF', () => {
    const csv = sessionsToCsv([session()])
    expect(csv.endsWith('\r\n')).toBe(true)
    expect(csv.split('\r\n')).toHaveLength(3)
  })
})
