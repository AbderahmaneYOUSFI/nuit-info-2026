# Migrer un composant classe vers les hooks

À lire uniquement si on doit moderniser un composant `class extends React.Component`.

## Faut-il migrer ?

Migrer : composant modifié souvent, logique à réutiliser, besoin de fonctionnalités récentes (Suspense, Server Components).
Ne pas migrer : composant stable qui ne bouge pas, **error boundaries** (pas d'équivalent hook, elles restent en classe ou via `react-error-boundary`), librairie qui exige l'héritage.

Ordre : nouveau code d'abord, puis composants feuilles, puis conteneurs, puis providers. Jamais tout d'un coup.

## Correspondances

| Classe | Hooks |
|---|---|
| `constructor` + `this.state` | `useState` / `useReducer` |
| `componentDidMount` | `useEffect(() => {...}, [])` |
| `componentDidUpdate(prevProps)` | `useEffect(() => {...}, [dep])` |
| `componentWillUnmount` | fonction de nettoyage retournée par `useEffect` |
| `shouldComponentUpdate` / `PureComponent` | `memo(Composant)` |
| `getDerivedStateFromProps` | calcul pendant le rendu (souvent un anti-pattern) |
| `getSnapshotBeforeUpdate` | `useLayoutEffect` (rare) |
| `componentDidCatch` | pas d'équivalent : garder une classe |
| `this.setState(x, callback)` | `setX` + `useEffect` qui observe `x` |
| `createRef` | `useRef` |
| HOC (`withUser(Comp)`) | hook personnalisé (`useUser()`) |
| render props | hook personnalisé |
| `static contextType` / `<Consumer>` | `useContext` |

## Exemple

```tsx
// Avant
class UserProfile extends React.Component<{ id: string }, { user: User | null }> {
  state = { user: null };
  componentDidMount() { this.load(); }
  componentDidUpdate(prev) { if (prev.id !== this.props.id) this.load(); }
  load() { fetchUser(this.props.id).then((user) => this.setState({ user })); }
  render() { return <div>{this.state.user?.name}</div>; }
}

// Après
function UserProfile({ id }: { id: string }) {
  const [user, setUser] = useState<User | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetchUser(id).then((u) => { if (!cancelled) setUser(u); });
    return () => { cancelled = true; };       // évite la mise à jour après changement d'id
  }, [id]);
  return <div>{user?.name}</div>;
}
```

`componentDidMount` + `componentDidUpdate` sur la même prop se fusionnent en un seul effet avec cette prop en dépendance.

## Checklist

Avant : tests sur le composant existant ; liste des méthodes de cycle de vie utilisées ; comportement documenté.
Pendant : dépendances d'effets complètes, nettoyages présents, mises à jour fonctionnelles dans les timers.
Après : tests verts, aucun `eslint-disable` ajouté, comportement identique, types complets.
