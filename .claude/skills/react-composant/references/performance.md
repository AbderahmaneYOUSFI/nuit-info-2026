# Performance React

À lire quand une page est lente, qu'une saisie rame, qu'une liste est longue ou que le bundle est lourd. **Mesurer avant d'optimiser** : React DevTools Profiler (onglet "Profiler", option "Highlight updates"), Lighthouse, `npm run build` pour la taille des chunks.

## Mémoïsation : seulement quand elle sert

- `useMemo` : calcul réellement coûteux (tri/filtre de milliers d'éléments, agrégats) dont les dépendances changent rarement.
- `useCallback` / objets stables : uniquement pour des props passées à un enfant enveloppé dans `memo`, ou des dépendances d'effet.
- `memo(Composant)` : composant coûteux qui reçoit souvent les mêmes props.
- Mémoïser partout par défaut alourdit le code sans gain. Si le projet utilise le React Compiler, la mémoïsation manuelle devient en grande partie inutile.

```tsx
const style = { color: 'red' };                  // constante sortie du composant
function Parent({ items }) {
  const sorted = useMemo(() => [...items].sort(byName), [items]);   // [...] : ne pas trier en place
  const onSelect = useCallback((id) => setSelected(id), []);
  return <ExpensiveList items={sorted} onSelect={onSelect} style={style} />;
}
const ExpensiveList = memo(function ExpensiveList(props) { /* ... */ });
```

## Garder la saisie fluide

```tsx
const [query, setQuery] = useState('');
const [isPending, startTransition] = useTransition();

function onChange(e) {
  setQuery(e.target.value);                                   // urgent : le champ suit la frappe
  startTransition(() => setResults(filterItems(e.target.value))); // interruptible
}
```

Alternatives : `useDeferredValue(query)` ; debounce (300 ms) pour les appels réseau.

## Découpage du code

```tsx
const AdminPanel = lazy(() => import('./AdminPanel'));
<Suspense fallback={<Skeleton />}><AdminPanel /></Suspense>
```

Découper par route et pour les composants lourds rarement affichés (éditeur Monaco, graphiques, visionneuse PDF/DOCX).

## Listes longues

Au-delà de quelques centaines de lignes complexes : virtualisation (`@tanstack/react-virtual`).

```tsx
const parentRef = useRef(null);
const v = useVirtualizer({ count: items.length, getScrollElement: () => parentRef.current, estimateSize: () => 56 });

<div ref={parentRef} style={{ height: 480, overflow: 'auto' }}>
  <div style={{ height: v.getTotalSize(), position: 'relative' }}>
    {v.getVirtualItems().map((row) => (
      <div key={row.key} style={{ position: 'absolute', top: 0, transform: `translateY(${row.start}px)`, height: row.size, width: '100%' }}>
        {items[row.index].name}
      </div>
    ))}
  </div>
</div>
```

## Causes fréquentes de lenteur

| Symptôme | Cause probable | Correction |
|---|---|---|
| Toute la page se re-rend à chaque frappe | état du champ trop haut dans l'arbre | descendre l'état dans le composant du champ |
| Tous les consommateurs d'un Context se re-rendent | `value={{...}}` recréé à chaque rendu | `useMemo` sur la value, ou découper le Context |
| Liste saccadée | clés instables (index, `Math.random()`) | id stable |
| Premier affichage lent | bundle monolithique | `lazy()` par route |
| Requêtes en cascade | chargements séquentiels parent → enfant | charger en parallèle (`Promise.all`) ou remonter le chargement |
| Animation qui rame | animation de `width`/`top` | animer `transform` et `opacity` |
