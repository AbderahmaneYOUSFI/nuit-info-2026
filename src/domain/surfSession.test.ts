import { describe, expect, it } from 'vitest'
import {
  ATTENDANCE_KEYS,
  POLLUTION_SIGNS,
  PRODUCTS,
  SYMPTOMS,
  createEmptyDraft,
  validateSessionDraft,
  type SessionDraft,
  type SurfSession,
} from './surfSession'

function validDraft(overrides: Partial<SessionDraft> = {}): SessionDraft {
  return {
    city: 'Biarritz',
    spot: 'Côte des Basques',
    date: '2026-12-03',
    startTime: '09:15',
    endTime: '10:45',
    products: ['creme-solaire'],
    otherProduct: '',
    attendance: {
      swimmers: 3,
      waterSports: 12,
      fishingBoats: 0,
      leisureBoats: 1,
      sailingBoats: 2,
    },
    pollution: ['dechets'],
    symptoms: ['aucun'],
    ...overrides,
  }
}

function errorsOf(draft: SessionDraft) {
  const result = validateSessionDraft(draft, 'id-1')
  if (result.ok) throw new Error('validation inattendue')
  return result.errors
}

describe('listes de référence', () => {
  it('expose les produits Surfrider dans l’ordre de la fiche', () => {
    expect(PRODUCTS.map((p) => p.id)).toEqual([
      'creme-solaire',
      'creme-hydratante',
      'maquillage',
      'parfum-deodorant',
      'cigarette',
      'essence',
      'engrais-pesticides',
      'peintures',
      'autre',
    ])
  })

  it('expose les signes de pollution visible', () => {
    expect(POLLUTION_SIGNS.map((p) => p.id)).toEqual([
      'dechets',
      'mousse',
      'couleur-anormale',
      'odeur',
      'hydrocarbures',
    ])
  })

  it('expose les symptômes avec « aucun » en dernier', () => {
    expect(SYMPTOMS.map((s) => s.id)).toEqual([
      'otite',
      'gastro-enterite',
      'irritation-peau',
      'aucun',
    ])
  })

  it('expose les catégories de fréquentation', () => {
    expect(ATTENDANCE_KEYS.map((a) => a.id)).toEqual([
      'swimmers',
      'waterSports',
      'fishingBoats',
      'leisureBoats',
      'sailingBoats',
    ])
  })

  it('associe un emoji non vide et un identifiant unique à chaque entrée', () => {
    for (const list of [PRODUCTS, POLLUTION_SIGNS, SYMPTOMS, ATTENDANCE_KEYS]) {
      const ids = list.map((entry) => entry.id)
      expect(new Set(ids).size).toBe(ids.length)
      for (const entry of list) expect(entry.emoji.length).toBeGreaterThan(0)
    }
  })
})

describe('createEmptyDraft', () => {
  it('prépare un brouillon vide à la date du jour avec des compteurs à 0', () => {
    expect(createEmptyDraft('2026-12-03')).toEqual({
      city: '',
      spot: '',
      date: '2026-12-03',
      startTime: '',
      endTime: '',
      products: [],
      otherProduct: '',
      attendance: {
        swimmers: 0,
        waterSports: 0,
        fishingBoats: 0,
        leisureBoats: 0,
        sailingBoats: 0,
      },
      pollution: [],
      symptoms: [],
    })
  })
})

