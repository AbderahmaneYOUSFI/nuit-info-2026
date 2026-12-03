import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
  it('affiche la durée calculée de la session', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Surf Tracker')
    expect(screen.getByRole('status')).toHaveTextContent('01:30')
  })

  it('met à jour la durée quand on change l’heure de sortie', () => {
    render(<App />)
    fireEvent.change(screen.getByLabelText('Sortie de l’eau'), { target: { value: '11:00' } })
    expect(screen.getByRole('status')).toHaveTextContent('02:00')
  })

  it('affiche --:-- si une heure est vide', () => {
    render(<App />)
    fireEvent.change(screen.getByLabelText('Entrée dans l’eau'), { target: { value: '' } })
    expect(screen.getByRole('status')).toHaveTextContent('--:--')
  })
})
