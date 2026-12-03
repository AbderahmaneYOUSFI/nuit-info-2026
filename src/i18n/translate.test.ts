import { describe, expect, it } from 'vitest'
import {
  ATTENDANCE_KEYS,
  POLLUTION_SIGNS,
  PRODUCTS,
  SYMPTOMS,
  type SessionErrorCode,
} from '../domain/surfSession'
import { en } from './en'
import { fr } from './fr'
import { translate } from './translate'

function leafPaths(node: unknown, prefix = ''): string[] {
  if (typeof node === 'string') return [prefix]
  return Object.entries(node as Record<string, unknown>).flatMap(([key, value]) =>
    leafPaths(value, prefix ? `${prefix}.${key}` : key),
  )
}

describe('translate', () => {
  it('renvoie le texte d’une clé imbriquée', () => {
    expect(translate(fr, 'app.title')).toBe('Surf Tracker')
    expect(translate(fr, 'session.exit')).toBe('Sortie de l’eau')
  })

  it('accepte les clés métier à tiret', () => {
    expect(translate(fr, 'labels.produits.creme-solaire')).toBe('Crème solaire')
    expect(translate(en, 'labels.produits.creme-solaire')).toBe('Sunscreen')
  })

  it('remplace les paramètres entre accolades', () => {
    const dict = { hello: 'Salut {name}, {count} sessions' }
    expect(translate(dict, 'hello', { name: 'Kai', count: 2 })).toBe('Salut Kai, 2 sessions')
  })

  it('laisse un paramètre inconnu tel quel', () => {
    const dict = { hello: 'Salut {name}' }
    expect(translate(dict, 'hello', {})).toBe('Salut {name}')
  })

  it('renvoie la clé si elle n’existe pas (filet de sécurité à l’exécution)', () => {
    const dict = { a: { b: 'B' } }
    expect(translate(dict, 'a.c' as 'a.b')).toBe('a.c')
    expect(translate(dict, 'a' as 'a.b')).toBe('a')
  })
})

describe('dictionnaires', () => {
  it('fr et en ont exactement les mêmes clés', () => {
    expect(leafPaths(en).sort()).toEqual(leafPaths(fr).sort())
  })

  it('aucun texte n’est vide', () => {
    for (const dict of [fr, en]) {
      for (const path of leafPaths(dict)) {
        expect(translate(dict, path as 'app.title').trim(), path).not.toBe('')
      }
    }
  })

  it('a un libellé pour chaque identifiant du domaine, ni plus ni moins', () => {
    const ids = (list: readonly { id: string }[]) => list.map((entry) => entry.id).sort()
    for (const dict of [fr, en]) {
      expect(Object.keys(dict.labels.produits).sort()).toEqual(ids(PRODUCTS))
      expect(Object.keys(dict.labels.pollution).sort()).toEqual(ids(POLLUTION_SIGNS))
      expect(Object.keys(dict.labels.symptomes).sort()).toEqual(ids(SYMPTOMS))
      expect(Object.keys(dict.labels.frequentation).sort()).toEqual(ids(ATTENDANCE_KEYS))
    }
  })

  it('a un message pour chaque code d’erreur de validation', () => {
    const codes: SessionErrorCode[] = [
      'required',
      'invalid-date',
      'invalid-time',
      'zero-duration',
      'too-long',
      'negative',
      'not-integer',
      'duplicate',
      'unknown-value',
      'none-combined',
    ]
    expect(Object.keys(fr.errors).sort()).toEqual([...codes].sort())
  })
})