describe('validateSessionDraft : brouillon valide', () => {
  it('renvoie la session complète avec l’id fourni et la durée calculée', () => {
    const result = validateSessionDraft(validDraft(), 'abc-123')
    const expected: SurfSession = {
      id: 'abc-123',
      city: 'Biarritz',
      spot: 'Côte des Basques',
      date: '2026-12-03',
      startTime: '09:15',
      endTime: '10:45',
      durationMinutes: 90,
      products: ['creme-solaire'],
      attendance: {
        swimmers: 3,
        waterSports: 12,
        fishingBoats: 0,
        leisureBoats: 1,
        sailingBoats: 2,
      },
      pollution: ['dechets'],
      symptoms: ['aucun'],
    }
    expect(result).toEqual({ ok: true, value: expected })
  })

  it('supprime les espaces autour de la ville et du spot', () => {
    const result = validateSessionDraft(
      validDraft({ city: '  Anglet ', spot: ' Les Cavaliers  ' }),
      'id-1',
    )
    expect(result.ok && result.value.city).toBe('Anglet')
    expect(result.ok && result.value.spot).toBe('Les Cavaliers')
  })

  it('accepte une session qui passe minuit', () => {
    const result = validateSessionDraft(
      validDraft({ startTime: '23:30', endTime: '00:15' }),
      'id-1',
    )
    expect(result.ok && result.value.durationMinutes).toBe(45)
  })

  it('accepte une durée de 12 h exactement', () => {
    const result = validateSessionDraft(
      validDraft({ startTime: '06:00', endTime: '18:00' }),
      'id-1',
    )
    expect(result.ok && result.value.durationMinutes).toBe(720)
  })

  it('accepte des listes vides', () => {
    const result = validateSessionDraft(
      validDraft({ products: [], pollution: [], symptoms: [] }),
      'id-1',
    )
    expect(result.ok).toBe(true)
  })

  it('garde le texte libre « autre produit » nettoyé quand « autre » est coché', () => {
    const result = validateSessionDraft(
      validDraft({ products: ['autre'], otherProduct: '  huile de coco ' }),
      'id-1',
    )
    expect(result.ok && result.value.otherProduct).toBe('huile de coco')
  })

  it('ignore le texte libre quand « autre » n’est pas coché', () => {
    const result = validateSessionDraft(
      validDraft({ products: ['essence'], otherProduct: 'huile de coco' }),
      'id-1',
    )
    expect(result.ok).toBe(true)
    expect(result.ok && 'otherProduct' in result.value).toBe(false)
  })

  it('accepte un brouillon sans champ otherProduct', () => {
    const draft = validDraft()
    delete draft.otherProduct
    expect(validateSessionDraft(draft, 'id-1').ok).toBe(true)
  })

  it('accepte plusieurs symptômes réels combinés', () => {
    const result = validateSessionDraft(
      validDraft({ symptoms: ['otite', 'irritation-peau'] }),
      'id-1',
    )
    expect(result.ok && result.value.symptoms).toEqual(['otite', 'irritation-peau'])
  })
})

describe('validateSessionDraft : champs texte obligatoires', () => {
  it('refuse une ville vide ou faite d’espaces', () => {
    expect(errorsOf(validDraft({ city: '' })).city).toBe('required')
    expect(errorsOf(validDraft({ city: '   ' })).city).toBe('required')
  })

  it('refuse un spot vide ou fait d’espaces', () => {
    expect(errorsOf(validDraft({ spot: ' ' })).spot).toBe('required')
  })

  it('exige le texte libre quand « autre » est coché', () => {
    expect(errorsOf(validDraft({ products: ['autre'], otherProduct: '  ' })).otherProduct).toBe(
      'required',
    )
  })
})

describe('validateSessionDraft : date', () => {
  it('refuse une date vide', () => {
    expect(errorsOf(validDraft({ date: '' })).date).toBe('required')
  })

  it('refuse une date mal formée', () => {
    expect(errorsOf(validDraft({ date: '03/12/2026' })).date).toBe('invalid-date')
    expect(errorsOf(validDraft({ date: '2026-1-3' })).date).toBe('invalid-date')
  })

  it('refuse une date qui n’existe pas dans le calendrier', () => {
    expect(errorsOf(validDraft({ date: '2026-02-30' })).date).toBe('invalid-date')
    expect(errorsOf(validDraft({ date: '2026-13-01' })).date).toBe('invalid-date')
  })

  it('accepte le 29 février d’une année bissextile', () => {
    expect(validateSessionDraft(validDraft({ date: '2028-02-29' }), 'id-1').ok).toBe(true)
    expect(errorsOf(validDraft({ date: '2026-02-29' })).date).toBe('invalid-date')
  })
})

