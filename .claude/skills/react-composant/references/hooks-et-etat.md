# Hooks et gestion d'état React

À lire pour : écrire un hook personnalisé, choisir où stocker un état, corriger un `useEffect` qui boucle ou lit une valeur périmée.

## Choisir l'emplacement de l'état

| Besoin | Solution |
|---|---|
| État d'un seul composant | `useState`, `useReducer` si plusieurs champs liés |
| Partagé par quelques composants proches | remonter l'état au parent commun |
| Valeur globale qui change peu (thème, utilisateur, langue) | Context |
| État client global qui change souvent | Zustand (ou Redux Toolkit si déjà présent) |
| **Données du serveur** (listes, détails, cache) | TanStack Query si présent ; sinon hook maison avec annulation |
| État dans l'URL (filtres, onglet, page) | `useSearchParams` : partageable et survit au rechargement |

Ne pas dupliquer une donnée dérivée dans un état : la calculer pendant le rendu (`const total = items.reduce(...)`), avec `useMemo` seulement si c'est coûteux.

## Hook de chargement avec annulation

```tsx
function useApi<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    fetch(url, { signal: controller.signal })
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(setData)
      .catch((e) => { if (e.name !== 'AbortError') setError(e); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();          // annule si url change ou démontage
  }, [url]);

  return { data, error, loading };
}
```

Avec axios : `api.get(url, { signal: controller.signal })` et ignorer `axios.isCancel(e)`.

## Hooks utilitaires

```tsx
function useDebounce<T>(value: T, delay = 300): T {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), delay); return () => clearTimeout(t); }, [value, delay]);
  return v;
}

function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try { const s = localStorage.getItem(key); return s ? (JSON.parse(s) as T) : initial; } catch { return initial; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* quota, mode privé */ } }, [key, value]);
  return [value, setValue] as const;
}

function useMediaQuery(query: string) {
  const [m, setM] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = (e: MediaQueryListEvent) => setM(e.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return m;
}
```

## Context bien typé

```tsx
const AuthContext = createContext<AuthValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans <AuthProvider>');
  return ctx;
}
```

Mémoïser la `value` du provider (`useMemo`) sinon tous les consommateurs se re-rendent à chaque rendu du provider.

## Zustand

```tsx
const useCart = create<CartState>()(persist((set, get) => ({
  items: [],
  add: (item) => set((s) => ({ items: [...s.items, item] })),
  remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
  total: () => get().items.reduce((sum, i) => sum + i.price, 0),
}), { name: 'cart' }));

const items = useCart((s) => s.items);   // sélectionner une tranche, pas tout le store
```

## TanStack Query

```tsx
const { data, isLoading, error } = useQuery({ queryKey: ['user', id], queryFn: () => fetchUser(id), staleTime: 5 * 60_000 });
const qc = useQueryClient();
const save = useMutation({ mutationFn: updateUser, onSuccess: () => qc.invalidateQueries({ queryKey: ['user', id] }) });
```

## Pièges de `useEffect`

- **Closure périmée** : dans un `setInterval` ou un callback, utiliser la mise à jour fonctionnelle `setCount((c) => c + 1)` au lieu de `setCount(count + 1)`.
- **Dépendances manquantes** : un effet qui lit `userId` doit lister `userId`. Ne pas désactiver la règle ESLint `react-hooks/exhaustive-deps` ; restructurer.
- **Boucle infinie** : objet ou tableau créé à chaque rendu dans les dépendances. Le sortir du composant, le mémoïser, ou dépendre d'un primitif (`user.id`).
- **Pas de nettoyage** : chaque abonnement, timer, écouteur ou requête a son `return () => ...`.
- **Effet inutile** : transformer des props en état, ou réagir à un clic, ne demande pas d'effet. Calculer pendant le rendu ou agir dans le gestionnaire d'événement.
- En mode strict (dev), les effets s'exécutent deux fois : c'est voulu, cela révèle un nettoyage manquant.
