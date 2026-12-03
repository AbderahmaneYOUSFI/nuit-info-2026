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

// Le ping réseau du bandeau ne doit jamais sortir de jsdom : il ne répond pas
// pendant les tests, le bandeau reste donc caché tant que le navigateur se dit en ligne.
beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => {})))
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('App', () => {
  it('affiche la durée calculée de la session', () => {
    renderApp()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Surf Tracker')
    expect(screen.getByRole('status')).toHaveTextContent('01:30')
  })

  it('met à jour la durée quand on change l’heure de sortie', () => {
    renderApp()
    fireEvent.change(screen.getByLabelText('Sortie de l’eau'), { target: { value: '11:00' } })
    expect(screen.getByRole('status')).toHaveTextContent('02:00')
  })

  it('affiche --:-- si une heure est vide', () => {
    renderApp()
    fireEvent.change(screen.getByLabelText('Entrée dans l’eau'), { target: { value: '' } })
    expect(screen.getByRole('status')).toHaveTextContent('--:--')
  })

  it('affiche les textes en français par défaut', () => {
    renderApp()
    expect(screen.getByText('Tes sessions, la santé de l’océan.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Nouvelle session')
    expect(screen.getByText('Durée de la session')).toBeInTheDocument()
  })

  it('affiche les textes en anglais quand la langue est en', () => {
    renderApp('en')
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('New session')
    expect(screen.getByLabelText('Into the water')).toBeInTheDocument()
    expect(screen.getByLabelText('Out of the water')).toBeInTheDocument()
    expect(screen.getByText('Session length')).toBeInTheDocument()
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
