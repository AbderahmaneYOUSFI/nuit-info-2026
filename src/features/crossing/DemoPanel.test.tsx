import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import type { CrossingControls } from '../../offline/crossing/useCrossing'
import type { NetworkStatus } from '../../offline/networkStatus'
import { DemoPanel } from './DemoPanel'

function fakeCrossing(overrides: Partial<CrossingControls> = {}): CrossingControls {
  return {
    running: false,
    direction: 'fr-to-uk',
    minute: 0,
    progress: 0,
    lastEvent: null,
    remous: false,
    start: vi.fn(),
    stop: vi.fn(),
    trigger: vi.fn(),
    ...overrides,
  }
}

function renderPanel(crossing = fakeCrossing(), forced?: NetworkStatus) {
  const onForceNetwork = vi.fn()
  render(
    <LanguageProvider>
      <DemoPanel crossing={crossing} forcedNetwork={forced} onForceNetwork={onForceNetwork} />
    </LanguageProvider>,
  )
  return { crossing, onForceNetwork }
}

function openPanel() {
  fireEvent.click(screen.getByRole('button', { name: 'Ouvrir le panneau de démo de la traversée' }))
}

describe('DemoPanel', () => {
  it('reste fermé derrière le bouton 🚆', () => {
    renderPanel()
    const toggle = screen.getByRole('button', { name: /Ouvrir le panneau/ })
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('heading', { name: /Traversée sous la Manche/ })).toBeNull()
  })

  it('s’ouvre puis se referme', () => {
    renderPanel()
    openPanel()
    expect(screen.getByRole('heading', { name: /Traversée sous la Manche/ })).toBeTruthy()
    expect(screen.getByText('Shuttle à quai')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Fermer le panneau de démo' }))
    expect(screen.queryByRole('heading', { name: /Traversée sous la Manche/ })).toBeNull()
  })

  it('lance la traversée dans les deux sens', () => {
    const { crossing } = renderPanel()
    openPanel()
    fireEvent.click(screen.getByRole('button', { name: 'Coquelles ➜ Folkestone' }))
    fireEvent.click(screen.getByRole('button', { name: 'Folkestone ➜ Coquelles' }))
    expect(crossing.start).toHaveBeenNthCalledWith(1, 'fr-to-uk')
    expect(crossing.start).toHaveBeenNthCalledWith(2, 'uk-to-fr')
  })

  it('affiche l’avancement et permet d’arrêter une traversée en cours', () => {
    const { crossing } = renderPanel(fakeCrossing({ running: true, minute: 12.6, progress: 0.36 }))
    openPanel()
    expect(screen.getByText('12 min sur 35')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Arrêter la traversée' }))
    expect(crossing.stop).toHaveBeenCalledTimes(1)
  })

  it('déclenche chaque événement à la main', () => {
    const { crossing } = renderPanel()
    openPanel()
    fireEvent.click(screen.getByRole('button', { name: '🟣 Tunnel' }))
    fireEvent.click(screen.getByRole('button', { name: '🌊 Remous' }))
    fireEvent.click(screen.getByRole('button', { name: '🎲 Pause en famille' }))
    expect(crossing.trigger).toHaveBeenNthCalledWith(1, { type: 'tunnelEnter' })
    expect(crossing.trigger).toHaveBeenNthCalledWith(2, { type: 'remous' })
    expect(crossing.trigger).toHaveBeenNthCalledWith(3, { type: 'familyBreak' })
  })

  it('force l’état du réseau ou revient aux signaux réels', () => {
    const { onForceNetwork } = renderPanel(fakeCrossing(), 'offline')
    openPanel()
    expect(screen.getByRole('button', { name: 'Hors connexion' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: 'Réel' }).getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(screen.getByRole('button', { name: 'Connexion faible' }))
    fireEvent.click(screen.getByRole('button', { name: 'En ligne' }))
    fireEvent.click(screen.getByRole('button', { name: 'Réel' }))
    expect(onForceNetwork.mock.calls).toEqual([['degraded'], ['online'], [undefined]])
  })
})
