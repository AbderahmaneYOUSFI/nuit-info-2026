import { describe, expect, it } from 'vitest'
import {
  SPOTS,
  angleBetween,
  nextTide,
  normalizeDeg,
  parseSpot,
  rateConditions,
  rateSpot,
  toCardinal,
  toHhMm,
  toMinutes,
  windKind,
  type Tide,
} from './spotConditions'

describe('toCardinal', () => {
  it.each([
    [0, 'N'],
    [360, 'N'],
    [22.5, 'NNE'],
    [45, 'NE'],
    [90, 'E'],
    [180, 'S'],
    [225, 'SW'],
    [270, 'W'],
    [292, 'WNW'],
    [349, 'N'],
    [-90, 'W'],
  ] as const)('%s° donne %s', (deg, expected) => {
    expect(toCardinal(deg)).toBe(expected)
  })
})

describe('angles', () => {
  it('normalise les angles négatifs ou supérieurs à 360', () => {
    expect(normalizeDeg(-10)).toBe(350)
    expect(normalizeDeg(370)).toBe(10)
  })

  it('mesure le plus court écart', () => {
    expect(angleBetween(350, 10)).toBe(20)
    expect(angleBetween(10, 350)).toBe(20)
    expect(angleBetween(90, 270)).toBe(180)
  })
})

describe('windKind', () => {
  it('reconnaît un vent de terre (offshore) pour une plage tournée vers l’ouest', () => {
    expect(windKind(90, 270)).toBe('offshore')
  })

  it('reconnaît un vent du large (onshore)', () => {
    expect(windKind(280, 270)).toBe('onshore')
  })

  it('reconnaît un vent de côté (side-shore)', () => {
    expect(windKind(180, 270)).toBe('sideshore')
  })

  it('gère le passage par le nord', () => {
    expect(windKind(140, 320)).toBe('offshore')
    expect(windKind(10, 320)).toBe('sideshore')
  })
})

describe('heures', () => {
  it('convertit hh:mm en minutes', () => {
    expect(toMinutes('00:00')).toBe(0)
    expect(toMinutes('10:24')).toBe(624)
    expect(toMinutes('23:59')).toBe(1439)
  })

  it('refuse une heure mal formée', () => {
    expect(() => toMinutes('24:00')).toThrow(RangeError)
    expect(() => toMinutes('9:00')).toThrow(RangeError)
  })

  it('formate une date en hh:mm', () => {
    expect(toHhMm(new Date(2026, 11, 4, 7, 5))).toBe('07:05')
  })
})

describe('nextTide', () => {
  const tides: Tide[] = [
    { time: '16:37', type: 'low', coefficient: 81 },
    { time: '04:12', type: 'low', coefficient: 78 },
    { time: '10:24', type: 'high', coefficient: 80 },
  ]

  it('renvoie la première marée à venir dans la journée, même si la liste n’est pas triée', () => {
    expect(nextTide(tides, '08:00')).toEqual({ tide: tides[2], tomorrow: false })
  })

  it('compte une marée à l’heure exacte comme à venir', () => {
    expect(nextTide(tides, '16:37')?.tide).toBe(tides[0])
  })

  it('passe au lendemain après la dernière marée', () => {
    expect(nextTide(tides, '22:00')).toEqual({ tide: tides[1], tomorrow: true })
  })

  it('renvoie null sans marée', () => {
    expect(nextTide([], '12:00')).toBeNull()
  })
})

describe('rateConditions', () => {
  it('flat sous 50 cm', () => {
    expect(rateConditions(0.3, 5, 'offshore')).toBe('flat')
  })

  it('petit sous 1 m', () => {
    expect(rateConditions(0.8, 5, 'offshore')).toBe('petit')
  })

  it('bon entre 1 et 2,5 m', () => {
    expect(rateConditions(1.5, 30, 'offshore')).toBe('bon')
    expect(rateConditions(1.5, 15, 'onshore')).toBe('bon')
  })

  it('petit quand un fort vent du large hache la houle', () => {
    expect(rateConditions(1.5, 25, 'onshore')).toBe('petit')
  })

  it('gros à partir de 2,5 m', () => {
    expect(rateConditions(2.5, 5, 'offshore')).toBe('gros')
  })

  it('note un spot complet', () => {
    expect(rateSpot(SPOTS[0])).toBe('bon')
  })
})

describe('parseSpot', () => {
  const raw = SPOTS[0]
  const valid = {
    ...raw,
    swell: { ...raw.swell },
    wind: { ...raw.wind },
    tides: raw.tides.map((tide) => ({ ...tide, type: tide.type as string })),
  }

  it('accepte un spot valide', () => {
    expect(parseSpot(valid)).toEqual(raw)
  })

  it('refuse un identifiant ou un nom vide', () => {
    expect(() => parseSpot({ ...valid, id: ' ' })).toThrow(TypeError)
    expect(() => parseSpot({ ...valid, name: '' })).toThrow(TypeError)
  })

  it('refuse des valeurs hors limites', () => {
    expect(() => parseSpot({ ...valid, beachFacingDeg: 400 })).toThrow(RangeError)
    expect(() => parseSpot({ ...valid, swell: { ...valid.swell, heightM: -1 } })).toThrow(RangeError)
    expect(() => parseSpot({ ...valid, wind: { ...valid.wind, speedKmh: Number.NaN } })).toThrow(
      RangeError,
    )
    expect(() => parseSpot({ ...valid, waterTempC: 50 })).toThrow(RangeError)
  })

  it('refuse une liste de marées vide', () => {
    expect(() => parseSpot({ ...valid, tides: [] })).toThrow(RangeError)
  })

  it('refuse une marée invalide', () => {
    const tide = valid.tides[0]
    expect(() => parseSpot({ ...valid, tides: [{ ...tide, type: 'mid' }] })).toThrow(TypeError)
    expect(() => parseSpot({ ...valid, tides: [{ ...tide, time: '25:00' }] })).toThrow(RangeError)
    expect(() => parseSpot({ ...valid, tides: [{ ...tide, coefficient: 150 }] })).toThrow(
      RangeError,
    )
  })
})

describe('SPOTS', () => {
  it('propose cinq spots aux identifiants uniques', () => {
    expect(SPOTS).toHaveLength(5)
    expect(new Set(SPOTS.map((spot) => spot.id)).size).toBe(5)
  })

  it('couvre les quatre notes de conditions', () => {
    expect(new Set(SPOTS.map(rateSpot))).toEqual(new Set(['flat', 'petit', 'bon', 'gros']))
  })
})
