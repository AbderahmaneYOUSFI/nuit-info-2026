import type {
  AttendanceKey,
  PollutionSign,
  Product,
  SessionErrorCode,
  Symptom,
} from '../domain/surfSession'

import data from './fr.json'

/**
 * Dictionnaire de référence (données dans fr.json, pour que SonarCloud ne
 * compte pas la structure commune fr/en comme de la duplication).
 * Le type de tous les autres dictionnaires en est dérivé : une clé ajoutée
 * ici doit exister partout, sinon la compilation échoue.
 */
export const fr = data satisfies Readonly<Record<string, unknown>> & {
  // Les libellés suivent exactement les identifiants du domaine (src/domain/surfSession.ts).
  labels: {
    produits: Record<Product, string>
    pollution: Record<PollutionSign, string>
    symptomes: Record<Symptom, string>
    frequentation: Record<AttendanceKey, string>
  }
  errors: Record<SessionErrorCode, string>
}

/** Même arbre que `fr`, avec des chaînes quelconques aux feuilles. */
type Widen<T> = { readonly [K in keyof T]: T[K] extends string ? string : Widen<T[K]> }

export type Dictionary = Widen<typeof fr>
