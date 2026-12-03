import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import type { CrossingEvent } from '../../offline/crossing/events'
import { CrossingLayer, TOAST_MS } from './CrossingLayer'
import type { EurotunnelState } from './useEurotunnel'

function state(overrides: {
  lastEvent?: CrossingEvent | null
  pending?: number
  lastSyncedCount?: number
  quizOpen?: boolean
} = {}): EurotunnelState {
  return {
    networkStatus: 'online',
    forcedNetwork: undefined,
    forceNetwork: vi.fn(),
    crossing: {
      running: false,
      direction: 'fr-to-uk',
      minute: 0,
      progress: 0,
      lastEvent: overrides.lastEvent ?? null,
      remous: false,
      start: vi.fn(),
      stop: vi.fn(),
      trigger: vi.fn(),
    },
    sync: {
      pending: overrides.pending ?? 0,
      lastSyncedCount: overrides.lastSyncedCount ?? 0,
      record: vi.fn(),
      flush: vi.fn(),
      acknowledgeSynced: vi.fn(),
    },
    recordSession: vi.fn(),
    sessions: [],
    quizOpen: overrides.quizOpen ?? false,
    openQuiz: vi.fn(),
    closeQuiz: vi.fn(),
  }
}

function renderLayer(eurotunnel: EurotunnelState) {
  const view = render(
    <LanguageProvider>
      <CrossingLayer eurotunnel={eurotunnel} />
    </LanguageProvider>,
  )
  const rerender = (next: EurotunnelState) =>
    view.rerender(
      <LanguageProvider>
        <CrossingLayer eurotunnel={next} />
      </LanguageProvider>,
    )
  return { rerender }
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('CrossingLayer', () => {
  it('n’annonce rien au repos', () => {
    renderLayer(state())
    expect(screen.getByRole('status').textContent).toBe('')
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('annonce le départ avec le nom du terminal, puis efface le message', () => {
    const { rerender } = renderLayer(state())
    rerender(state({ lastEvent: { type: 'departure', from: 'coquelles' } }))
    expect(screen.getByRole('status').textContent).toContain('Départ de Coquelles')
    act(() => {
      vi.advanceTimersByTime(TOAST_MS)
    })
    expect(screen.getByRole('status').textContent).toBe('')
  })

  it('annonce l’arrivée et le contrôle britannique', () => {
    const { rerender } = renderLayer(state({ lastEvent: { type: 'arrival', to: 'folkestone' } }))
    expect(screen.getByRole('status').textContent).toContain('Arrivée à Folkestone')
    rerender(state({ lastEvent: { type: 'ukBorder' } }))
    expect(screen.getByRole('status').textContent).toContain('bienvenue au Royaume-Uni')
  })

  it('compte les sessions en attente d’envoi', () => {
    const { rerender } = renderLayer(state({ pending: 1 }))
    expect(screen.getByText('⏳ 1 session en attente d’envoi')).toBeTruthy()
    rerender(state({ pending: 2 }))
    expect(screen.getByText('⏳ 2 sessions en attente d’envoi')).toBeTruthy()
  })

  it('annonce les sessions arrivées chez Surfrider puis acquitte le message', () => {
    const eurotunnel = state({ lastSyncedCount: 2 })
    const { rerender } = renderLayer(eurotunnel)
    expect(screen.getByText('🌊 Tes 2 sessions sont arrivées chez Surfrider')).toBeTruthy()
    act(() => {
      vi.advanceTimersByTime(TOAST_MS)
    })
    expect(eurotunnel.sync.acknowledgeSynced).toHaveBeenCalledTimes(1)
    rerender(state({ lastSyncedCount: 1 }))
    expect(screen.getByText('🌊 Ta session est arrivée chez Surfrider')).toBeTruthy()
  })

  it('ouvre le quiz dans une fenêtre et le referme', () => {
    const eurotunnel = state({ quizOpen: true })
    renderLayer(eurotunnel)
    const dialog = screen.getByRole('dialog', { name: /Quiz Océan propre/ })
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    fireEvent.click(screen.getByRole('button', { name: 'Fermer le quiz' }))
    expect(eurotunnel.closeQuiz).toHaveBeenCalledTimes(1)
  })

  it('contient le panneau de démo', () => {
    renderLayer(state())
    expect(screen.getByRole('button', { name: /panneau de démo/ })).toBeTruthy()
  })
})
