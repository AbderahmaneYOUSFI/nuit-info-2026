# JavaScript moderne : async, syntaxe, modules

À lire pour du code asynchrone (concurrence, annulation, retries), pour utiliser la syntaxe récente, ou pour un problème ESM / CommonJS. S'applique au TypeScript comme au JavaScript.

## Asynchrone

```js
// Indépendants : en parallèle
const [users, stats] = await Promise.all([getUsers(), getStats()]);

// Dépendants : en séquence
const order = await createOrder(cart);
const invoice = await createInvoice(order.id);

// Tous les résultats même en cas d'échec partiel
const results = await Promise.allSettled(urls.map((u) => fetch(u)));
const failed = results.filter((r) => r.status === 'rejected');

// Premier succès (miroirs)
const res = await Promise.any(mirrors.map((m) => fetch(m)));
```

| Combinateur | Comportement |
|---|---|
| `Promise.all` | échoue dès le premier rejet |
| `Promise.allSettled` | attend tout, rapporte chaque résultat |
| `Promise.any` | premier succès ; échoue si tous échouent |
| `Promise.race` | premier terminé (succès ou échec) |

### Annulation et délai

```js
const res = await fetch(url, { signal: AbortSignal.timeout(5000) });   // délai maximal

const controller = new AbortController();
fetch(url, { signal: controller.signal }).catch((e) => { if (e.name !== 'AbortError') throw e; });
controller.abort();                                                     // annuler (démontage, nouvelle recherche)
```

### Retry avec backoff

```js
async function retry(fn, { retries = 3, base = 500 } = {}) {
  for (let i = 0; ; i++) {
    try { return await fn(); }
    catch (e) {
      if (i >= retries || !isTransient(e)) throw e;                     // ne pas réessayer un 400 ou un 401
      await new Promise((r) => setTimeout(r, Math.min(base * 2 ** i, 10_000)));
    }
  }
}
```

Ne pas réessayer automatiquement une écriture non idempotente (POST de création, paiement).

### Limiter la concurrence

```js
async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i], i);
    }
  });
  await Promise.all(workers);
  return results;
}
```

Ou la librairie `p-limit`. Utile pour des appels LLM ou API soumis à un quota.

### Pagination et flux

```js
async function* pages(url) {
  for (let page = 1; ; page++) {
    const { items, hasMore } = await (await fetch(`${url}?page=${page}`)).json();
    yield items;
    if (!hasMore) return;
  }
}
for await (const batch of pages('/api/items')) process(batch);
```

Lecture d'une réponse en flux (streaming LLM) : `res.body.pipeThrough(new TextDecoderStream())` puis `for await (const chunk of stream)`.

### Boucle d'événements

Ordre : code synchrone, puis microtâches (promesses, `queueMicrotask`), puis macrotâches (`setTimeout`). Un traitement CPU long bloque l'interface : le découper par lots (`await new Promise((r) => setTimeout(r))` entre les lots) ou le déplacer dans un Web Worker / `worker_threads`.

## Syntaxe utile (ES2020+)

```js
const city = user?.address?.city ?? 'Inconnue';     // ?. et ?? (pas ||, qui remplace aussi 0 et '')
options.port ??= 3000;                               // affectation si null/undefined
const last = items.at(-1);
const sorted = items.toSorted((a, b) => a.n - b.n);  // non mutant (ES2023) ; aussi toReversed, toSpliced, with
const lastEven = nums.findLast((n) => n % 2 === 0);
const byStatus = Object.groupBy(orders, (o) => o.status);   // vérifier le support (Node 21+, navigateurs récents)
Object.hasOwn(obj, 'key');
const big = 1_000_000;

class Account {
  #balance = 0;                                      // champ réellement privé
  deposit(n) { if (n <= 0) throw new Error('Montant invalide'); this.#balance += n; }
}
```

`structuredClone(obj)` pour une copie profonde (au lieu de `JSON.parse(JSON.stringify(...))`).

## ESM et CommonJS

| | ESM | CommonJS |
|---|---|---|
| Syntaxe | `import` / `export` | `require` / `module.exports` |
| Activation Node | `"type": "module"` ou `.mjs` | par défaut ou `.cjs` |
| Extensions dans les imports relatifs | obligatoires (`./utils.js`) | facultatives |
| `__dirname` | `path.dirname(fileURLToPath(import.meta.url))` (ou `import.meta.dirname`, Node 20.11+) | disponible |
| `await` au niveau du module | oui | non |

- Ne pas mélanger `require` et `import` dans un même fichier ; en ESM, `createRequire(import.meta.url)` si un module CommonJS l'exige.
- Import JSON en ESM : `import data from './data.json' with { type: 'json' }` (Node récent) ou `JSON.parse(await readFile(...))`.
- Dépendances circulaires : les casser en extrayant le code commun dans un troisième module.
- Imports dynamiques `await import('./lourd.js')` pour charger à la demande.
- Exports nommés plutôt que `export default` : meilleure autocomplétion, renommages plus sûrs, tree shaking.

## Node : bonnes pratiques

- `fs/promises` (jamais `readFileSync` dans un serveur), `path.join` pour les chemins (Windows).
- Gros fichiers : streams (`pipeline` de `node:stream/promises`).
- `process.on('unhandledRejection', ...)` pour journaliser, mais corriger la cause.
- Variables d'environnement validées au démarrage ; arrêt propre sur `SIGTERM` (fermer serveur et connexions).
