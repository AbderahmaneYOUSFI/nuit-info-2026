import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { REMOUS_CLASS, REMOUS_MS, applyEffect, applyTheme } from './applyEffect'
import { minutesToElapsedMs } from './events'
import { useCrossing } from './useCrossing'

function setup(speedup = 30) {
  const setLanguage = vi.fn()
  const openQuiz = vi.fn()
  const hook = renderHook(() => useCrossing({ setLanguage, openQuiz, speedup }))
  return { ...hook, setLanguage, openQuiz }
}

function advanceToMinute(minute: number, speedup = 30) {
  act(() => {
    vi.advanceTimersByTime(minutesToElapsedMs(minute, speedup))
  })
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  delete document.documentElement.dataset.theme
  document.body.classList.remove(REMOUS_CLASS)
})

describe('applyTheme et applyEffect', () => {
  it('pose puis retire le thème sombre', () => {
    const root = document.createElement('html')
    applyTheme(root, 'dark')
    expect(root.dataset.theme).toBe('dark')
    applyTheme(root, 'light')
    expect(root.dataset.theme).toBeUndefined()
  })

  it('n’appelle rien pour un effet vide et tolère l’absence de quiz', () => {
    const setLanguage = vi.fn()
    const root = document.createElement('html')
    applyEffect({}, { root, setLanguage })
    applyEffect({ openQuiz: true }, { root, setLanguage })
    expect(setLanguage).not.toHaveBeenCalled()
    expect(root.dataset.theme).toBeUndefined()
  })
})

describe('useCrossing', () => {
  it('est à l’arrêt au départ', () => {
    const { result } = setup()
    expect(result.current).toMatchObject({ running: false, minute: 0, progress: 0, lastEvent: null, remous: false })
  })

  it('part de Coquelles en français et en thème clair', () => {
    const { result, setLanguage } = setup()
    act(() => result.current.start())
    expect(result.current.running).toBe(true)
    expect(result.current.direction).toBe('fr-to-uk')
    expect(result.current.lastEvent).toEqual({ type: 'departure', from: 'coquelles' })
    expect(setLanguage).toHaveBeenLastCalledWith('fr')
  })

  it('passe en thème sombre dans le tunnel', () => {
    const { result } = setup()
    act(() => result.current.start())
    advanceToMinute(3)
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(result.current.lastEvent).toEqual({ type: 'tunnelEnter' })
  })

  it('fait trembler l’écran 2 secondes pendant les remous', () => {
    const { result } = setup()
    act(() => result.current.start())
    advanceToMinute(9)
    expect(document.body.classList.contains(REMOUS_CLASS)).toBe(true)
    expect(result.current.remous).toBe(true)
    act(() => {
      vi.advanceTimersByTime(REMOUS_MS)
    })
    expect(document.body.classList.contains(REMOUS_CLASS)).toBe(false)
    expect(result.current.remous).toBe(false)
  })

  it('ouvre le quiz à la pause en famille puis passe en anglais au contrôle britannique', () => {
    const { result, openQuiz, setLanguage } = setup()
    act(() => result.current.start())
    advanceToMinute(14)
    expect(openQuiz).toHaveBeenCalledTimes(1)
    advanceToMinute(13)
    expect(setLanguage).toHaveBeenLastCalledWith('en')
  })

  it('termine la traversée à Folkestone en thème clair et s’arrête', () => {
    const { result } = setup()
    act(() => result.current.start())
    advanceToMinute(40)
    expect(result.current.running).toBe(false)
    expect(result.current.minute).toBe(35)
    expect(result.current.progress).toBe(1)
    expect(result.current.lastEvent).toEqual({ type: 'arrival', to: 'folkestone' })
    expect(document.documentElement.dataset.theme).toBeUndefined()
  })

  it('déroule chaque événement une seule fois', () => {
    const { result, openQuiz } = setup()
    act(() => result.current.start())
    advanceToMinute(35)
    expect(openQuiz).toHaveBeenCalledTimes(1)
  })

  it('fait le trajet inverse en partant en anglais et en revenant au français', () => {
    const { result, setLanguage } = setup()
    act(() => result.current.start('uk-to-fr'))
    expect(setLanguage).toHaveBeenLastCalledWith('en')
    advanceToMinute(30)
    expect(setLanguage).toHaveBeenLastCalledWith('fr')
    expect(result.current.direction).toBe('uk-to-fr')
  })

  it('peut être arrêtée en cours de route', () => {
    const { result } = setup()
    act(() => result.current.start())
    advanceToMinute(5)
    act(() => result.current.stop())
    const minute = result.current.minute
    advanceToMinute(10)
    expect(result.current.running).toBe(false)
    expect(result.current.minute).toBe(minute)
  })

  it('déclenche un événement à la main', () => {
    const { result, setLanguage } = setup()
    act(() => result.current.trigger({ type: 'ukBorder' }))
    expect(setLanguage).toHaveBeenCalledWith('en')
    expect(result.current.lastEvent).toEqual({ type: 'ukBorder' })
  })

  it('relance un tremblement complet si des remous se suivent', () => {
    const { result } = setup()
    act(() => result.current.trigger({ type: 'remous' }))
    act(() => {
      vi.advanceTimersByTime(REMOUS_MS - 500)
    })
    act(() => result.current.trigger({ type: 'remous' }))
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(document.body.classList.contains(REMOUS_CLASS)).toBe(true)
  })

  it('nettoie le tremblement et le minuteur au démontage', () => {
    const { result, unmount } = setup()
    act(() => result.current.start())
    act(() => result.current.trigger({ type: 'remous' }))
    unmount()
    expect(document.body.classList.contains(REMOUS_CLASS)).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })
})
