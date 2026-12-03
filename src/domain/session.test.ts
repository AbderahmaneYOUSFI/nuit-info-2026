import { describe, expect, it } from 'vitest'
import { formatDuration, sessionDurationMinutes } from './session'

describe('sessionDurationMinutes', () => {
  it('calcule la durée entre deux heures de la même journée', () => {
    expect(sessionDurationMinutes('09:15', '10:45')).toBe(90)
  })

  it('renvoie 0 si l’entrée et la sortie sont identiques', () => {
    expect(sessionDurationMinutes('08:00', '08:00')).toBe(0)
  })

  it('gère une session qui passe minuit', () => {
    expect(sessionDurationMinutes('23:30', '00:15')).toBe(45)
  })

  it('refuse une heure mal formée', () => {
    expect(() => sessionDurationMinutes('9h', '10:00')).toThrow(RangeError)
    expect(() => sessionDurationMinutes('09:00', '24:00')).toThrow(RangeError)
  })
})

describe('formatDuration', () => {
  it('formate les minutes au format hh:mm', () => {
    expect(formatDuration(90)).toBe('01:30')
    expect(formatDuration(5)).toBe('00:05')
  })

  it('refuse une durée négative ou non entière', () => {
    expect(() => formatDuration(-1)).toThrow(RangeError)
    expect(() => formatDuration(1.5)).toThrow(RangeError)
  })
})
