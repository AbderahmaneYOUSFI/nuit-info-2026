import { act, render, renderHook, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { LanguageProvider } from './LanguageProvider'
import { useSetLanguage, useT } from './useT'

function wrapper(lang?: 'fr' | 'en') {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <LanguageProvider initialLanguage={lang}>{children}</LanguageProvider>
  }
}

afterEach(() => {
  document.documentElement.lang = ''
})

describe('LanguageProvider et useT', () => {
  it('parle français par défaut', () => {
    const { result } = renderHook(() => useT(), { wrapper: wrapper() })
    expect(result.current.lang).toBe('fr')
    expect(result.current.t('session.new')).toBe('Nouvelle session')
  })

  it('accepte une langue initiale', () => {
    const { result } = renderHook(() => useT(), { wrapper: wrapper('en') })
    expect(result.current.lang).toBe('en')
    expect(result.current.t('session.new')).toBe('New session')
  })

  it('met à jour la langue du document', () => {
    renderHook(() => useT(), { wrapper: wrapper('en') })
    expect(document.documentElement.lang).toBe('en')
  })

  it('bascule de langue avec useSetLanguage', () => {
    const { result } = renderHook(() => ({ ...useT(), setLanguage: useSetLanguage() }), {
      wrapper: wrapper(),
    })
    act(() => result.current.setLanguage('en'))
    expect(result.current.lang).toBe('en')
    expect(result.current.t('app.tagline')).toBe('Your sessions, the ocean’s health.')
    expect(document.documentElement.lang).toBe('en')

    act(() => result.current.setLanguage('fr'))
    expect(result.current.t('app.tagline')).toBe('Tes sessions, la santé de l’océan.')
    expect(document.documentElement.lang).toBe('fr')
  })

  it('rend les textes traduits dans un composant', () => {
    function Titre() {
      const { t } = useT()
      return <h2>{t('session.duration')}</h2>
    }
    render(
      <LanguageProvider>
        <Titre />
      </LanguageProvider>,
    )
    expect(screen.getByRole('heading')).toHaveTextContent('Durée de la session')
  })

  it('refuse d’être utilisé hors du provider', () => {
    expect(() => renderHook(() => useT())).toThrow(/LanguageProvider/)
    expect(() => renderHook(() => useSetLanguage())).toThrow(/LanguageProvider/)
  })
})
