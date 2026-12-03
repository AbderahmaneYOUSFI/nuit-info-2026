import { useContext } from 'react'
import { LanguageContext, type LanguageContextValue } from './languageContext'

function useLanguageContext(hook: string): LanguageContextValue {
  const value = useContext(LanguageContext)
  if (!value) {
    throw new Error(`${hook} doit être utilisé à l’intérieur d’un <LanguageProvider>.`)
  }
  return value
}

/** Fonction de traduction et langue courante. */
export function useT(): Pick<LanguageContextValue, 't' | 'lang'> {
  const { t, lang } = useLanguageContext('useT')
  return { t, lang }
}

/** Change la langue de toute l'interface (et `<html lang>`). */
export function useSetLanguage(): LanguageContextValue['setLanguage'] {
  return useLanguageContext('useSetLanguage').setLanguage
}
