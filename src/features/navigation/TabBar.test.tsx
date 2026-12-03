import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import type { Language } from '../../i18n/languageContext'
import { SCREENS, type Screen } from './screens'
import { TabBar } from './TabBar'

function renderTabs(current: Screen = 'session', lang: Language = 'fr') {
  const onChange = vi.fn()
  render(
    <LanguageProvider initialLanguage={lang}>
      <TabBar current={current} onChange={onChange} />
    </LanguageProvider>,
  )
  return onChange
}

describe('TabBar', () => {
  it('propose un onglet par écran dans une navigation nommée', () => {
    renderTabs()
    const nav = screen.getByRole('navigation', { name: 'Navigation principale' })
    expect(nav.querySelectorAll('button')).toHaveLength(SCREENS.length)
  })

  it('marque l’écran courant', () => {
    renderTabs('history')
    expect(screen.getByRole('button', { name: /Historique/ }).getAttribute('aria-current')).toBe('page')
    expect(screen.getByRole('button', { name: /Saisie/ }).getAttribute('aria-current')).toBeNull()
  })

  it('change d’écran au clic', () => {
    const onChange = renderTabs()
    fireEvent.click(screen.getByRole('button', { name: /Badges/ }))
    fireEvent.click(screen.getByRole('button', { name: /Surfrider/ }))
    expect(onChange.mock.calls).toEqual([['badges'], ['surfrider']])
  })

  it('s’affiche en anglais', () => {
    renderTabs('spot', 'en')
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeTruthy()
    expect(screen.getByRole('button', { name: /History/ })).toBeTruthy()
  })
})
