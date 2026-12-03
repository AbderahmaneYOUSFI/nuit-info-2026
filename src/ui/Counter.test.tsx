import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { Counter } from './Counter'

function Controlled({ initial = 0 }: { initial?: number }) {
  const [value, setValue] = useState(initial)
  return (
    <Counter
      label="Surfeurs"
      icon="waterSports"
      value={value}
      onChange={setValue}
      decrementLabel="Retirer un surfeur"
      incrementLabel="Ajouter un surfeur"
    />
  )
}

const group = () => screen.getByRole('group', { name: /Surfeurs/ })

describe('Counter', () => {
  it('affiche son libellé et sa valeur', () => {
    render(<Controlled initial={3} />)
    expect(group()).toHaveTextContent('3')
  })

  it('augmente et diminue la valeur', () => {
    render(<Controlled />)
    const plus = screen.getByRole('button', { name: 'Ajouter un surfeur' })
    fireEvent.click(plus)
    fireEvent.click(plus)
    expect(group()).toHaveTextContent('2')
    fireEvent.click(screen.getByRole('button', { name: 'Retirer un surfeur' }))
    expect(group()).toHaveTextContent('1')
  })

  it('ne descend jamais sous 0', () => {
    render(<Controlled />)
    const minus = screen.getByRole('button', { name: 'Retirer un surfeur' })
    expect(minus).toBeDisabled()
    fireEvent.click(minus)
    expect(group()).toHaveTextContent('0')
  })
})
