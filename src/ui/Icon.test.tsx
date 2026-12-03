import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Icon } from './Icon'
import { ICONS, type IconName } from './icons'

describe('Icon', () => {
  it('dessine un SVG caché aux lecteurs d’écran', () => {
    const { container } = render(<Icon name="dechets" />)
    const svg = container.querySelector('svg')
    expect(svg).not.toBeNull()
    expect(svg?.getAttribute('aria-hidden')).toBe('true')
    expect(svg?.getAttribute('width')).toBe('20')
  })

  it('accepte une taille et une classe', () => {
    const { container } = render(<Icon name="spot" size={32} className="big" />)
    const svg = container.querySelector('svg')
    expect(svg?.getAttribute('width')).toBe('32')
    expect(svg?.classList.contains('big')).toBe(true)
  })

  it('sait dessiner toutes les icônes du registre', () => {
    for (const name of Object.keys(ICONS) as IconName[]) {
      const { container, unmount } = render(<Icon name={name} />)
      expect(container.querySelector('svg')).not.toBeNull()
      unmount()
    }
  })
})
