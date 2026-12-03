import { describe, expect, it } from 'vitest'
import {
  CROSSING_DURATION_MIN,
  DEMO_SPEEDUP,
  crossingProgress,
  crossingScenario,
  departureLanguage,
  elapsedToMinutes,
  eventEffect,
  minutesToElapsedMs,
  reachedStepCount,
} from './events'

describe('crossingScenario', () => {
  it('enchaîne les étapes de Coquelles à Folkestone sur 35 minutes', () => {
    const scenario = crossingScenario('fr-to-uk')
    expect(scenario.map((s) => s.event.type)).toEqual([
      'departure',
      'tunnelEnter',
      'remous',
      'familyBreak',
      'remous',
      'ukBorder',
      'tunnelExit',
      'arrival',
    ])
    expect(scenario[0].event).toEqual({ type: 'departure', from: 'coquelles' })
    expect(scenario.at(-1)).toEqual({ at: CROSSING_DURATION_MIN, event: { type: 'arrival', to: 'folkestone' } })
  })

  it('garde les étapes triées par minute, entre 0 et 35', () => {
    for (const direction of ['fr-to-uk', 'uk-to-fr'] as const) {
      const minutes = crossingScenario(direction).map((s) => s.at)
      expect(minutes).toEqual([...minutes].sort((a, b) => a - b))
      expect(minutes[0]).toBe(0)
      expect(Math.max(...minutes)).toBe(CROSSING_DURATION_MIN)
    }
  })

  it('inverse les terminaux et les langues dans le trajet retour', () => {
    const scenario = crossingScenario('uk-to-fr')
    const types = scenario.map((s) => s.event.type)
    expect(scenario[0].event).toEqual({ type: 'departure', from: 'folkestone' })
    expect(scenario.at(-1)?.event).toEqual({ type: 'arrival', to: 'coquelles' })
    expect(types).toContain('franceReturn')
    expect(types).not.toContain('ukBorder')
  })
})

describe('departureLanguage', () => {
  it('part en français de Coquelles et en anglais de Folkestone', () => {
    expect(departureLanguage('coquelles')).toBe('fr')
    expect(departureLanguage('folkestone')).toBe('en')
  })
})

describe('eventEffect', () => {
  it('associe chaque événement à son effet sur l’interface', () => {
    expect(eventEffect({ type: 'departure', from: 'coquelles' })).toEqual({ lang: 'fr', theme: 'light' })
    expect(eventEffect({ type: 'departure', from: 'folkestone' })).toEqual({ lang: 'en', theme: 'light' })
    expect(eventEffect({ type: 'tunnelEnter' })).toEqual({ theme: 'dark' })
    expect(eventEffect({ type: 'remous' })).toEqual({ shake: true })
    expect(eventEffect({ type: 'ukBorder' })).toEqual({ lang: 'en' })
    expect(eventEffect({ type: 'franceReturn' })).toEqual({ lang: 'fr' })
    expect(eventEffect({ type: 'familyBreak' })).toEqual({ openQuiz: true })
    expect(eventEffect({ type: 'tunnelExit' })).toEqual({ theme: 'light' })
    expect(eventEffect({ type: 'arrival', to: 'folkestone' })).toEqual({})
  })
})

describe('conversion du temps', () => {
  it('joue les 35 minutes en 70 secondes avec l’accélération de démo', () => {
    expect(DEMO_SPEEDUP).toBe(30)
    expect(minutesToElapsedMs(CROSSING_DURATION_MIN)).toBe(70_000)
    expect(elapsedToMinutes(70_000)).toBe(CROSSING_DURATION_MIN)
  })

  it('reste en temps réel avec une accélération de 1', () => {
    expect(minutesToElapsedMs(2, 1)).toBe(120_000)
    expect(elapsedToMinutes(120_000, 1)).toBe(2)
  })

  it('ramène un temps négatif à 0', () => {
    expect(elapsedToMinutes(-500)).toBe(0)
  })

  it('refuse une accélération nulle ou négative', () => {
    expect(() => elapsedToMinutes(1000, 0)).toThrow(RangeError)
    expect(() => minutesToElapsedMs(1, -2)).toThrow(RangeError)
  })
})

describe('reachedStepCount', () => {
  const scenario = crossingScenario('fr-to-uk')

  it('compte les étapes atteintes à une minute donnée', () => {
    expect(reachedStepCount(scenario, 0)).toBe(1)
    expect(reachedStepCount(scenario, 2.9)).toBe(1)
    expect(reachedStepCount(scenario, 3)).toBe(2)
    expect(reachedStepCount(scenario, CROSSING_DURATION_MIN)).toBe(scenario.length)
  })

  it('renvoie 0 avant le départ', () => {
    expect(reachedStepCount(scenario, -1)).toBe(0)
  })
})

describe('crossingProgress', () => {
  it('donne l’avancement entre 0 et 1', () => {
    expect(crossingProgress(0)).toBe(0)
    expect(crossingProgress(17.5)).toBe(0.5)
    expect(crossingProgress(50)).toBe(1)
    expect(crossingProgress(-3)).toBe(0)
  })
})
