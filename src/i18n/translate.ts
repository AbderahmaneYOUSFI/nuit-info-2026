/** Toutes les clés "a.b.c" qui mènent à une chaîne dans l'arbre T. */
export type TranslationKey<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${TranslationKey<T[K]>}`
}[keyof T & string]

export type TranslationParams = Readonly<Record<string, string | number>>

/**
 * Cherche une clé pointée dans un dictionnaire et remplace les `{param}`.
 * Une clé introuvable (impossible si le typage est respecté) renvoie la clé elle-même.
 */
export function translate<T extends object>(
  dict: T,
  key: TranslationKey<T>,
  params?: TranslationParams,
): string {
  let node: unknown = dict
  for (const part of key.split('.')) {
    node =
      typeof node === 'object' && node !== null
        ? (node as Record<string, unknown>)[part]
        : undefined
  }
  if (typeof node !== 'string') return key
  if (!params) return node
  return node.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  )
}
