---
name: typescript
description: Écrire du TypeScript (et du JavaScript moderne) sûr et lisible : typage strict, génériques, types utilitaires, unions discriminées, narrowing et type guards, validation des données externes, configuration tsconfig, ESM/CommonJS, async/await. Utiliser pour tout code .ts/.tsx/.js/.mjs (React, Angular, Node, serveur MCP), pour corriger des erreurs de compilation TypeScript, supprimer des `any`, typer une API ou configurer tsconfig.
---

# TypeScript

## 1. Avant d'écrire

- Lire `tsconfig.json` (et ses `extends`) : `strict`, `noUncheckedIndexedAccess`, `module` / `moduleResolution`, `paths`. Respecter la configuration existante ; proposer un durcissement séparément, pas en passant.
- Version de TypeScript dans `package.json` (`satisfies` : 4.9+, `const` type parameters : 5.0+).
- Repérer où vivent les types partagés (`types/`, `models/`, types générés depuis l'API OpenAPI ou zod) et les réutiliser.

## 2. Règles de base

- **Pas de `any`.** Pour une donnée inconnue : `unknown`, puis narrowing. Un `any` inévitable (librairie mal typée) est isolé et commenté.
- **Pas de `as` pour faire taire le compilateur.** `as` ment au compilateur ; préférer un type guard, `satisfies` ou une validation. Le `!` (non-null assertion) suit la même règle.
- **Données externes = non fiables** (réponse d'API, `JSON.parse`, `localStorage`, paramètres d'URL, sortie de LLM) : les valider à la frontière (zod, valibot) et dériver le type du schéma.
- **Unions discriminées** pour les états (`status: 'loading' | 'success' | 'error'`) plutôt que des booléens combinables (`isLoading` + `error` + `data`).
- `const` objets `as const` plutôt que `enum` (sauf si le projet utilise déjà des enums).
- `import type { X }` pour les imports de types seuls.
- Types de retour explicites sur les fonctions exportées ; inférence ailleurs.
- `readonly` sur ce qui ne doit pas être modifié ; ne jamais muter les paramètres.

## 3. Patterns essentiels

```ts
// État par union discriminée + contrôle d'exhaustivité
type RequestState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: string };

function label(s: RequestState<User[]>): string {
  switch (s.status) {
    case 'idle': return '';
    case 'loading': return 'Chargement...';
    case 'success': return `${s.data.length} utilisateurs`;
    case 'error': return s.error;
    default: { const _never: never = s; return _never; }   // erreur de compilation si un cas manque
  }
}

// Validation à la frontière, type dérivé du schéma
const UserSchema = z.object({ id: z.number(), name: z.string(), email: z.string().email() });
type User = z.infer<typeof UserSchema>;
const user = UserSchema.parse(await res.json());

// Type guard
function isApiError(e: unknown): e is { status: number; detail: string } {
  return typeof e === 'object' && e !== null && 'status' in e && 'detail' in e;
}

// Constantes typées sans enum
const ROLES = ['admin', 'manager', 'viewer'] as const;
type Role = (typeof ROLES)[number];

// satisfies : vérifie la forme sans élargir le type
const routes = { home: '/', items: '/items' } satisfies Record<string, `/${string}`>;

// Identifiants qu'on ne peut pas confondre
type UserId = string & { readonly __brand: 'UserId' };
```

Types utilitaires courants : `Partial`, `Required`, `Pick`, `Omit`, `Record`, `Readonly`, `NonNullable`, `ReturnType`, `Parameters`, `Awaited`, `Extract`, `Exclude`.

## 4. Pièges

- `obj[key]` ou `arr[i]` peut être `undefined` : activer `noUncheckedIndexedAccess` sur un nouveau projet, ou vérifier.
- `catch (e)` : `e` est `unknown` ; tester `e instanceof Error` avant `e.message`.
- `||` remplace aussi `0`, `''` et `false` ; utiliser `??` pour une valeur par défaut.
- `JSON.parse` renvoie `any` : le typer `unknown` et valider.
- `Object.keys(obj)` renvoie `string[]`, pas `(keyof T)[]` (volontaire : l'objet peut avoir plus de clés).
- Un `Promise` non attendu (`save()` sans `await`) perd ses erreurs : activer la règle ESLint `@typescript-eslint/no-floating-promises` si possible.
- Appels indépendants : `await Promise.all([...])`, pas une suite d'`await`.
- ESM sous Node (`"type": "module"`) : extensions `.js` obligatoires dans les imports relatifs, pas de `require` ni de `__dirname` (utiliser `import.meta.url`).
- `@ts-ignore` interdit ; `@ts-expect-error` avec un commentaire si vraiment nécessaire.

## 5. Pour aller plus loin

| Sujet | Fichier | Quand le lire |
|---|---|---|
| Narrowing et validation | `references/narrowing-et-validation.md` | type guards, assertion functions, branded types, validation zod |
| Types avancés | `references/types-avances.md` | génériques contraints, types conditionnels, mapped types, template literals, utilitaires maison |
| Patterns | `references/patterns.md` | Result, client API typé, repository, machine à états, erreurs typées |
| Configuration | `references/configuration.md` | tsconfig par contexte (Vite, Node, bibliothèque), paths, project references, `.d.ts`, compilation lente |
| JavaScript moderne | `references/javascript-moderne.md` | async/await et concurrence, annulation, syntaxe ES2022+, ESM vs CommonJS |

## 6. Vérifier

```bash
npx tsc --noEmit            # zéro erreur avant de rendre la main
npx eslint .                # si configuré
```

Corriger les erreurs par le typage, pas par `any`, `as` ou `@ts-ignore`.

Sources : Jeffallan/claude-skills (MIT) — skills/typescript-pro, skills/javascript-pro
