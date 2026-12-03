import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { SurfSession } from '../../domain/surfSession'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import type { Language } from '../../i18n/languageContext'
import { SessionHistory } from './SessionHistory'

const reduced = vi.hoisted(() => ({ value: false }))
vi.mock('motion/react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('motion/react')>()
  return { ...actual, useReducedMotion: () => reduced.value }
})

function session(overrides: Partial<SurfSession>): SurfSession {
  return {
    id: 'id',
    city: 'Biarritz',
    spot: 'Côte des Basques',
    date: '2026-12-01',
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
  session({ id: 'a', spot: 'La Grande Plage', date: '2026-11-28', durationMinutes: 45 }),
  session({
    id: 'b',
    date: '2026-12-02',
    startTime: '08:15',
    durationMinutes: 95,
    pollution: ['dechets', 'mousse'],
    symptoms: ['otite'],
  }),
  session({ id: 'c', date: '2026-12-02', startTime: '17:30', durationMinutes: 60 }),
]

function renderHistory(sessions: readonly SurfSession[], lang?: Language) {
  return render(
    <LanguageProvider initialLanguage={lang}>
      <SessionHistory sessions={sessions} />
    </LanguageProvider>,
  )
}

describe('SessionHistory', () => {
  it('invite à aller surfer quand il n’y a pas de session', () => {
    renderHistory([])
    expect(screen.getByRole('heading', { level: 2, name: /Mes sessions/ })).toBeInTheDocument()
    expect(screen.getByText('Pas encore de session. Va te mouiller !')).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('affiche les chiffres héros : nombre, temps total et spot préféré', () => {
    renderHistory(SESSIONS)
    const stats = screen.getByLabelText('Tes chiffres')
    expect(within(stats).getByText('3')).toBeInTheDocument()
    expect(within(stats).getByText('3 h 20')).toBeInTheDocument()
    expect(within(stats).getByText('Côte des Basques')).toBeInTheDocument()
    expect(within(stats).getByText('spot préféré')).toBeInTheDocument()
  })

  it('liste les sessions de la plus récente à la plus ancienne', () => {
    renderHistory(SESSIONS)
    const entries = screen.getAllByRole('heading', { level: 3 }).map((h) => h.closest('li'))
    expect(entries).toHaveLength(3)
    expect(entries[0]).toHaveTextContent('17:30')
    expect(entries[1]).toHaveTextContent('08:15')
    expect(entries[2]).toHaveTextContent('La Grande Plage')
  })

  it('montre spot, ville, date lisible, heure et durée de chaque session', () => {
    renderHistory(SESSIONS)
    const last = screen.getByRole('heading', { level: 3, name: 'La Grande Plage' }).closest('li')
    expect(last).not.toBeNull()
    const card = within(last as HTMLElement)
    expect(card.getByText('Biarritz')).toBeInTheDocument()
    expect(card.getByText(/28 novembre 2026 à 10:00/)).toBeInTheDocument()
    expect(card.getByText('45 min')).toBeInTheDocument()
  })

  it('affiche les pollutions et symptômes signalés avec leurs libellés', () => {
    renderHistory(SESSIONS)
    const pollution = screen.getByRole('list', { name: 'Pollution signalée' })
    expect(within(pollution).getByText(/Déchets/)).toBeInTheDocument()
    expect(within(pollution).getByText(/Mousse/)).toBeInTheDocument()
    expect(within(pollution).getByText('🗑️')).toHaveAttribute('aria-hidden', 'true')
    const symptoms = screen.getByRole('list', { name: 'Symptômes' })
    expect(within(symptoms).getByText(/Otite/)).toBeInTheDocument()
    expect(screen.getAllByRole('list', { name: 'Pollution signalée' })).toHaveLength(1)
  })

  it('n’abîme pas l’ordre des sessions reçues', () => {
    const input = [...SESSIONS]
    renderHistory(input)
    expect(input.map((s) => s.id)).toEqual(['a', 'b', 'c'])
  })

  it('parle anglais quand la langue est en', () => {
    renderHistory(SESSIONS, 'en')
    expect(screen.getByRole('heading', { level: 2, name: /My sessions/ })).toBeInTheDocument()
    const stats = screen.getByLabelText('Your numbers')
    expect(within(stats).getByText('3h 20')).toBeInTheDocument()
    expect(within(stats).getByText('favourite spot')).toBeInTheDocument()
    expect(screen.getByText(/November 28, 2026 at 10:00/)).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Pollution reported' })).toHaveTextContent('Litter')
  })

  it('affiche l’état vide en anglais', () => {
    renderHistory([], 'en')
    expect(screen.getByText('No session yet. Go get wet!')).toBeInTheDocument()
  })

  it('affiche les chiffres sans animation quand le mouvement est réduit', () => {
    reduced.value = true
    renderHistory(SESSIONS)
    expect(within(screen.getByLabelText('Tes chiffres')).getByText('3')).toBeInTheDocument()
    reduced.value = false
  })
})
