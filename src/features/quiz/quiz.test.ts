import { describe, expect, it } from 'vitest'
import {
  answerQuestion,
  currentQuestion,
  drawWithoutRepetition,
  encouragement,
  isCorrect,
  isFinished,
  quizLanguages,
  seededRandom,
  startQuiz,
  type QuizQuestion,
} from './quiz'

function makeQuestion(id: string, correctIndex = 0): QuizQuestion {
  return {
    id,
    theme: 'dechets',
    emoji: '🐟',
    question: { fr: `Question ${id}`, en: `Question ${id}` },
    answers: [
      { fr: 'A', en: 'A' },
      { fr: 'B', en: 'B' },
    ],
    correctIndex,
    explanation: { fr: 'Parce que.', en: 'Because.' },
  }
}

describe('seededRandom', () => {
  it('donne la même suite pour la même graine', () => {
    const a = seededRandom(42)
    const b = seededRandom(42)
    expect([a(), a(), a()]).toEqual([b(), b(), b()])
  })

  it('donne des suites différentes pour deux graines', () => {
    expect(seededRandom(1)()).not.toBe(seededRandom(2)())
  })

  it('reste dans l’intervalle [0, 1)', () => {
    const random = seededRandom(7)
    for (let i = 0; i < 1000; i++) {
      const value = random()
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(1)
    }
  })
})

describe('drawWithoutRepetition', () => {
  const items = Array.from({ length: 20 }, (_, i) => i)

  it('tire le nombre demandé sans répétition', () => {
    const drawn = drawWithoutRepetition(items, 10, seededRandom(3))
    expect(drawn).toHaveLength(10)
    expect(new Set(drawn).size).toBe(10)
    for (const value of drawn) expect(items).toContain(value)
  })

  it('est reproductible avec une graine', () => {
    expect(drawWithoutRepetition(items, 5, seededRandom(9))).toEqual(
      drawWithoutRepetition(items, 5, seededRandom(9)),
    )
  })

  it('ne modifie pas la liste d’origine', () => {
    const copy = [...items]
    drawWithoutRepetition(items, 20, seededRandom(1))
    expect(items).toEqual(copy)
  })

  it('se limite à la taille de la liste', () => {
    expect(drawWithoutRepetition([1, 2, 3], 10, seededRandom(1)).sort()).toEqual([1, 2, 3])
    expect(drawWithoutRepetition([1, 2, 3], 0, seededRandom(1))).toEqual([])
  })

  it('refuse un nombre négatif ou non entier', () => {
    expect(() => drawWithoutRepetition(items, -1, seededRandom(1))).toThrow(RangeError)
    expect(() => drawWithoutRepetition(items, 1.5, seededRandom(1))).toThrow(RangeError)
  })
})

describe('partie de quiz', () => {
  const questions = [makeQuestion('q1', 0), makeQuestion('q2', 1), makeQuestion('q3', 0)]

  it('commence à la première question avec un score nul', () => {
    const state = startQuiz(questions)
    expect(currentQuestion(state)?.id).toBe('q1')
    expect(state.score).toBe(0)
    expect(isFinished(state)).toBe(false)
  })

  it('compte le score et la série de bonnes réponses', () => {
    let state = startQuiz(questions)
    state = answerQuestion(state, 0)
    expect(state).toMatchObject({ score: 1, streak: 1, bestStreak: 1, current: 1 })
    state = answerQuestion(state, 0)
    expect(state).toMatchObject({ score: 1, streak: 0, bestStreak: 1 })
    state = answerQuestion(state, 0)
    expect(state).toMatchObject({ score: 2, streak: 1, bestStreak: 1, answers: [0, 0, 0] })
    expect(isFinished(state)).toBe(true)
    expect(currentQuestion(state)).toBeUndefined()
  })

  it('garde la meilleure série', () => {
    let state = startQuiz(questions)
    state = answerQuestion(state, 0)
    state = answerQuestion(state, 1)
    expect(state.bestStreak).toBe(2)
  })

  it('ignore une réponse après la fin de la partie', () => {
    let state = startQuiz([makeQuestion('q1')])
    state = answerQuestion(state, 0)
    expect(answerQuestion(state, 0)).toBe(state)
  })

  it('reconnaît la bonne réponse', () => {
    expect(isCorrect(makeQuestion('q', 1), 1)).toBe(true)
    expect(isCorrect(makeQuestion('q', 1), 0)).toBe(false)
  })
})

describe('encouragement', () => {
  it('choisit un message selon la part de bonnes réponses', () => {
    expect(encouragement(10, 10)).toBe('perfect')
    expect(encouragement(7, 10)).toBe('great')
    expect(encouragement(4, 10)).toBe('good')
    expect(encouragement(3, 10)).toBe('tryAgain')
    expect(encouragement(0, 0)).toBe('tryAgain')
  })
})

describe('quizLanguages', () => {
  it('garde la même langue en mode classique', () => {
    expect(quizLanguages('classic', 'fr')).toEqual({ question: 'fr', answers: 'fr' })
  })

  it('croise les langues en mode défi bilingue', () => {
    expect(quizLanguages('bilingual', 'fr')).toEqual({ question: 'fr', answers: 'en' })
    expect(quizLanguages('bilingual', 'en')).toEqual({ question: 'en', answers: 'fr' })
  })
})
