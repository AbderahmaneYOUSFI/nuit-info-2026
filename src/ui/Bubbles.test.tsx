import { render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Bubbles } from './Bubbles'

const reduced = vi.hoisted(() => ({ value: false }))

vi.mock('motion/react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('motion/react')>()
  return { ...actual, useReducedMotion: () => reduced.value }
})

afterEach(() => {
  reduced.value = false
})

describe('Bubbles', () => {
  it('ne montre rien tant qu’aucune célébration n’a eu lieu', () => {
    const { container } = render(<Bubbles burst={0} />)
    expect(container.querySelector('.bubbles')).toBeNull()
  })

  it('lance entre 8 et 12 bulles décoratives à chaque célébration', () => {
    const { container } = render(<Bubbles burst={1} />)
    const layer = container.querySelector('.bubbles')
    expect(layer).toHaveAttribute('aria-hidden', 'true')
    const count = container.querySelectorAll('.bubbles__bubble').length
    expect(count).toBeGreaterThanOrEqual(8)
    expect(count).toBeLessThanOrEqual(12)
  })

  it('reste désactivé quand l’utilisateur préfère réduire les animations', () => {
    reduced.value = true
    const { container } = render(<Bubbles burst={1} />)
    expect(container.querySelector('.bubbles')).toBeNull()
  })
})
