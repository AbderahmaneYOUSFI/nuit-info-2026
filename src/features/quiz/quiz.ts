/**
 * Logique pure du quiz familial « Océan propre » : tirage sans répétition,
 * score, série de bonnes réponses et langues du mode défi bilingue.
 */

export type QuizLanguage = 'fr' | 'en'

export type LocalizedText = Record<QuizLanguage, string>

export type QuizTheme = 'dechets' | 'plage' | 'animaux' | 'surfrider'

export interface QuizQuestion {
  id: string
  theme: QuizTheme
  emoji: string
  question: LocalizedText
  answers: readonly LocalizedText[]
  correctIndex: number
  explanation: LocalizedText
}

/** Générateur pseudo-aléatoire : renvoie un nombre dans [0, 1). */
export type Random = () => number

/**
 * Générateur déterministe (mulberry32) : la même graine donne toujours le même tirage,
 * ce qui rend le quiz testable. Ce n'est pas un usage cryptographique.
 */
export function seededRandom(seed: number): Random {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296
  }
}

/** Tire `count` éléments distincts (mélange de Fisher-Yates), sans modifier la liste d'origine. */
export function drawWithoutRepetition<T>(items: readonly T[], count: number, random: Random): T[] {
  if (!Number.isInteger(count) || count < 0) {
    throw new RangeError(`Nombre de questions invalide : ${count}`)
  }
  const pool = [...items]
  const size = Math.min(count, pool.length)
  for (let i = 0; i < size; i++) {
    const j = i + Math.floor(random() * (pool.length - i))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, size)
}

export interface QuizState {
  questions: readonly QuizQuestion[]
  /** Index de la question en cours (égal au nombre de questions quand la partie est finie). */
  current: number
  score: number
  streak: number
  bestStreak: number
  /** Réponse donnée à chaque question déjà jouée. */
  answers: readonly number[]
}

export function startQuiz(questions: readonly QuizQuestion[]): QuizState {
  return { questions, current: 0, score: 0, streak: 0, bestStreak: 0, answers: [] }
}

export function currentQuestion(state: QuizState): QuizQuestion | undefined {
  return state.questions[state.current]
}

export function isFinished(state: QuizState): boolean {
  return state.current >= state.questions.length
}

export function isCorrect(question: QuizQuestion, choice: number): boolean {
  return question.correctIndex === choice
}

/** Enregistre une réponse et passe à la question suivante. Sans effet si la partie est finie. */
export function answerQuestion(state: QuizState, choice: number): QuizState {
  const question = currentQuestion(state)
  if (!question) return state
  const correct = isCorrect(question, choice)
  const streak = correct ? state.streak + 1 : 0
  return {
    ...state,
    current: state.current + 1,
    score: state.score + (correct ? 1 : 0),
    streak,
    bestStreak: Math.max(state.bestStreak, streak),
    answers: [...state.answers, choice],
  }
}

export type Encouragement = 'perfect' | 'great' | 'good' | 'tryAgain'

/** Message de fin selon la part de bonnes réponses. */
export function encouragement(score: number, total: number): Encouragement {
  if (total <= 0) return 'tryAgain'
  const ratio = score / total
  if (ratio === 1) return 'perfect'
  if (ratio >= 0.7) return 'great'
  if (ratio >= 0.4) return 'good'
  return 'tryAgain'
}

export type QuizMode = 'classic' | 'bilingual'

export interface QuizLanguages {
  question: QuizLanguage
  answers: QuizLanguage
}

/** En mode défi bilingue, la question s'affiche dans une langue et les réponses dans l'autre. */
export function quizLanguages(mode: QuizMode, lang: QuizLanguage): QuizLanguages {
  if (mode === 'classic') return { question: lang, answers: lang }
  return { question: lang, answers: lang === 'fr' ? 'en' : 'fr' }
}
