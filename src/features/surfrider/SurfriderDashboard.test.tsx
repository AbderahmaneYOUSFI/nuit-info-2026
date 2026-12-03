import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { SurfSession } from '../../domain/surfSession'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import type { Language } from '../../i18n/languageContext'
import { SurfriderDashboard } from './SurfriderDashboard'
import { makeSession, SAMPLE_SESSIONS } from './testSessions'

function renderDashboard(sessions: readonly SurfSession[], lang?: Language) {
  return render(
    <LanguageProvider initialLanguage={lang}>
      <SurfriderDashboard sessions={sessions} />
    </LanguageProvider>,
  )
}

/** Libellés des lignes d'une carte, dans l'ordre affiché. */
function rowsOf(cardTitle: RegExp): string[] {
  const card = screen.getByRole('heading', { name: cardTitle }).closest('article')
  if (!card) throw new Error(`Carte introuvable : ${cardTitle}`)
  return within(card)
    .queryAllByRole('listitem')
    .map((item) => item.textContent ?? '')
}

describe('SurfriderDashboard', () => {
  const { createObjectURL, revokeObjectURL } = URL

  afterEach(() => {
    URL.createObjectURL = createObjectURL
    URL.revokeObjectURL = revokeObjectURL
    vi.restoreAllMocks()
  })

  it('affiche un état vide encourageant et désactive l’export', () => {
    renderDashboard([])
    expect(screen.getByRole('heading', { level: 2, name: 'Côté Surfrider' })).toBeInTheDocument()
    expect(
      screen.getByText('Pas encore de données à remonter : chaque session compte !'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 3 })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Exporter en CSV anonymisé/ })).toBeDisabled()
    expect(
      screen.getByText('Aucune donnée nominative : ni nom, ni identifiant.'),
    ).toBeInTheDocument()
  })

  it('affiche les chiffres clés', () => {
    renderDashboard(SAMPLE_SESSIONS)
    const figures = screen.getByRole('group', { name: 'Chiffres clés' })
    expect(figures).toHaveTextContent('Sessions4')
    expect(figures).toHaveTextContent('5 h 15 min')
    expect(figures).toHaveTextContent('79 min en moyenne')
    expect(figures).toHaveTextContent('50 %')
  })

  it('classe les spots du plus fréquenté au moins fréquenté', () => {
    renderDashboard(SAMPLE_SESSIONS)
    expect(rowsOf(/Sessions par spot/)).toEqual([
      'La Côte des Basques, Biarritz2',
      'Les Cavaliers, Anglet1',
      'La Gravière, Hossegor1',
    ])
  })

  it('montre les pollutions signalées avec icône et libellé', () => {
    renderDashboard(SAMPLE_SESSIONS)
    expect(rowsOf(/Pollutions les plus signalées/)).toEqual([
      'Déchets3',
      'Hydrocarbures1',
      'Mousse1',
    ])
    expect(document.querySelector('.surfrider__bar-label svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('distingue les symptômes de « en pleine forme »', () => {
    renderDashboard(SAMPLE_SESSIONS)
    expect(rowsOf(/Symptômes déclarés/)).toEqual([
      'Otite2',
      'Irritation de la peau1',
      'Rien, en pleine forme2',
    ])
    const healthy = screen.getByText('Rien, en pleine forme').closest('li')
    expect(healthy).toHaveAttribute('data-tone', 'ok')
  })

  it('dit quand rien n’a été signalé', () => {
    renderDashboard([makeSession({ symptoms: [] })])
    expect(
      screen.getByText('Aucune pollution signalée, l’eau a l’air propre'),
    ).toBeInTheDocument()
    expect(screen.getByText('Aucun symptôme déclaré')).toBeInTheDocument()
  })

  it('exporte un CSV anonymisé et l’annonce', () => {
    const create = vi.fn((blob: Blob) => (blob.size > 0 ? 'blob:surf' : ''))
    URL.createObjectURL = create
    URL.revokeObjectURL = vi.fn()
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

    renderDashboard(SAMPLE_SESSIONS)
    fireEvent.click(screen.getByRole('button', { name: /Exporter en CSV anonymisé/ }))

    expect(create).toHaveBeenCalledTimes(1)
    expect(click).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('status')).toHaveTextContent(
      /Fichier surf-tracker-sessions-\d{4}-\d{2}-\d{2}\.csv prêt/,
    )
  })

  it('prévient si l’export échoue', () => {
    URL.createObjectURL = () => {
      throw new Error('indisponible')
    }
    renderDashboard(SAMPLE_SESSIONS)
    fireEvent.click(screen.getByRole('button', { name: /Exporter en CSV anonymisé/ }))
    expect(screen.getByRole('status')).toHaveTextContent('L’export n’a pas marché, réessaie.')
  })

  it('parle anglais', () => {
    renderDashboard(SAMPLE_SESSIONS, 'en')
    expect(screen.getByRole('heading', { level: 2, name: 'For Surfrider' })).toBeInTheDocument()
    expect(rowsOf(/Most reported pollution/)[0]).toBe('Litter3')
    expect(screen.getByRole('button', { name: /Export anonymised CSV/ })).toBeEnabled()
    expect(screen.getByText('No personal data: no name, no identifier.')).toBeInTheDocument()
  })

  it('montre l’état vide en anglais', () => {
    renderDashboard([], 'en')
    expect(screen.getByText('No data to report yet: every session counts!')).toBeInTheDocument()
  })
})
