import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Shake } from './Shake'

describe('Shake', () => {
  it('affiche son contenu et garde trace du dernier tremblement', () => {
    const { container, rerender } = render(
      <Shake trigger={0} className="field">
        <span>Ville</span>
      </Shake>,
    )
    expect(screen.getByText('Ville')).toBeInTheDocument()
    const wrapper = container.querySelector('.field')
    expect(wrapper).toHaveAttribute('data-shake', '0')

    rerender(
      <Shake trigger={2} className="field">
        <span>Ville</span>
      </Shake>,
    )
    expect(wrapper).toHaveAttribute('data-shake', '2')
  })
})
