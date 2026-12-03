import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import { SessionForm } from './SessionForm'

const TODAY = '2026-12-03'

function setup(lang: 'fr' | 'en' = 'fr') {
  const onSubmit = vi.fn()
  const createId = vi.fn(() => 'session-1')
  render(
    <LanguageProvider initialLanguage={lang}>
      <SessionForm onSubmit={onSubmit} today={TODAY} createId={createId} />
    </LanguageProvider>,
  )
  return { onSubmit, createId }
}

const field = (label: string) => screen.getByLabelText(label)
const type = (label: string, value: string) => fireEvent.change(field(label), { target: { value } })
const chip = (name: string) => screen.getByRole('button', { name })
const submit = () => fireEvent.click(screen.getByRole('button', { name: /Valider ma session/ }))

function fillWhereAndWhen() {
  type('Ville', 'Biarritz')
  type('Spot', 'La Côte des Basques')
  type('Entrée dans l’eau', '09:00')
  type('Sortie de l’eau', '10:30')
}

describe('SessionForm', () => {
  it('pré-remplit la date du jour et affiche la durée en gros', () => {
    setup()
    expect(field('Date')).toHaveValue(TODAY)
    expect(screen.getByTestId('duration')).toHaveTextContent('--:--')
    type('Entrée dans l’eau', '09:00')
    type('Sortie de l’eau', '10:30')
    expect(screen.getByTestId('duration')).toHaveTextContent('01:30')
  })

  it('sélectionne et désélectionne les puces de produits', () => {
    setup()
    const sunscreen = chip('Crème solaire')
    fireEvent.click(sunscreen)
    expect(sunscreen).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(sunscreen)
    expect(sunscreen).toHaveAttribute('aria-pressed', 'false')
  })

  it('ne montre le champ « autre » que si on choisit Autre', () => {
    setup()
    expect(screen.queryByLabelText('C’est quoi, l’autre produit ?')).toBeNull()
    fireEvent.click(chip('Autre'))
    expect(field('C’est quoi, l’autre produit ?')).toBeInTheDocument()
  })

  it('rend « Rien » exclusif parmi les symptômes', () => {
    setup()
    fireEvent.click(chip('Otite'))
    fireEvent.click(chip('Rien, en pleine forme'))
    expect(chip('Otite')).toHaveAttribute('aria-pressed', 'false')
    expect(chip('Rien, en pleine forme')).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(chip('Otite'))
    expect(chip('Rien, en pleine forme')).toHaveAttribute('aria-pressed', 'false')
    expect(chip('Otite')).toHaveAttribute('aria-pressed', 'true')
  })

  it('compte la fréquentation avec les boutons − et +', () => {
    setup()
    const plus = screen.getByRole('button', { name: 'Un de plus : Baigneurs' })
    fireEvent.click(plus)
    fireEvent.click(plus)
    fireEvent.click(screen.getByRole('button', { name: 'Un de moins : Baigneurs' }))
    expect(screen.getByRole('group', { name: /Baigneurs/ })).toHaveTextContent('1')
  })

  it('affiche les erreurs près des champs et n’envoie rien', () => {
    const { onSubmit } = setup()
    submit()
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('Il manque quelques infos')
    expect(field('Ville')).toHaveAttribute('aria-invalid', 'true')
    expect(field('Ville')).toHaveAccessibleDescription('Ce champ est obligatoire.')
    expect(field('Entrée dans l’eau')).toHaveAccessibleDescription('Ce champ est obligatoire.')
    expect(field('Date')).toHaveAttribute('aria-invalid', 'false')
  })

  it('efface l’erreur d’un champ dès qu’on le corrige', () => {
    setup()
    submit()
    type('Ville', 'Biarritz')
    expect(field('Ville')).toHaveAttribute('aria-invalid', 'false')
    expect(field('Spot')).toHaveAttribute('aria-invalid', 'true')
  })

  it('signale une session trop longue près de la durée', () => {
    setup()
    type('Ville', 'Biarritz')
    type('Spot', 'Grande Plage')
    type('Entrée dans l’eau', '10:00')
    type('Sortie de l’eau', '09:00')
    submit()
    expect(screen.getByText('Plus de 12 h dans l’eau ? Vérifie les heures.')).toBeInTheDocument()
  })

  it('exige le nom de l’autre produit', () => {
    setup()
    fillWhereAndWhen()
    fireEvent.click(chip('Autre'))
    submit()
    expect(field('C’est quoi, l’autre produit ?')).toHaveAccessibleDescription('Ce champ est obligatoire.')
  })

  it('envoie la session complète, confirme et réinitialise le formulaire', () => {
    const { onSubmit, createId } = setup()
    fillWhereAndWhen()
    fireEvent.click(chip('Crème solaire'))
    fireEvent.click(chip('Autre'))
    type('C’est quoi, l’autre produit ?', 'Monoï')
    fireEvent.click(screen.getByRole('button', { name: 'Un de plus : Sports nautiques' }))
    fireEvent.click(chip('Mousse'))
    fireEvent.click(chip('Rien, en pleine forme'))
    submit()

    expect(createId).toHaveBeenCalled()
    expect(onSubmit).toHaveBeenCalledOnce()
    expect(onSubmit).toHaveBeenCalledWith({
      id: 'session-1',
      city: 'Biarritz',
      spot: 'La Côte des Basques',
      date: TODAY,
      startTime: '09:00',
      endTime: '10:30',
      durationMinutes: 90,
      products: ['creme-solaire', 'autre'],
      otherProduct: 'Monoï',
      attendance: { swimmers: 0, waterSports: 1, fishingBoats: 0, leisureBoats: 0, sailingBoats: 0 },
      pollution: ['mousse'],
      symptoms: ['aucun'],
    })

    expect(screen.getByRole('status')).toHaveTextContent('Session enregistrée')
    expect(screen.queryByRole('alert')).toBeNull()
    expect(field('Ville')).toHaveValue('')
    expect(field('Date')).toHaveValue(TODAY)
    expect(chip('Crème solaire')).toHaveAttribute('aria-pressed', 'false')
    expect(within(screen.getByRole('group', { name: /Sports nautiques/ })).getByText('0')).toBeInTheDocument()
    expect(screen.getByTestId('duration')).toHaveTextContent('--:--')
  })

  it('retire la confirmation dès qu’on commence une nouvelle saisie', () => {
    setup()
    fillWhereAndWhen()
    submit()
    expect(screen.getByRole('status')).toHaveTextContent('Session enregistrée')
    type('Ville', 'Anglet')
    expect(screen.getByRole('status')).toHaveTextContent('')
  })

  it('parle anglais quand l’interface est en anglais', () => {
    setup('en')
    expect(screen.getByRole('button', { name: /Log my session/ })).toBeInTheDocument()
    expect(screen.getByLabelText('Town')).toBeInTheDocument()
  })
})
