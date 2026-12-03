import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { en } from './en'
import { fr, type Dictionary } from './fr'
import { LanguageContext, type Language, type TranslateFn } from './languageContext'
import { translate } from './translate'

const dictionaries: Record<Language, Dictionary> = { fr, en }

interface LanguageProviderProps {
  children: ReactNode
  /** Langue au premier rendu (français par défaut). */
  initialLanguage?: Language
}

export function LanguageProvider({ children, initialLanguage = 'fr' }: LanguageProviderProps) {
  const [lang, setLanguage] = useState<Language>(initialLanguage)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const t = useCallback<TranslateFn>(
    (key, params) => translate(dictionaries[lang], key, params),
    [lang],
  )

  const value = useMemo(() => ({ lang, t, setLanguage }), [lang, t])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
