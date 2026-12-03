# Nouveautés React 19 et Server Components

À lire si `react` est en version 19+ et qu'on écrit un formulaire, de l'UI optimiste, ou si le projet est sous Next.js App Router.

## Formulaires avec actions

```tsx
async function subscribe(_prev: State, formData: FormData): Promise<State> {
  const email = String(formData.get('email') ?? '');
  try { await api.post('/newsletter', { email }); return { ok: true }; }
  catch { return { error: "L'inscription a échoué. Vérifiez l'adresse et réessayez." }; }
}

export function NewsletterForm() {
  const [state, action, isPending] = useActionState(subscribe, {} as State);
  return (
    <form action={action}>
      <label>Email <input name="email" type="email" required disabled={isPending} /></label>
      <SubmitButton />
      {state.error && <p role="alert">{state.error}</p>}
      {state.ok && <p role="status">Inscription enregistrée.</p>}
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();        // doit être DANS le <form>
  return <button type="submit" disabled={pending}>{pending ? 'Envoi...' : "S'inscrire"}</button>;
}
```

Si le projet utilise react-hook-form + zod, rester sur cette solution ; ne pas mélanger les deux approches dans un même formulaire.

## UI optimiste

```tsx
const [optimistic, addOptimistic] = useOptimistic(todos, (state, t: Todo) => [...state, t]);

async function add(formData: FormData) {
  const text = String(formData.get('text'));
  addOptimistic({ id: `tmp-${Date.now()}`, text, pending: true });
  await createTodo(text);                     // en cas d'erreur, l'état revient à `todos`
}
```

## `use()`

- `use(promise)` lit une promesse dans le rendu, sous un `<Suspense fallback>`. La promesse doit être créée **hors** du composant qui la lit (parent, loader, cache), sinon elle est recréée à chaque rendu.
- `use(Context)` peut être appelé dans une condition, contrairement à `useContext`.

## `ref` est une prop

```tsx
function Input({ ref, ...props }: React.ComponentProps<'input'>) {
  return <input ref={ref} {...props} />;
}
```

Plus besoin de `forwardRef` dans du nouveau code React 19.

## Server Components (Next.js App Router)

| | Server Component (défaut) | Client Component (`'use client'`) |
|---|---|---|
| Peut | `async/await`, accès BDD, secrets, dépendances lourdes | hooks, événements, API navigateur |
| Ne peut pas | `useState`, `onClick`, `window` | être `async`, lire des secrets |

- Pousser `'use client'` le plus bas possible dans l'arbre (le bouton, pas la page).
- Les props passées du serveur au client doivent être sérialisables (pas de fonctions, pas de `Date` non convertie, pas d'instances de classes).
- Chargements parallèles : `await Promise.all([...])` ; zones lentes sous `<Suspense>` pour diffuser le reste de la page.
- Server Actions (`'use server'`) : ce sont des endpoints publics ; valider les entrées et vérifier l'autorisation dedans, puis `revalidatePath(...)`.

Projet Vite classique (SPA) : pas de Server Components ; ignorer cette section.
