import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import type { Language } from '../../i18n/languageContext'
import { QuizGame } from './QuizGame'
import { seededRandom, type QuizQuestion } from './quiz'

const QUESTIONS: QuizQuestion[] = [
  {
    id: 'tortue',
    theme: 'animaux',
    emoji: '🐢',
    question: { fr: 'Que mange la tortue ?', en: 'What does the turtle eat?' },
    answers: [
      { fr: 'Des méduses', en: 'Jellyfish' },
      { fr: 'Des frites', en: 'Chips' },
    ],
    correctIndex: 0,
    explanation: { fr: 'Elle adore les méduses.', en: 'It loves jellyfish.' },
  },
  {
    id: 'gourde',
    theme: 'plage',
    emoji: '🥤',
    question: { fr: 'Pour boire, on prend ?', en: 'To drink, you bring?' },
    answers: [
      { fr: 'Des pailles', en: 'Straws' },
      { fr: 'Une gourde', en: 'A bottle' },
    ],
    correctIndex: 1,
    explanation: { fr: 'Zéro déchet.', en: 'Zero waste.' },
  },
]

function renderQuiz(lang: Language = 'fr', onClose?: () => void) {
  return render(
    <LanguageProvider initialLanguage={lang}>
      <QuizGame questions={QUESTIONS} questionCount={2} random={seededRandom(1)} onClose={onClose} />
    </LanguageProvider>,
  )
}

function click(name: string | RegExp) {
  fireEvent.click(screen.getByRole('button', { name }))
}

/** Répond juste à la question affichée, quelle qu'elle soit. */
function answerCorrectly() {
  const question = QUESTIONS.find((q) => screen.queryByText(q.question.fr) ?? screen.queryByText(q.question.en))
  if (!question) throw new Error('Aucune question affichée')
  const answer = question.answers[question.correctIndex]
  click(screen.queryByRole('button', { name: answer.fr }) ? answer.fr : answer.en)
}

function answerWrongly() {
  const question = QUESTIONS.find((q) => screen.queryByText(q.question.fr))
  if (!question) throw new Error('Aucune question affichée')
  click(question.answers[1 - question.correctIndex].fr)
}

describe('QuizGame', () => {
  it('présente le quiz et ses deux modes', () => {
    renderQuiz()
    expect(screen.getByRole('heading', { name: /Quiz Océan propre/ })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Classique' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: /Défi bilingue/ }).getAttribute('aria-pressed')).toBe('false')
  })

  it('félicite une bonne réponse et donne l’explication', () => {
    renderQuiz()
    click(/C’est parti/)
    expect(screen.getByText('Question 1 sur 2')).toBeTruthy()
    answerCorrectly()
    expect(screen.getByRole('status').textContent).toContain('Bien joué')
    expect(screen.getByText('Score : 1')).toBeTruthy()
    expect(screen.getAllByRole('button').filter((b) => b.hasAttribute('data-result'))).toHaveLength(1)
  })

  it('montre la bonne réponse après une erreur', () => {
    renderQuiz()
    click(/C’est parti/)
    answerWrongly()
    expect(screen.getByRole('status').textContent).toMatch(/Raté ! La bonne réponse : (Des méduses|Une gourde)/)
    expect(document.querySelector('[data-result="wrong"]')).not.toBeNull()
    expect(document.querySelector('[data-result="correct"]')).not.toBeNull()
  })

  it('va jusqu’au score final et propose de rejouer', () => {
    renderQuiz()
    click(/C’est parti/)
    answerCorrectly()
    click(/Question suivante/)
    expect(screen.getByText('Question 2 sur 2')).toBeTruthy()
    answerCorrectly()
    expect(screen.getByText(/Série : 2/)).toBeTruthy()
    click(/Voir mon score/)
    expect(screen.getByText('2 sur 2 bonnes réponses')).toBeTruthy()
    expect(screen.getByText(/Sans faute/)).toBeTruthy()
    expect(screen.getByText(/Meilleure série : 2/)).toBeTruthy()
    click(/Rejouer/)
    expect(screen.getByText('Question 1 sur 2')).toBeTruthy()
  })

  it('pose la question en français et les réponses en anglais en défi bilingue', () => {
    renderQuiz()
    click(/Défi bilingue/)
    expect(screen.getByText(/réponses en anglais/)).toBeTruthy()
    click(/C’est parti/)
    const question = QUESTIONS.find((q) => screen.queryByText(q.question.fr))
    expect(question).toBeDefined()
    expect(screen.getByRole('button', { name: question?.answers[0].en })).toBeTruthy()
    answerCorrectly()
    expect(screen.getByText(question?.explanation.fr ?? '')).toBeTruthy()
  })

  it('s’affiche en anglais quand l’interface est en anglais', () => {
    renderQuiz('en')
    expect(screen.getByRole('heading', { name: /Clean Ocean Quiz/ })).toBeTruthy()
    click(/Let’s go/)
    expect(screen.getByText('Question 1 of 2')).toBeTruthy()
  })

  it('se ferme avec le bouton dédié', () => {
    const onClose = vi.fn()
    renderQuiz('fr', onClose)
    click('Fermer le quiz')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('n’affiche pas de bouton de fermeture sans onClose', () => {
    renderQuiz()
    expect(screen.queryByRole('button', { name: 'Fermer le quiz' })).toBeNull()
  })
})
