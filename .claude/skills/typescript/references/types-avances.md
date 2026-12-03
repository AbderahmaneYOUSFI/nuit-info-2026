# Types avancés

À lire pour : écrire une fonction générique, dériver des types à partir d'autres, typer des clés dynamiques. Règle : un type avancé doit rendre l'usage plus simple ; s'il faut 10 minutes pour le lire, un type explicite plus simple vaut mieux.

## Génériques contraints

```ts
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

function byId<T extends { id: string | number }>(items: readonly T[]): Map<T['id'], T> {
  return new Map(items.map((i) => [i.id, i]));
}

type ApiResponse<T = unknown, E = string> = { ok: true; data: T } | { ok: false; error: E };
```

`const` type parameter (TS 5.0+) pour garder les littéraux : `function tuple<const T extends readonly unknown[]>(...xs: T) { return xs; }`.

## Types conditionnels et `infer`

```ts
type UnwrapPromise<T> = T extends Promise<infer U> ? U : T;     // existe déjà : Awaited<T>
type ElementOf<T> = T extends readonly (infer U)[] ? U : never;

// Distributif sur les unions
type ToArray<T> = T extends unknown ? T[] : never;               // string | number -> string[] | number[]
// Non distributif
type ToArrayND<T> = [T] extends [unknown] ? T[] : never;         // -> (string | number)[]
```

## Mapped types

```ts
type Nullable<T> = { [K in keyof T]: T[K] | null };
type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type Getters<T> = { [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K] };
type PickByType<T, U> = { [K in keyof T as T[K] extends U ? K : never]: T[K] };
type OmitByType<T, U> = { [K in keyof T as T[K] extends U ? never : K]: T[K] };
```

## Template literal types

```ts
type Locale = 'fr' | 'en';
type MailKey = `${Locale}_${'welcome' | 'reset'}`;              // 'fr_welcome' | 'fr_reset' | ...
type EventHandler<E extends string> = `on${Capitalize<E>}`;

type RouteParams<P extends string> =
  P extends `${string}:${infer Param}/${infer Rest}` ? Param | RouteParams<`/${Rest}`>
  : P extends `${string}:${infer Param}` ? Param
  : never;
type R = RouteParams<'/users/:id/posts/:postId'>;              // 'id' | 'postId'
```

## Types récursifs

```ts
type JsonValue = string | number | boolean | null | JsonValue[] | { [k: string]: JsonValue };
type DeepPartial<T> = T extends object ? { [K in keyof T]?: DeepPartial<T[K]> } : T;
type DeepReadonly<T> = T extends object ? { readonly [K in keyof T]: DeepReadonly<T[K]> } : T;
```

`DeepPartial` est utile pour des surcharges de configuration ou des fabriques de tests.

## Utilitaires intégrés

| Type | Effet |
|---|---|
| `Partial<T>` / `Required<T>` / `Readonly<T>` | tous optionnels / requis / en lecture seule |
| `Pick<T, K>` / `Omit<T, K>` | sous-ensemble de propriétés |
| `Record<K, V>` | objet aux clés K |
| `Extract<U, X>` / `Exclude<U, X>` | filtrer une union |
| `NonNullable<T>` | retirer `null` et `undefined` |
| `ReturnType<F>` / `Parameters<F>` | types d'une fonction |
| `Awaited<T>` | type résolu d'une promesse |
| `InstanceType<C>` / `ConstructorParameters<C>` | types d'une classe |

Exemples courants :

```ts
type ItemCreate = Omit<Item, 'id' | 'createdAt'>;
type ItemUpdate = Partial<ItemCreate>;
type ValueOf<T> = T[keyof T];
type Merge<A, B> = Omit<A, keyof B> & B;

// Au moins une des clés
type RequireAtLeastOne<T, K extends keyof T = keyof T> =
  Omit<T, K> & { [P in K]-?: Required<Pick<T, P>> & Partial<Pick<T, Exclude<K, P>>> }[K];
```

## Variance (pour comprendre les erreurs)

- Retour de fonction : covariant (`() => string` est assignable à `() => unknown`).
- Paramètre de fonction : contravariant avec `strictFunctionTypes` (`(x: unknown) => void` est assignable à `(x: string) => void`, pas l'inverse).
- Propriété mutable : invariante en pratique ; une `Box<string>` modifiable n'est pas une `Box<unknown>` sûre.

## Tester des types

```ts
type Equal<X, Y> = (<T>() => T extends X ? 1 : 2) extends (<T>() => T extends Y ? 1 : 2) ? true : false;
type Expect<T extends true> = T;
type _t1 = Expect<Equal<RouteParams<'/a/:id'>, 'id'>>;
```

Ou `expectTypeOf` de Vitest.
