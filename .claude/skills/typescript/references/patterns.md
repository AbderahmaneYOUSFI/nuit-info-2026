# Patterns TypeScript

À lire pour structurer du code applicatif typé : erreurs, client d'API, accès aux données, états.

## Result : erreurs attendues dans le type

```ts
type Result<T, E = string> = { ok: true; value: T } | { ok: false; error: E };
const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
const err = <E>(error: E): Result<never, E> => ({ ok: false, error });

async function fetchUser(id: string): Promise<Result<User, 'not_found' | 'network'>> {
  try {
    const res = await fetch(`/api/users/${id}`);
    if (res.status === 404) return err('not_found');
    if (!res.ok) return err('network');
    return ok(UserSchema.parse(await res.json()));
  } catch {
    return err('network');
  }
}

const r = await fetchUser('42');
if (!r.ok) return showError(r.error);   // l'appelant est forcé de traiter l'échec
render(r.value);
```

À utiliser pour les échecs **attendus** (introuvable, validation). Les bugs restent des exceptions.

## Erreurs typées

```ts
export class ApiError extends Error {
  constructor(readonly status: number, message: string, readonly data?: unknown) {
    super(message);
    this.name = 'ApiError';
  }
}

async function api<T>(path: string, schema: z.ZodType<T>, init?: RequestInit): Promise<T> {
  const res = await fetch(path, init);
  if (!res.ok) {
    const data = await res.json().catch(() => undefined);
    throw new ApiError(res.status, res.statusText, data);
  }
  return schema.parse(await res.json());
}
```

## Client d'API typé par une table de routes

```ts
type Endpoints = {
  'GET /users': { response: User[] };
  'GET /users/:id': { params: { id: string }; response: User };
  'POST /users': { body: UserCreate; response: User };
};

async function call<K extends keyof Endpoints>(
  key: K,
  opts: Omit<Endpoints[K], 'response'>,
): Promise<Endpoints[K]['response']> { /* construire l'URL et appeler fetch */ }

const u = await call('GET /users/:id', { params: { id: '1' } });   // u: User
```

Si le backend expose OpenAPI (FastAPI, DRF) : **générer** les types (`openapi-typescript`) au lieu de les écrire à la main ; ils restent synchronisés avec le serveur.

## Repository générique

```ts
interface Entity { id: string | number }

interface Repository<T extends Entity> {
  find(id: T['id']): Promise<T | null>;
  list(params?: { limit?: number; offset?: number }): Promise<T[]>;
  create(data: Omit<T, 'id'>): Promise<T>;
  update(id: T['id'], patch: Partial<Omit<T, 'id'>>): Promise<T>;
  remove(id: T['id']): Promise<void>;
}
```

Permet de remplacer l'implémentation (API, mémoire pour les tests).

## Machine à états

```ts
type State = 'idle' | 'loading' | 'success' | 'error';
type Event = { type: 'FETCH' } | { type: 'RESOLVE'; data: Item[] } | { type: 'REJECT'; error: string } | { type: 'RETRY' };

const transitions: Record<State, Partial<Record<Event['type'], State>>> = {
  idle: { FETCH: 'loading' },
  loading: { RESOLVE: 'success', REJECT: 'error' },
  success: { FETCH: 'loading' },
  error: { RETRY: 'loading' },
};

function next(state: State, event: Event): State {
  const to = transitions[state][event.type];
  if (!to) throw new Error(`Transition interdite : ${state} -> ${event.type}`);
  return to;
}
```

Les transitions impossibles deviennent visibles et testables. Pour des flux complexes (assistant multi-étapes, upload avec reprise), envisager XState.

## Fabrique typée par configuration

```ts
type LoggerConfig = { type: 'console' } | { type: 'file'; path: string };

function createLogger(cfg: LoggerConfig): Logger {
  switch (cfg.type) {
    case 'console': return new ConsoleLogger();
    case 'file': return new FileLogger(cfg.path);   // path n'existe que pour 'file'
  }
}
```

## À éviter

- Singletons de classe globaux pour tout : préférer passer les dépendances (injection simple par paramètres) ; plus facile à tester.
- Décorateurs maison sauf si le framework les utilise déjà (Angular, NestJS).
- Hiérarchies de classes profondes : composition et unions discriminées.