describe('validateSessionDraft : heures et durée', () => {
  it('refuse des heures vides', () => {
    const errors = errorsOf(validDraft({ startTime: '', endTime: '' }))
    expect(errors.startTime).toBe('required')
    expect(errors.endTime).toBe('required')
  })

  it('refuse des heures mal formées', () => {
    const errors = errorsOf(validDraft({ startTime: '9h', endTime: '24:00' }))
    expect(errors.startTime).toBe('invalid-time')
    expect(errors.endTime).toBe('invalid-time')
  })

  it('ne signale pas d’erreur de durée quand une heure est invalide', () => {
    expect(errorsOf(validDraft({ startTime: '9h' })).durationMinutes).toBeUndefined()
  })

  it('refuse une durée nulle', () => {
    expect(errorsOf(validDraft({ startTime: '10:00', endTime: '10:00' })).durationMinutes).toBe(
      'zero-duration',
    )
  })

  it('refuse une durée de plus de 12 h', () => {
    expect(errorsOf(validDraft({ startTime: '06:00', endTime: '18:01' })).durationMinutes).toBe(
      'too-long',
    )
  })

  it('interprète une sortie avant l’entrée comme un passage de minuit, donc trop long', () => {
    expect(errorsOf(validDraft({ startTime: '10:00', endTime: '09:00' })).durationMinutes).toBe(
      'too-long',
    )
  })
})

describe('validateSessionDraft : fréquentation', () => {
  it('refuse un compteur vide', () => {
    const draft = validDraft()
    expect(errorsOf({ ...draft, attendance: { ...draft.attendance, swimmers: null } })).toEqual({
      'attendance.swimmers': 'required',
    })
  })

  it('refuse un compteur négatif', () => {
    const draft = validDraft()
    expect(
      errorsOf({ ...draft, attendance: { ...draft.attendance, fishingBoats: -1 } })[
        'attendance.fishingBoats'
      ],
    ).toBe('negative')
  })

  it('refuse un compteur non entier ou non fini', () => {
    const draft = validDraft()
    const errors = errorsOf({
      ...draft,
      attendance: { ...draft.attendance, leisureBoats: 1.5, sailingBoats: Number.NaN },
    })
    expect(errors['attendance.leisureBoats']).toBe('not-integer')
    expect(errors['attendance.sailingBoats']).toBe('not-integer')
  })
})

describe('validateSessionDraft : listes', () => {
  it('refuse les doublons', () => {
    const errors = errorsOf(
      validDraft({
        products: ['essence', 'essence'],
        pollution: ['mousse', 'mousse'],
        symptoms: ['otite', 'otite'],
      }),
    )
    expect(errors.products).toBe('duplicate')
    expect(errors.pollution).toBe('duplicate')
    expect(errors.symptoms).toBe('duplicate')
  })

  it('refuse un identifiant inconnu', () => {
    const errors = errorsOf(
      validDraft({ products: ['tabac'], pollution: ['plastique'], symptoms: ['grippe'] }),
    )
    expect(errors.products).toBe('unknown-value')
    expect(errors.pollution).toBe('unknown-value')
    expect(errors.symptoms).toBe('unknown-value')
  })

  it('refuse « aucun » combiné avec un autre symptôme', () => {
    expect(errorsOf(validDraft({ symptoms: ['aucun', 'otite'] })).symptoms).toBe('none-combined')
  })
})

describe('validateSessionDraft : erreurs multiples', () => {
  it('renvoie toutes les erreurs d’un brouillon vide', () => {
    expect(errorsOf(createEmptyDraft(''))).toEqual({
      city: 'required',
      spot: 'required',
      date: 'required',
      startTime: 'required',
      endTime: 'required',
    })
  })
})
