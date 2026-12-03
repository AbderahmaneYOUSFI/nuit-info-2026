# Narrowing, type guards et validation

À lire pour : passer de `unknown` à un type précis, écrire un type guard, valider des données externes, distinguer des identifiants de même type de base.

## Narrowing intégré

```ts
typeof v === 'string'                 // primitives
v instanceof Date                     // classes
'swim' in animal                      // présence d'une propriété
Array.isArray(v)                      // tableaux
if (value) { ... }                    // élimine null/undefined (et '', 0, false : attention)
if (value != null) { ... }            // élimine seulement null et undefined
if (!value) throw new Error('...');   // après le throw, value est non nul
```

Le narrowing est perdu dans un callback asynchrone si la variable est réassignable (`let`) : copier dans une `const` locale.

## Type guards (prédicats)

```ts
function isString(v: unknown): v is string {
  return typeof v === 'string';
}

function isAdmin(a: User | Admin): a is Admin {
  return a.type === 'admin';
}

// Filtrer avec narrowing
const strings = mixed.filter((x): x is string => typeof x === 'string');
const defined = items.filter((x): x is NonNullable<typeof x> => x != null);
```

Un type guard faux est pire qu'un `as` : il ment de façon durable. Le tester.

## Assertion functions

```ts
function assert(cond: unknown, msg = 'Assertion échouée'): asserts cond {
  if (!cond) throw new Error(msg);
}

function assertDefined<T>(v: T, name: string): asserts v is NonNullable<T> {
  if (v == null) throw new Error(`${name} est requis`);
}

assertDefined(process.env.API_URL, 'API_URL');
process.env.API_URL.startsWith('https');   // désormais string
```

## Unions discriminées et exhaustivité

```ts
type Shape =
  | { kind: 'circle'; radius: number }
  | { kind: 'rect'; width: number; height: number };

function assertNever(x: never): never {
  throw new Error(`Cas non géré : ${JSON.stringify(x)}`);
}

function area(s: Shape): number {
  switch (s.kind) {
    case 'circle': return Math.PI * s.radius ** 2;
    case 'rect': return s.width * s.height;
    default: return assertNever(s);   // ajout d'un nouveau kind = erreur de compilation ici
  }
}
```

## Branded types

```ts
type Brand<T, B extends string> = T & { readonly __brand: B };
type UserId = Brand<string, 'UserId'>;
type Email = Brand<string, 'Email'>;

function toEmail(s: string): Email {
  if (!/^[^@\s]+@[^@\s]+$/.test(s)) throw new Error('Email invalide');
  return s as Email;                  // seul endroit où le cast est permis : après validation
}

function sendInvite(to: Email, by: UserId) { /* ... */ }
// sendInvite(userId, email) -> erreur de compilation
```

## Valider les données externes

Le compilateur ne vérifie rien à l'exécution : une réponse d'API typée `as User` peut contenir n'importe quoi.

```ts
import { z } from 'zod';

const UserSchema = z.object({
  id: z.number().int(),
  name: z.string().min(1),
  role: z.enum(['admin', 'viewer']),
  createdAt: z.coerce.date(),
});
type User = z.infer<typeof UserSchema>;

async function getUser(id: number): Promise<User> {
  const res = await fetch(`/api/users/${id}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return UserSchema.parse(await res.json());              // lève une erreur explicite si la forme change
}

const parsed = UserSchema.safeParse(input);               // variante sans exception
if (!parsed.success) return { errors: parsed.error.flatten() };
```

À valider systématiquement : réponses d'API externes, `JSON.parse`, `localStorage`, paramètres d'URL, messages `postMessage`/WebSocket, variables d'environnement au démarrage, sortie JSON d'un LLM.

## Narrowing d'erreurs

```ts
try {
  await save();
} catch (e) {
  const message = e instanceof Error ? e.message : String(e);
  if (axios.isAxiosError(e) && e.response?.status === 409) { /* doublon */ }
}
```
