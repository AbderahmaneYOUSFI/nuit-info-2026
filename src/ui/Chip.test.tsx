import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Chip, ChipGroup, type ChipOption } from './Chip'

const OPTIONS: ChipOption[] = [
  { id: 'creme-solaire', label: 'Crème solaire' },
  { id: 'autre', label: 'Wax' },
]

function Controlled() {
  const [selected, setSelected] = useState<string[]>([])
  return <ChipGroup legend="Produits" options={OPTIONS} selected={selected} onChange={setSelected} />
}

describe('Chip', () => {
  it('expose son état avec aria-pressed et appelle onToggle', () => {
    const onToggle = vi.fn()
    render(<Chip icon="creme-solaire" label="Crème solaire" pressed={false} onToggle={onToggle} />)
    const chip = screen.getByRole('button', { name: 'Crème solaire' })
    expect(chip).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(chip)
    expect(onToggle).toHaveBeenCalledOnce()
  })
})

describe('ChipGroup', () => {
  it('affiche la légende et une puce par option', () => {
    render(<Controlled />)
    expect(screen.getByRole('group', { name: 'Produits' })).toBeInTheDocument()
    expect(screen.getAllByRole('button')).toHaveLength(2)
  })

  it('permet de choisir plusieurs puces puis d’en retirer une', () => {
    render(<Controlled />)
    const sunscreen = screen.getByRole('button', { name: 'Crème solaire' })
    const wax = screen.getByRole('button', { name: 'Wax' })

    fireEvent.click(sunscreen)
    fireEvent.click(wax)
    expect(sunscreen).toHaveAttribute('aria-pressed', 'true')
    expect(wax).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(sunscreen)
    expect(sunscreen).toHaveAttribute('aria-pressed', 'false')
    expect(wax).toHaveAttribute('aria-pressed', 'true')
  })

  it('renvoie la nouvelle sélection à onChange', () => {
    const onChange = vi.fn()
    render(<ChipGroup legend="Produits" options={OPTIONS} selected={['autre']} onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: 'Crème solaire' }))
    expect(onChange).toHaveBeenCalledWith(['autre', 'creme-solaire'])
  })
})
