import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { PrimaryButton } from './PrimaryButton'

describe('PrimaryButton', () => {
  it('affiche son texte et réagit au clic', () => {
    const onClick = vi.fn()
    render(<PrimaryButton onClick={onClick}>Valider</PrimaryButton>)
    fireEvent.click(screen.getByRole('button', { name: 'Valider' }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('est un bouton simple par défaut et accepte type="submit"', () => {
    const { rerender } = render(<PrimaryButton>Go</PrimaryButton>)
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
    rerender(<PrimaryButton type="submit">Go</PrimaryButton>)
    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
  })

  it('garde sa classe et ajoute celle fournie', () => {
    render(<PrimaryButton className="extra">Go</PrimaryButton>)
    expect(screen.getByRole('button')).toHaveClass('primary-button', 'extra')
  })
})
