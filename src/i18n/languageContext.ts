import { createContext } from 'react'
import type { Dictionary } from './fr'
import type { TranslationKey, TranslationParams } from './translate'

export type Language = 'fr' | 'en'

export type TranslateFn = (key: TranslationKey<Dictionary>, params?: TranslationParams) => string

export interface LanguageContextValue {
  lang: Language
  t: TranslateFn
  setLanguage: (lang: Language) => void
}

export const LanguageContext = createContext<LanguageContextValue | null>(null)
