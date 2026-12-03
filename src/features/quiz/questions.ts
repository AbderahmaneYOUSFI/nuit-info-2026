import data from './questions.json'
import type { QuizQuestion, QuizTheme } from './quiz'

/**
 * Questions du quiz « Océan propre », pour les enfants, en français et en anglais.
 * Les données vivent dans `questions.json` (mis en cache avec le build) ;
 * ce module vérifie leur forme au chargement. Les durées de dégradation sont
 * des ordres de grandeur couramment cités par les associations de protection de l'océan.
 */

const THEMES: readonly string[] = ['dechets', 'plage', 'animaux', 'surfrider'] satisfies QuizTheme[]

function isTheme(value: string): value is QuizTheme {
  return THEMES.includes(value)
}

type RawQuestion = (typeof data)[number]

/** Vérifie une question brute du JSON ; une donnée invalide fait échouer le chargement. */
export function parseQuestion(raw: RawQuestion): QuizQuestion {
  const { theme, correctIndex, answers } = raw
  if (!isTheme(theme)) throw new TypeError(`Thème inconnu : ${theme} (${raw.id})`)
  if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= answers.length) {
    throw new RangeError(`Bonne réponse hors limites : ${raw.id}`)
  }
  return { ...raw, theme }
}

export const QUESTIONS: readonly QuizQuestion[] = data.map(parseQuestion)
