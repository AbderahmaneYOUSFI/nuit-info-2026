import { describe, expect, it } from 'vitest'
import { HOP_SECONDS, approach, boardHop, waveHeight, waveSlope } from './waveMath'

describe('waveHeight', () => {
  it('est plate quand l’amplitude est nulle', () => {
    expect(waveHeight(3, -2, 5, 0)).toBeCloseTo(0)
  })

  it('reste bornée par la somme des composantes', () => {
    for (let x = -10; x <= 10; x += 0.7) {
      for (let t = 0; t < 10; t += 0.9) {
        expect(Math.abs(waveHeight(x, x / 2, t, 1))).toBeLessThanOrEqual(0.66 + 1e-9)
      }
    }
  })

  it('double de hauteur pendant les remous', () => {
    expect(waveHeight(1.3, 0.4, 2, 2)).toBeCloseTo(2 * waveHeight(1.3, 0.4, 2, 1))
  })

  it('bouge avec le temps', () => {
    expect(waveHeight(0, 0, 0, 1)).not.toBeCloseTo(waveHeight(0, 0, 1, 1))
  })
})

describe('waveSlope', () => {
  it('est nulle sur une mer plate', () => {
    const { dx, dz } = waveSlope(1, 1, 1, 0)
    expect(dx).toBeCloseTo(0)
    expect(dz).toBeCloseTo(0)
  })

  it('monte vers les x positifs à l’origine', () => {
    // À l’origine et à t = 0, les trois composantes montent quand x augmente.
    const { dx } = waveSlope(0, 0, 0, 1)
    expect(dx).toBeGreaterThan(0)
  })
})

describe('boardHop', () => {
  it('ne saute ni avant ni après le saut', () => {
    expect(boardHop(-0.1)).toBe(0)
    expect(boardHop(HOP_SECONDS)).toBe(0)
  })

  it('culmine au milieu du saut', () => {
    expect(boardHop(HOP_SECONDS / 2)).toBeCloseTo(1.1)
    expect(boardHop(HOP_SECONDS / 4)).toBeLessThan(boardHop(HOP_SECONDS / 2))
  })
})

describe('approach', () => {
  it('se rapproche de la cible sans la dépasser', () => {
    const next = approach(1, 2, 0.1)
    expect(next).toBeGreaterThan(1)
    expect(next).toBeLessThan(2)
  })

  it('ne bouge pas si le temps ne passe pas (ou recule)', () => {
    expect(approach(1, 2, 0)).toBe(1)
    expect(approach(1, 2, -1)).toBe(1)
  })

  it('atteint presque la cible après longtemps', () => {
    expect(approach(1, 2, 10)).toBeCloseTo(2)
  })
})
