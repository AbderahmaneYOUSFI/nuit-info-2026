import { describe, expect, it } from 'vitest'
import { QUESTIONS } from './questions'

describe('QUESTIONS', () => {
  it('propose une vingtaine de questions', () => {
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(18)
  })

  it('a des identifiants uniques', () => {
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length)
  })

  it('couvre les quatre thèmes', () => {
    expect(new Set(QUESTIONS.map((q) => q.theme))).toEqual(
      new Set(['dechets', 'plage', 'animaux', 'surfrider']),
    )
  })

  it.each(QUESTIONS.map((q) => [q.id, q] as const))('« %s » est complète en français et en anglais', (_, q) => {
    expect(q.answers.length).toBeGreaterThanOrEqual(2)
    expect(q.correctIndex).toBeGreaterThanOrEqual(0)
    expect(q.correctIndex).toBeLessThan(q.answers.length)
    for (const text of [q.question, q.explanation, ...q.answers]) {
      expect(text.fr.trim()).not.toBe('')
      expect(text.en.trim()).not.toBe('')
    }
  })

  it('ne place pas toujours la bonne réponse au même endroit', () => {
    expect(new Set(QUESTIONS.map((q) => q.correctIndex)).size).toBeGreaterThan(1)
  })
})
