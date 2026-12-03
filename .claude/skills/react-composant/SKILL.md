---
name: react-composant
description: Créer ou modifier un composant, une page ou une modale React (Vite, Tailwind, framer-motion), en respectant les conventions du projet et en gérant les états chargement/erreur/vide. Utiliser pour toute tâche d'interface React : nouveau composant, nouvelle page, formulaire, modale, refonte visuelle.
---

# Composant React

## 1. Avant d'écrire

- Lire `package.json` : version de React, routeur, librairie de formulaires (react-hook-form + zod ?), icônes (lucide-react ?), animations (framer-motion ?), Tailwind v3 ou v4.
- Ouvrir un composant voisin et reprendre : structure des fichiers, client HTTP (instance axios partagée, intercepteurs d'auth), tokens de couleurs, composants UI déjà existants (Button, Modal, Card...). **Réutiliser avant de recréer.**
- Modifier l'existant par edits ciblés ; ne pas réécrire un fichier entier.

## 2. Structure type

```jsx
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import api from "../api/client";          // le client existant du projet

export default function ItemList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api.get("/items")
      .then((r) => { if (!cancelled) setItems(r.data); })
      .catch((e) => { if (!cancelled) setError(e.response?.data?.detail ?? "Erreur de chargement"); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  if (loading) return <Skeleton />;
  if (error) return <p className="text-red-600">{error}</p>;
  if (items.length === 0) return <EmptyState />;

  return (
    <ul className="grid gap-3">
      {items.map((it) => (
        <motion.li key={it.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          {it.name}
        </motion.li>
      ))}
    </ul>
  );
}
```

Toujours traiter les **4 états** : chargement, erreur, vide, données.

## 3. Règles

- **Modales** : rendre via `createPortal(..., document.body)` pour éviter les problèmes de `z-index`/`overflow` ; fermer avec Échap et clic sur le fond ; bloquer le scroll du body.
- **Clés de liste** : un id stable, jamais l'index si la liste peut être réordonnée.
- **Formulaires** : react-hook-form + zod si présents ; désactiver le bouton pendant l'envoi ; afficher les erreurs du backend.
- **Contenu externe** : jamais de `dangerouslySetInnerHTML` sur une donnée utilisateur ou LLM ; pour du markdown, `react-markdown` sans `rehype-raw`.
- **Accessibilité** : `<button>` pour les actions (pas de `<div onClick>`), `aria-label` sur les boutons-icônes, contrastes suffisants, focus clavier visible, `role="alert"` sur les messages d'erreur.
- **État** : ne jamais muter (`items.push`, `obj.x = ...`) ; créer une nouvelle valeur. Ne pas stocker en état ce qui se calcule à partir des props.
- **Effets** : chaque abonnement, timer ou requête a sa fonction de nettoyage ; dépendances complètes (ne pas désactiver `react-hooks/exhaustive-deps`) ; mise à jour fonctionnelle `setX((x) => ...)` dans les timers.
- **Erreurs de rendu** : une error boundary (classe ou `react-error-boundary`) autour des zones à risque, pour qu'un composant cassé n'emporte pas toute la page.
- **TypeScript** : props typées, pas de `any` ; `npx tsc --noEmit` doit passer (voir le skill `typescript`).
- Pas d'emojis dans le code sauf demande.

## 4. Direction visuelle

1. **Charte ou design system du projet** : la suivre, réutiliser ses tokens et composants.
2. **Préférences déjà exprimées par l'utilisateur** : elles priment. Exemple déjà demandé sur un projet : police Inter, cartes en verre dépoli (`bg-white/70 backdrop-blur-md border border-white/40`), ressorts framer-motion (`{ type: "spring", stiffness: 300, damping: 25 }`), boutons d'action avec dégradé + icône plutôt que liens gris, information clé en gros et détail en secondaire.
3. **Rien d'imposé** : construire une direction propre au produit et éviter les défauts d'interface générée (voir `references/direction-visuelle.md`).

Dans tous les cas : hiérarchie nette, pas de murs de texte, animations réservées aux réponses à une action, `prefers-reduced-motion` respecté, responsive jusqu'au mobile.

## 5. Pour aller plus loin

| Sujet | Fichier | Quand le lire |
|---|---|---|
| Hooks et état | `references/hooks-et-etat.md` | hook personnalisé, choix Context / Zustand / TanStack Query, `useEffect` qui boucle |
| React 19 | `references/react-19.md` | `useActionState`, `useOptimistic`, `use()`, Server Components (Next.js) |
| Performance | `references/performance.md` | page lente, saisie qui rame, longue liste, bundle lourd |
| Migration | `references/migration-classes.md` | moderniser un composant classe |
| Design | `references/direction-visuelle.md` | nouvelle interface sans charte imposée |

Tests de composants : skill `tests-frontend`.

## 6. Vérifier

1. Parse rapide du fichier modifié :
   ```bash
   node -e "require('@babel/parser').parse(require('fs').readFileSync('FICHIER.jsx','utf8'),{sourceType:'module',plugins:['jsx']});console.log('OK')"
   ```
2. `npm run lint` (et `npx tsc --noEmit` en TypeScript), puis `npm run build` si le changement est conséquent.
3. Ouvrir la page dans le navigateur et vérifier la console (erreurs, warnings de clés), les 4 états, le clavier et l'affichage mobile.

Sources : Jeffallan/claude-skills (MIT) — skills/react-expert ; anthropics/skills (Apache 2.0) — skills/frontend-design
