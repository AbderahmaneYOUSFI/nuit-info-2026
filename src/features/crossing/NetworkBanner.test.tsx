import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import type { Language } from '../../i18n/languageContext'
import type { NetworkStatus } from '../../offline/networkStatus'
import { NetworkBanner } from './NetworkBanner'

function renderBanner(status: NetworkStatus, lang?: Language) {
  return render(
    <LanguageProvider initialLanguage={lang}>
      <NetworkBanner status={status} />
    </LanguageProvider>,
  )
}

describe('NetworkBanner', () => {
  it('ne montre rien quand on est en ligne', () => {
    renderBanner('online')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('annonce une connexion faible', () => {
    renderBanner('degraded')
    const banner = screen.getByRole('status')
    expect(banner).toHaveTextContent('Connexion faible')
    expect(banner).toHaveTextContent('Tes données restent sur ton téléphone.')
    expect(banner).toHaveAttribute('data-status', 'degraded')
  })

  it('annonce le mode hors connexion', () => {
    renderBanner('offline')
    const banner = screen.getByRole('status')
    expect(banner).toHaveTextContent('Hors connexion')
    expect(banner).toHaveTextContent('L’app continue de marcher')
    expect(banner).toHaveAttribute('data-status', 'offline')
  })

  it('affiche une icône cachée aux lecteurs d’écran', () => {
    renderBanner('offline')
    expect(screen.getByRole('status').querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('parle anglais quand la langue est en', () => {
    renderBanner('offline', 'en')
    expect(screen.getByRole('status')).toHaveTextContent('Offline')
    expect(screen.getByRole('status')).toHaveTextContent('The app keeps working')
  })

  it('apparaît quand le réseau tombe', () => {
    const { rerender } = renderBanner('online')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    rerender(
      <LanguageProvider>
        <NetworkBanner status="degraded" />
      </LanguageProvider>,
    )
    expect(screen.getByRole('status')).toHaveTextContent('Connexion faible')
  })
})
