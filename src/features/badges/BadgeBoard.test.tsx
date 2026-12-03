import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { SurfSession } from '../../domain/surfSession'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import type { Language } from '../../i18n/languageContext'
import { BadgeBoard } from './BadgeBoard'

function session(overrides: Partial<SurfSession>): SurfSession {
  return {
    id: 'id',
    city: 'Biarritz',
    spot: 'Côte des Basques',
    date: '2026-11-10',
    startTime: '10:00',
    endTime: '11:00',
    durationMinutes: 60,
    products: [],
    attendance: { swimmers: 0, waterSports: 0, fishingBoats: 0, leisureBoats: 0, sailingBoats: 0 },
    pollution: [],
    symptoms: [],
    ...overrides,
  }
}

const SESSIONS: readonly SurfSession[] = [
  session({ id: 'a', date: '2026-12-01', startTime: '06:30', pollution: ['dechets', 'mousse'] }),
  session({ id: 'b', spot: 'La Grande Plage', durationMinutes: 180, pollution: ['odeur'] }),
]

function renderBoard(sessions: readonly SurfSession[], lang?: Language) {
  return render(
    <LanguageProvider initialLanguage={lang}>
      <BadgeBoard sessions={sessions} />
    </LanguageProvider>,
  )
}

function badgeCard(name: string): HTMLElement {
  const card = screen.getByRole('heading', { level: 3, name }).closest('li')
  if (!card) throw new Error(`Badge introuvable : ${name}`)
  return card
}

describe('BadgeBoard', () => {
  it('affiche les 7 badges, tous à gagner, sans session', () => {
    renderBoard([])
    expect(screen.getByRole('heading', { level: 2, name: /Mes badges/ })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(7)
    expect(screen.getByText('0 badge sur 7')).toBeInTheDocument()
    expect(screen.getAllByRole('progressbar')).toHaveLength(7)
    expect(screen.queryByText('Débloqué')).not.toBeInTheDocument()
  })

  it('montre en couleur les badges gagnés', () => {
    renderBoard(SESSIONS)
    expect(screen.getByText('3 badges sur 7')).toBeInTheDocument()
    for (const name of ['Première vague', 'Lève-tôt', 'Surfeur d’hiver']) {
      const card = badgeCard(name)
      expect(card).toHaveAttribute('data-earned', 'true')
      expect(card).toHaveTextContent('Débloqué')
      expect(card.querySelector('progress')).toBeNull()
    }
    expect(badgeCard('Lève-tôt')).toHaveTextContent('Entre dans l’eau avant 7 h.')
  })

  it('grise les badges non gagnés avec leur progression', () => {
    renderBoard(SESSIONS)
    const sentinel = badgeCard('Sentinelle')
    expect(sentinel).toHaveAttribute('data-earned', 'false')
    expect(sentinel).toHaveTextContent('3 / 5')
    const gauge = screen.getByRole('progressbar', { name: 'Progression : 3 sur 5' })
    expect(gauge).toHaveAttribute('value', '3')
    expect(gauge).toHaveAttribute('max', '5')
    expect(badgeCard('Explorateur')).toHaveTextContent('2 / 3')
    expect(badgeCard('Habitué')).toHaveTextContent('2 / 10')
  })

  it('compte le badge des 10 heures en heures', () => {
    renderBoard(SESSIONS)
    expect(badgeCard('Poisson des mers')).toHaveTextContent('4 h / 10 h')
    expect(
      screen.getByRole('progressbar', { name: 'Progression : 4 h sur 10 h' }),
    ).toHaveAttribute('value', '240')
  })

  it('accorde le compteur au singulier', () => {
    renderBoard([session({ id: 'solo' })])
    expect(screen.getByText('1 badge sur 7')).toBeInTheDocument()
  })

  it('cache les icônes aux lecteurs d’écran', () => {
    const { container } = renderBoard([])
    const icons = container.querySelectorAll('.badge-board__medal svg')
    expect(icons).toHaveLength(7)
    for (const icon of icons) expect(icon).toHaveAttribute('aria-hidden', 'true')
  })

  it('débloque un badge quand une session arrive', () => {
    const { rerender } = renderBoard([])
    expect(badgeCard('Première vague')).toHaveAttribute('data-earned', 'false')
    rerender(
      <LanguageProvider>
        <BadgeBoard sessions={[session({ id: 'new' })]} />
      </LanguageProvider>,
    )
    expect(badgeCard('Première vague')).toHaveAttribute('data-earned', 'true')
  })

  it('parle anglais quand la langue est en', () => {
    renderBoard(SESSIONS, 'en')
    expect(screen.getByRole('heading', { level: 2, name: /My badges/ })).toBeInTheDocument()
    expect(screen.getByText('3 of 7 badges')).toBeInTheDocument()
    expect(badgeCard('Early bird')).toHaveTextContent('Unlocked')
    expect(badgeCard('Sea fish')).toHaveTextContent('4h / 10h')
    expect(screen.getByRole('progressbar', { name: 'Progress: 3 of 5' })).toBeInTheDocument()
  })
})
