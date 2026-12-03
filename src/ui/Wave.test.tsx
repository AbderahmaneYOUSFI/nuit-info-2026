import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Wave } from './Wave'

describe('Wave', () => {
  it('est décorative et cachée des lecteurs d’écran', () => {
    const { container } = render(<Wave />)
    const wave = container.querySelector('.wave')
    expect(wave).toHaveAttribute('aria-hidden', 'true')
  })

  it('dessine trois couches de vagues', () => {
    const { container } = render(<Wave />)
    expect(container.querySelectorAll('path.wave__layer')).toHaveLength(3)
  })

  it('signale l’éclaboussure quand une session vient d’être enregistrée', () => {
    const { container, rerender } = render(<Wave />)
    expect(container.querySelector('.wave')).toHaveAttribute('data-splash', 'false')
    rerender(<Wave splash />)
    expect(container.querySelector('.wave')).toHaveAttribute('data-splash', 'true')
  })
})
