import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { LanguageProvider } from './i18n/LanguageProvider'
import type { Language } from './i18n/languageContext'

function renderApp(lang?: Language) {
  return render(
    <LanguageProvider initialLanguage={lang}>
      <App />
    </LanguageProvider>,
  )
}

function fillValidSession() {
  fireEvent.change(screen.getByLabelText('Ville'), { target: { value: 'Biarritz' } })
  fireEvent.change(screen.getByLabelText('Spot'), { target: { value: 'Côte des Basques' } })
  fireEvent.change(screen.getByLabelText('Entrée dans l’eau'), { target: { value: '09:00' } })
  fireEvent.change(screen.getByLabelText('Sortie de l’eau'), { target: { value: '10:30' } })
}

// Le ping réseau du bandeau ne doit jamais sortir de jsdom : il ne répond pas
// pendant les tests, le bandeau reste donc caché tant que le navigateur se dit en ligne.
beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => {})))
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('App', () => {
  it('affiche l’en-tête et le formulaire en français par défaut', () => {
    renderApp()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Surf Tracker')
    expect(screen.getByText('Tes sessions, la santé de l’océan.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Nouvelle session' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Valider ma session/ })).toBeInTheDocument()
  })

  it('affiche les textes en anglais quand la langue est en', () => {
    renderApp('en')
    expect(screen.getByRole('heading', { name: 'New session' })).toBeInTheDocument()
    expect(screen.getByLabelText('Into the water')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Log my session/ })).toBeInTheDocument()
  })

  it('compte les sessions enregistrées et fait éclabousser la vague', () => {
    vi.useFakeTimers()
    const { container } = renderApp()
    expect(screen.queryByText(/Sessions enregistrées/)).not.toBeInTheDocument()

    fillValidSession()
    fireEvent.click(screen.getByRole('button', { name: /Valider ma session/ }))

    expect(screen.getByText('Sessions enregistrées cette fois-ci : 1')).toBeInTheDocument()
    expect(container.querySelector('.wave')).toHaveAttribute('data-splash', 'true')

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(container.querySelector('.wave')).toHaveAttribute('data-splash', 'false')
    vi.useRealTimers()
  })

  it('passe en mode tunnel et en anglais depuis le panneau de démo 🚆', () => {
    renderApp()
    fireEvent.click(screen.getByRole('button', { name: /Ouvrir le panneau de démo/ }))
    fireEvent.click(screen.getByRole('button', { name: '🟣 Tunnel' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    fireEvent.click(screen.getByRole('button', { name: '🇬🇧 Contrôle UK' }))
    expect(screen.getByRole('heading', { name: 'New session' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '🇫🇷 Back to France' }))
    expect(screen.getByRole('heading', { name: 'Nouvelle session' })).toBeInTheDocument()
    delete document.documentElement.dataset.theme
  })

  it('agite la vague pendant les remous et ouvre le quiz à la pause en famille', () => {
    vi.useFakeTimers()
    const { container } = renderApp()
    fireEvent.click(screen.getByRole('button', { name: /Ouvrir le panneau de démo/ }))
    fireEvent.click(screen.getByRole('button', { name: '🌊 Remous' }))
    expect(document.body.classList.contains('remous')).toBe(true)
    expect(container.querySelector('.wave')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '🎲 Pause en famille' }))
    expect(screen.getByRole('dialog', { name: /Quiz Océan propre/ })).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(document.body.classList.contains('remous')).toBe(false)
    vi.useRealTimers()
  })

  it('navigue entre la saisie, le spot, l’historique, les badges et Surfrider', () => {
    renderApp()
    fireEvent.click(screen.getByRole('button', { name: /Spot/ }))
    expect(screen.getByText(/Données de démonstration/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Historique/ }))
    expect(screen.getByText(/Pas encore de session/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Badges/ }))
    expect(screen.getByRole('heading', { name: /Mes badges/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Surfrider/ }))
    expect(screen.getByRole('heading', { name: /Côté Surfrider/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Saisie/ }))
    expect(screen.getByRole('heading', { name: 'Nouvelle session' })).toBeInTheDocument()
  })

  it('affiche une session saisie dans l’historique', async () => {
    renderApp()
    fillValidSession()
    fireEvent.click(screen.getByRole('button', { name: /Valider ma session/ }))
    fireEvent.click(screen.getByRole('button', { name: /Historique/ }))
    expect(await screen.findByRole('heading', { name: 'Côte des Basques' })).toBeInTheDocument()
  })

  it('affiche le bandeau hors connexion quand le réseau tombe', () => {
    renderApp()
    act(() => {
      window.dispatchEvent(new Event('offline'))
    })
    const banner = screen.getByText('Hors connexion').closest('[role="status"]')
    expect(banner).toHaveTextContent('L’app continue de marcher')
  })
})
