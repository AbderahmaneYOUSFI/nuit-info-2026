import { describe, expect, it } from 'vitest'
import { wavePath } from './wavePath'

const base = { width: 400, height: 100, baseline: 50, amplitude: 10, waves: 2 }

describe('wavePath', () => {
  it('part de la ligne moyenne et se ferme par le bas', () => {
    const d = wavePath(base)
    expect(d.startsWith('M0 50')).toBe(true)
    expect(d.endsWith('L400 100 L0 100 Z')).toBe(true)
  })

  it('trace une courbe par demi-vague, en alternant crête et creux', () => {
    const curves = wavePath(base).match(/Q[^Q]+?(?= [QL])/g) ?? []
    expect(curves).toEqual(['Q50 40 100 50', 'Q150 60 200 50', 'Q250 40 300 50', 'Q350 60 400 50'])
  })

  it('refuse des dimensions ou un nombre de vagues invalides', () => {
    expect(() => wavePath({ ...base, width: 0 })).toThrow(RangeError)
    expect(() => wavePath({ ...base, height: -1 })).toThrow(RangeError)
    expect(() => wavePath({ ...base, waves: 0 })).toThrow(RangeError)
    expect(() => wavePath({ ...base, waves: 1.5 })).toThrow(RangeError)
  })
})
