import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import type { Language } from '../../i18n/languageContext'
import { SpotCard } from './SpotCard'
import { SPOTS, type Spot } from './spotConditions'

const MORNING = new Date(2026, 11, 4, 8, 0)

function renderCard(lang: Language = 'fr', now: Date = MORNING, spots?: readonly Spot[]) {
  return render(
    <LanguageProvider initialLanguage={lang}>
      <SpotCard now={now} spots={spots} />
    </LanguageProvider>,
  )
}

describe('SpotCard', () => {
  it('affiche le bandeau de démonstration', () => {
    renderCard()
    expect(screen.getByRole('note')).toHaveTextContent(
      'Données de démonstration : pas de prévisions réelles',
    )
  })

  it('sélectionne le premier spot par défaut et affiche ses conditions', () => {
    renderCard()
    expect(screen.getByRole('button', { name: 'Biarritz' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('heading', { name: 'Côte des Basques' })).toBeInTheDocument()
    expect(screen.getByText('1,4 m')).toBeInTheDocument()
    expect(screen.getByText('Période 11 s')).toBeInTheDocument()
    expect(screen.getByText('Direction ONO (295°)')).toBeInTheDocument()
    expect(screen.getByText('12 km/h')).toBeInTheDocument()
    expect(screen.getByText(/Offshore : vent de terre/)).toBeInTheDocument()
    expect(screen.getByText('15 °C')).toBeInTheDocument()
    expect(screen.getByText('Bon : fonce à l’eau !')).toBeInTheDocument()
  })

  it('met en avant la prochaine marée du jour', () => {
    renderCard()
    expect(screen.getByText('Haute à 10:24')).toBeInTheDocument()
    expect(screen.queryByText(/demain/)).not.toBeInTheDocument()
    const items = within(screen.getByRole('list')).getAllByRole('listitem')
    expect(items).toHaveLength(4)
    expect(items[1]).toHaveAttribute('aria-current', 'time')
    expect(items[1]).toHaveTextContent('coef. 80')
  })

  it('passe à la marée du lendemain après la dernière de la journée', () => {
    renderCard('fr', new Date(2026, 11, 4, 23, 30))
    expect(screen.getByText('Basse à 04:12')).toBeInTheDocument()
    expect(screen.getByText(/demain/)).toBeInTheDocument()
    const items = within(screen.getByRole('list')).getAllByRole('listitem')
    items.forEach((item) => expect(item).not.toHaveAttribute('aria-current'))
  })

  it('change de spot au clic sur une puce', () => {
    renderCard()
    fireEvent.click(screen.getByRole('button', { name: 'Hossegor' }))
    expect(screen.getByRole('button', { name: 'Hossegor' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Biarritz' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('heading', { name: 'La Gravière' })).toBeInTheDocument()
    expect(screen.getByText('2,8 m')).toBeInTheDocument()
    expect(screen.getByText('Gros : réservé aux surfeurs confirmés')).toBeInTheDocument()
  })

  it('explique un vent onshore et un vent de côté', () => {
    renderCard()
    fireEvent.click(screen.getByRole('button', { name: 'Lacanau' }))
    expect(screen.getByText(/Onshore : vent du large/)).toBeInTheDocument()
    expect(screen.getByText('Petit mais surfable : sors le longboard')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Plomeur' }))
    expect(screen.getByText(/Side-shore/)).toBeInTheDocument()
  })

  it('cache les flèches décoratives aux lecteurs d’écran', () => {
    const { container } = renderCard()
    const arrows = container.querySelectorAll('.spot-card__arrow')
    expect(arrows).toHaveLength(2)
    arrows.forEach((arrow) => expect(arrow).toHaveAttribute('aria-hidden', 'true'))
  })

  it('s’affiche en anglais', () => {
    renderCard('en')
    expect(screen.getByRole('note')).toHaveTextContent('Demo data: not a real forecast')
    expect(screen.getByRole('group', { name: 'Pick your spot' })).toBeInTheDocument()
    expect(screen.getByText('1.4 m')).toBeInTheDocument()
    expect(screen.getByText('Direction WNW (295°)')).toBeInTheDocument()
    expect(screen.getByText('High at 10:24')).toBeInTheDocument()
    expect(screen.getByText('Good: get in the water!')).toBeInTheDocument()
  })

  it('n’affiche rien sans spot', () => {
    const { container } = renderCard('fr', MORNING, [])
    expect(container).toBeEmptyDOMElement()
  })

  it('revient au premier spot si le spot choisi disparaît de la liste', () => {
    const { rerender } = renderCard()
    fireEvent.click(screen.getByRole('button', { name: 'Wissant' }))
    rerender(
      <LanguageProvider initialLanguage="fr">
        <SpotCard now={MORNING} spots={SPOTS.slice(0, 2)} />
      </LanguageProvider>,
    )
    expect(screen.getByRole('heading', { name: 'Côte des Basques' })).toBeInTheDocument()
  })

  it('utilise l’heure courante par défaut', () => {
    render(
      <LanguageProvider>
        <SpotCard />
      </LanguageProvider>,
    )
    expect(screen.getByText('Prochaine marée')).toBeInTheDocument()
  })
})
