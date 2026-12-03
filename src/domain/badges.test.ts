import { describe, expect, it } from 'vitest'
import { BADGES, badgeProgress, earnedBadges, newlyEarnedBadges } from './badges'
import type { SurfSession } from './surfSession'

function session(overrides: Partial<SurfSession> = {}): SurfSession {
  return {
    id: 's1',
    city: 'Biarritz',
    spot: 'Grande Plage',
    date: '2026-06-15',
    startTime: '09:00',
    endTime: '10:00',
    durationMinutes: 60,
    products: [],
    attendance: { swimmers: 0, waterSports: 0, fishingBoats: 0, leisureBoats: 0, sailingBoats: 0 },
    pollution: [],
    symptoms: [],
    ...overrides,
  }
}

describe('BADGES', () => {
  it('a des identifiants uniques et un emoji chacun', () => {
    const ids = BADGES.map((badge) => badge.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const badge of BADGES) expect(badge.emoji).not.toBe('')
  })

  it('a des seuils entiers strictement positifs', () => {
    for (const badge of BADGES) {
      expect(Number.isInteger(badge.target)).toBe(true)
      expect(badge.target).toBeGreaterThan(0)
    }
  })
})

describe('earnedBadges', () => {
  it('ne donne aucun badge sans session', () => {
    expect(earnedBadges([])).toEqual([])
  })

  it('donne first-session dès la première session', () => {
    expect(earnedBadges([session()])).toEqual(['first-session'])
  })

  it('donne ten-hours à partir de 600 minutes cumulées, pas avant', () => {
    const almost = [session({ durationMinutes: 599 })]
    expect(earnedBadges(almost)).not.toContain('ten-hours')
    const enough = [session({ durationMinutes: 300 }), session({ durationMinutes: 300 })]
    expect(earnedBadges(enough)).toContain('ten-hours')
  })

  it('donne sentinel à partir de 5 signalements de pollution, toutes sessions confondues', () => {
    const four = [
      session({ pollution: ['dechets', 'mousse'] }),
      session({ pollution: ['odeur', 'hydrocarbures'] }),
    ]
    expect(earnedBadges(four)).not.toContain('sentinel')
    const five = [...four, session({ pollution: ['dechets'] })]
    expect(earnedBadges(five)).toContain('sentinel')
  })

  it('donne early-bird pour une entrée avant 07:00, pas à 07:00 pile', () => {
    expect(earnedBadges([session({ startTime: '07:00' })])).not.toContain('early-bird')
    expect(earnedBadges([session({ startTime: '06:59' })])).toContain('early-bird')
    expect(earnedBadges([session({ startTime: '00:00' })])).toContain('early-bird')
  })

  it('donne winter-surfer pour une session en décembre, janvier ou février', () => {
    for (const date of ['2026-12-03', '2027-01-10', '2027-02-28']) {
      expect(earnedBadges([session({ date })])).toContain('winter-surfer')
    }
    for (const date of ['2026-03-01', '2026-11-30']) {
      expect(earnedBadges([session({ date })])).not.toContain('winter-surfer')
    }
  })

  it('donne explorer pour 3 spots différents, sans compter casse ni espaces', () => {
    const twoSpots = [
      session({ spot: 'Grande Plage' }),
      session({ spot: ' grande plage ' }),
      session({ spot: 'Les Cavaliers' }),
    ]
    expect(earnedBadges(twoSpots)).not.toContain('explorer')
    const threeSpots = [...twoSpots, session({ spot: 'Côte des Basques' })]
    expect(earnedBadges(threeSpots)).toContain('explorer')
  })

  it('considère le même nom de spot dans deux villes comme deux spots', () => {
    const sessions = [
      session({ city: 'Biarritz', spot: 'Plage Centrale' }),
      session({ city: 'Hossegor', spot: 'Plage Centrale' }),
      session({ city: 'Anglet', spot: 'Plage Centrale' }),
    ]
    expect(earnedBadges(sessions)).toContain('explorer')
  })

  it('donne regular à partir de 10 sessions', () => {
    expect(earnedBadges(Array.from({ length: 9 }, () => session()))).not.toContain('regular')
    expect(earnedBadges(Array.from({ length: 10 }, () => session()))).toContain('regular')
  })

  it('renvoie les badges dans l’ordre de BADGES', () => {
    const sessions = [
      session({ date: '2027-01-02', startTime: '06:00', durationMinutes: 700, spot: 'A' }),
      session({ spot: 'B', pollution: ['dechets', 'mousse', 'odeur', 'hydrocarbures'] }),
      session({ spot: 'C', pollution: ['couleur-anormale'] }),
      ...Array.from({ length: 7 }, () => session()),
    ]
    expect(earnedBadges(sessions)).toEqual(BADGES.map((badge) => badge.id))
  })
})

describe('newlyEarnedBadges', () => {
  it('renvoie les badges gagnés par l’ajout de sessions', () => {
    const before = [session({ durationMinutes: 500 })]
    const after = [...before, session({ durationMinutes: 100, startTime: '06:30' })]
    expect(newlyEarnedBadges(before, after)).toEqual(['ten-hours', 'early-bird'])
  })

  it('renvoie tous les badges obtenus en partant de rien', () => {
    expect(newlyEarnedBadges([], [session()])).toEqual(['first-session'])
  })

  it('ne renvoie rien quand aucun nouveau badge n’est gagné', () => {
    const before = [session()]
    expect(newlyEarnedBadges(before, [...before, session()])).toEqual([])
  })

  it('ne renvoie pas un badge perdu (suppression de session)', () => {
    expect(newlyEarnedBadges([session()], [])).toEqual([])
  })
})

describe('badgeProgress', () => {
  it('part de zéro sans session', () => {
    const progress = badgeProgress([])
    for (const badge of BADGES) {
      expect(progress[badge.id]).toEqual({ current: 0, target: badge.target })
    }
  })

  it('suit l’avancement de chaque badge', () => {
    const progress = badgeProgress([
      session({ durationMinutes: 90, pollution: ['dechets', 'mousse'] }),
      session({ durationMinutes: 30, spot: 'Les Cavaliers', startTime: '06:00' }),
    ])
    expect(progress['first-session']).toEqual({ current: 1, target: 1 })
    expect(progress['ten-hours']).toEqual({ current: 120, target: 600 })
    expect(progress.sentinel).toEqual({ current: 2, target: 5 })
    expect(progress['early-bird']).toEqual({ current: 1, target: 1 })
    expect(progress['winter-surfer']).toEqual({ current: 0, target: 1 })
    expect(progress.explorer).toEqual({ current: 2, target: 3 })
    expect(progress.regular).toEqual({ current: 2, target: 10 })
  })

  it('plafonne la progression au seuil', () => {
    const progress = badgeProgress([
      session({ durationMinutes: 720 }),
      session({ durationMinutes: 720, startTime: '05:00' }),
      session({ startTime: '05:30' }),
    ])
    expect(progress['first-session']).toEqual({ current: 1, target: 1 })
    expect(progress['ten-hours']).toEqual({ current: 600, target: 600 })
    expect(progress['early-bird']).toEqual({ current: 1, target: 1 })
  })
})
