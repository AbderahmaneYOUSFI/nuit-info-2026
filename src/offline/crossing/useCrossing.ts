import { useCallback, useEffect, useRef, useState } from 'react'
import { REMOUS_CLASS, REMOUS_MS, applyEffect } from './applyEffect'
import {
  CROSSING_DURATION_MIN,
  DEMO_SPEEDUP,
  crossingProgress,
  crossingScenario,
  elapsedToMinutes,
  eventEffect,
  reachedStepCount,
  type CrossingEvent,
  type CrossingLanguage,
  type CrossingStep,
  type Direction,
} from './events'

/** Intervalle de mise à jour de la traversée simulée. */
export const TICK_MS = 250

export interface UseCrossingOptions {
  setLanguage: (lang: CrossingLanguage) => void
  /** Appelé à la pause en famille pour ouvrir le quiz. */
  openQuiz?: () => void
  /** Facteur d'accélération (30 par défaut : 35 minutes en 70 secondes). */
  speedup?: number
}

export interface CrossingState {
  running: boolean
  direction: Direction
  /** Minute courante de la traversée. */
  minute: number
  /** Avancement entre 0 et 1. */
  progress: number
  /** Dernier événement survenu, pour afficher un message. */
  lastEvent: CrossingEvent | null
  /** Vrai pendant les 2 s de remous (la vague s'agite). */
  remous: boolean
}

export interface CrossingControls extends CrossingState {
  start: (direction?: Direction) => void
  stop: () => void
  /** Déclenche un événement à la main (panneau de démo). */
  trigger: (event: CrossingEvent) => void
}

/**
 * Déroule la traversée simulée et applique les effets de chaque événement :
 * thème sombre dans le tunnel, langue, remous et ouverture du quiz.
 */
export function useCrossing({ setLanguage, openQuiz, speedup = DEMO_SPEEDUP }: UseCrossingOptions): CrossingControls {
  const [running, setRunning] = useState(false)
  const [direction, setDirection] = useState<Direction>('fr-to-uk')
  const [minute, setMinute] = useState(0)
  const [lastEvent, setLastEvent] = useState<CrossingEvent | null>(null)
  const [remous, setRemous] = useState(false)

  const intervalRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined)
  const remousRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const targetsRef = useRef({ setLanguage, openQuiz })
  useEffect(() => {
    targetsRef.current = { setLanguage, openQuiz }
  }, [setLanguage, openQuiz])

  const endRemous = useCallback(() => {
    clearTimeout(remousRef.current)
    remousRef.current = undefined
    document.body.classList.remove(REMOUS_CLASS)
  }, [])

  const trigger = useCallback(
    (event: CrossingEvent) => {
      const effect = eventEffect(event)
      applyEffect(effect, { root: document.documentElement, ...targetsRef.current })
      if (effect.shake) {
        endRemous()
        document.body.classList.add(REMOUS_CLASS)
        setRemous(true)
        remousRef.current = setTimeout(() => {
          endRemous()
          setRemous(false)
        }, REMOUS_MS)
      }
      setLastEvent(event)
    },
    [endRemous],
  )

  const stop = useCallback(() => {
    clearInterval(intervalRef.current)
    intervalRef.current = undefined
    setRunning(false)
  }, [])

  const start = useCallback(
    (nextDirection: Direction = 'fr-to-uk') => {
      clearInterval(intervalRef.current)
      const scenario: readonly CrossingStep[] = crossingScenario(nextDirection)
      const startedAt = Date.now()
      let fired = 0

      const tick = () => {
        const current = Math.min(CROSSING_DURATION_MIN, elapsedToMinutes(Date.now() - startedAt, speedup))
        const reached = reachedStepCount(scenario, current)
        for (; fired < reached; fired++) trigger(scenario[fired].event)
        setMinute(current)
        if (current >= CROSSING_DURATION_MIN) stop()
      }

      setDirection(nextDirection)
      setRunning(true)
      tick()
      intervalRef.current = setInterval(tick, TICK_MS)
    },
    [speedup, stop, trigger],
  )

  useEffect(
    () => () => {
      clearInterval(intervalRef.current)
      endRemous()
    },
    [endRemous],
  )

  return { running, direction, minute, progress: crossingProgress(minute), lastEvent, remous, start, stop, trigger }
}
