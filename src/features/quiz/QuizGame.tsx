import { motion } from 'motion/react'
import { useState } from 'react'
import { useT } from '../../i18n/useT'
import { doux, rebond } from '../../styles/motion'
import { Bubbles } from '../../ui/Bubbles'
import { Icon } from '../../ui/Icon'
import { PrimaryButton } from '../../ui/PrimaryButton'
import { Shake } from '../../ui/Shake'
import { QUESTIONS } from './questions'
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
  type QuizMode,
  type QuizQuestion,
  type QuizState,
  type Random,
} from './quiz'
import './QuizGame.css'

export const QUESTIONS_PER_GAME = 8

interface QuizGameProps {
  /** Générateur injectable pour rendre le tirage prévisible en test. */
  random?: Random
  questions?: readonly QuizQuestion[]
  questionCount?: number
  onClose?: () => void
}

type Phase = 'intro' | 'question' | 'feedback' | 'end'

const MODES: readonly QuizMode[] = ['classic', 'bilingual']

/** Quiz familial « Océan propre » : jouable hors connexion, en mode classique ou défi bilingue. */
export function QuizGame({
  random,
  questions = QUESTIONS,
  questionCount = QUESTIONS_PER_GAME,
  onClose,
}: QuizGameProps) {
  const { t, lang } = useT()
  const [rng] = useState<Random>(() => random ?? seededRandom(Date.now()))
  const [mode, setMode] = useState<QuizMode>('classic')
  const [phase, setPhase] = useState<Phase>('intro')
  const [state, setState] = useState<QuizState>(() => startQuiz([]))
  const [lastChoice, setLastChoice] = useState<number | null>(null)
  const [cheers, setCheers] = useState(0)
  const [misses, setMisses] = useState(0)

  const languages = quizLanguages(mode, lang)
  const question = phase === 'feedback' ? state.questions[state.current - 1] : currentQuestion(state)
  const total = state.questions.length

  const start = () => {
    setState(startQuiz(drawWithoutRepetition(questions, questionCount, rng)))
    setLastChoice(null)
    setPhase('question')
  }

  // Les réponses ne sont cliquables que pendant une question : `asked` est la question affichée.
  const choose = (asked: QuizQuestion, choice: number) => {
    if (isCorrect(asked, choice)) setCheers((n) => n + 1)
    else setMisses((n) => n + 1)
    setLastChoice(choice)
    setState(answerQuestion(state, choice))
    setPhase('feedback')
  }

  const next = () => setPhase(isFinished(state) ? 'end' : 'question')

  return (
    <section className="quiz" aria-labelledby="quiz-title">
      <header className="quiz__header">
        <h2 id="quiz-title" className="quiz__title">
          {t('quiz.title')}
        </h2>
        {onClose && (
          <button type="button" className="quiz__close" onClick={onClose} aria-label={t('quiz.close')}>
            <Icon name="close" />
          </button>
        )}
      </header>

        <motion.div
          key={phase === 'end' ? 'end' : `${phase}-${state.current}`}
          className="quiz__body"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={doux}
        >
          {phase === 'intro' && (
            <>
              <p className="quiz__intro">{t('quiz.intro')}</p>
              <fieldset className="quiz__modes">
                <legend>{t('quiz.modeLegend')}</legend>
                {MODES.map((value) => (
                  <button
                    key={value}
                    type="button"
                    className="quiz__mode"
                    aria-pressed={mode === value}
                    onClick={() => setMode(value)}
                  >
                    {t(`quiz.modes.${value}`)}
                  </button>
                ))}
              </fieldset>
              {mode === 'bilingual' && <p className="quiz__hint">{t('quiz.bilingualHint')}</p>}
              <PrimaryButton onClick={start}>{t('quiz.start')}</PrimaryButton>
            </>
          )}

          {(phase === 'question' || phase === 'feedback') && question && (
            <>
              <p className="quiz__progress">
                <span>{t('quiz.progress', { current: phase === 'feedback' ? state.current : state.current + 1, total })}</span>
                <span>{t('quiz.score', { score: state.score })}</span>
                {state.streak > 1 && <span>{t('quiz.streak', { streak: state.streak })}</span>}
              </p>
              <p className="quiz__question" lang={languages.question}>
                <span className="quiz__theme">
                  <Icon name={`quiz-${question.theme}`} size={32} />
                </span>
                {question.question[languages.question]}
              </p>
              <Shake trigger={misses} className="quiz__answers">
                {question.answers.map((answer, index) => (
                  <button
                    key={answer.fr}
                    type="button"
                    className="quiz__answer"
                    lang={languages.answers}
                    disabled={phase === 'feedback'}
                    data-result={
                      phase === 'feedback' && index === question.correctIndex
                        ? 'correct'
                        : phase === 'feedback' && index === lastChoice
                          ? 'wrong'
                          : undefined
                    }
                    onClick={() => choose(question, index)}
                  >
                    {answer[languages.answers]}
                  </button>
                ))}
              </Shake>
              {phase === 'feedback' && (
                <Feedback
                  correct={lastChoice === question.correctIndex}
                  answer={question.answers[question.correctIndex][languages.answers]}
                  explanation={question.explanation[languages.question]}
                  explanationLang={languages.question}
                  last={isFinished(state)}
                  onNext={next}
                />
              )}
            </>
          )}

          {phase === 'end' && (
            <div className="quiz__end">
              <motion.p
                className="quiz__result"
                initial={{ scale: 0.6, rotate: -8 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={rebond}
              >
                {t('quiz.result', { score: state.score, total })}
              </motion.p>
              <p>{t(`quiz.encouragement.${encouragement(state.score, total)}`)}</p>
              <p>{t('quiz.bestStreak', { streak: state.bestStreak })}</p>
              <PrimaryButton onClick={start}>{t('quiz.replay')}</PrimaryButton>
            </div>
          )}
        </motion.div>
      <Bubbles burst={cheers} />
    </section>
  )
}

interface FeedbackProps {
  correct: boolean
  answer: string
  explanation: string
  explanationLang: string
  last: boolean
  onNext: () => void
}

function Feedback({ correct, answer, explanation, explanationLang, last, onNext }: FeedbackProps) {
  const { t } = useT()
  return (
    <div className="quiz__feedback" data-correct={correct}>
      <motion.p
        role="status"
        className="quiz__verdict"
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        transition={rebond}
      >
        {correct ? t('quiz.correct') : t('quiz.wrong', { answer })}
      </motion.p>
      <p className="quiz__explanation" lang={explanationLang}>
        {explanation}
      </p>
      <PrimaryButton onClick={onNext}>{last ? t('quiz.finish') : t('quiz.next')}</PrimaryButton>
    </div>
  )
}
