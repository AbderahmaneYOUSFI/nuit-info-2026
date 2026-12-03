---
name: interface-fun
description: Direction visuelle et animations de Surf Tracker (thème océan, fun et animé) - palette, typographie, tokens CSS, vague signature, recettes motion, ton des textes. Utiliser pour tout écran, composant, style, animation ou texte visible de l'application, et pour toute refonte visuelle.
---

# Interface fun et animée : Surf Tracker

Le public, ce sont des surfeurs réguliers, pas des analystes. L'app doit donner **l'énergie d'une session** : couleurs d'océan, formes arrondies, des animations qui récompensent chaque action. Saisir une session doit être plus rapide et plus amusant que remplir une fiche papier.

## 1. Tokens (à définir dans `src/styles/tokens.css`, jamais de couleur en dur ailleurs)

```css
:root {
  /* Couleurs */
  --ecume: #f2fbff;        /* fond de page */
  --surface: #ffffff;      /* cartes */
  --abysse: #06283d;       /* texte principal */
  --houle: #47657d;        /* texte secondaire */
  --lagon: #00a6c8;        /* accent principal, boutons */
  --lagon-fonce: #007f99;  /* survol, texte sur fond clair */
  --soleil: #ffc145;       /* récompenses, badges, highlights */
  --corail: #ff5d73;       /* alerte pollution, erreurs */
  --algue: #1fb88a;        /* eau propre, succès */

  /* Formes */
  --rayon-s: 10px;
  --rayon-m: 18px;
  --rayon-pilule: 999px;
  --ombre: 0 6px 0 rgb(6 40 61 / 0.12);  /* ombre "posée", pas floue */

  /* Typo */
  --font-titre: 'Fredoka Variable', system-ui, sans-serif;
  --font-texte: 'Nunito Variable', system-ui, sans-serif;
}

/* Mode tunnel (défi Eurotunnel) : sombre, bioluminescent */
[data-theme='dark'] {
  --ecume: #031a29;
  --surface: #0a2b40;
  --abysse: #e6f7ff;
  --houle: #9cc3d9;
  --lagon: #3fe0ff;
  --lagon-fonce: #8cefff;
  --ombre: 0 6px 0 rgb(0 0 0 / 0.35);
}
```

Importer les polices une seule fois dans `src/main.tsx` :
```ts
import '@fontsource-variable/fredoka'
import '@fontsource-variable/nunito'
```

Contrastes : `--abysse` sur `--ecume` et `--surface`, texte blanc sur `--lagon-fonce`. Ne pas mettre de texte blanc sur `--lagon` ou `--soleil` (contraste insuffisant) : utiliser `--abysse`.

## 2. Typographie

- Titres : Fredoka, 600, très gros sur mobile (`clamp(2rem, 8vw, 3.5rem)`) avec une hauteur de ligne serrée (1.05).
- Texte : Nunito, 16 à 18 px, 400 / 700.
- **Les chiffres clés sont des héros** : durée de session, temps cumulé dans l'eau, nombre de sessions. Ils s'affichent en Fredoka, en très gros, et s'animent quand ils changent (compteur qui défile).

## 3. L'élément signature : la vague

Une **vague SVG animée** en bas de l'en-tête (deux ou trois couches de `path` décalées qui ondulent en boucle, `--lagon` à opacités différentes). C'est **la seule animation en boucle permanente** de l'app. Elle réagit à l'app :
- quand une session est enregistrée, elle monte d'un coup puis retombe (« splash ») ;
- en mode tunnel, elle devient bioluminescente (couleurs du thème sombre) ;
- pendant les remous (Eurotunnel), son amplitude augmente.

Composant dans `src/ui/Wave.tsx`. Elle prend des props (`amplitude`, `splash`) et n'a pas d'état caché, ce qui la rend facile à tester.

## 4. Mouvement (`motion/react`)

Envelopper l'app dans `<MotionConfig reducedMotion="user">` : `motion` respecte alors `prefers-reduced-motion` automatiquement.

```ts
// src/styles/motion.ts : réutiliser ces valeurs, ne pas en inventer d'autres
export const ressort = { type: 'spring', stiffness: 320, damping: 22 } as const
export const rebond = { type: 'spring', stiffness: 500, damping: 15 } as const
export const doux = { duration: 0.25, ease: 'easeOut' } as const
```

| Moment | Animation |
|---|---|
| Appui sur un bouton | `whileTap={{ scale: 0.94 }}`, `whileHover={{ y: -2 }}` |
| Session enregistrée | splash de la vague + bulles (8 à 12 cercles qui montent et s'effacent) + compteur qui défile |
| Badge débloqué | le badge arrive en `rebond` avec une rotation de -8° à 0°, puis un éclat `--soleil` |
| Changement d'écran | glissement horizontal court (`AnimatePresence`, `mode="wait"`, `doux`) |
| Choix d'une puce (produit, pollution) | la puce grossit légèrement (`ressort`) et se remplit de couleur |
| Erreur de saisie | petit tremblement horizontal du champ (3 oscillations, 300 ms) |
| Apparition d'une liste | décalage de 40 ms entre les éléments, une seule fois au montage |

Règles :
- Une animation **répond à une action** ou montre un changement d'état. Pas de fondu-glissé décoratif sur chaque section.
- Rien de plus de 600 ms, sauf la vague en boucle.
- Animer seulement `transform` et `opacity` (fluide sur mobile).
- `prefers-reduced-motion` : la vague s'arrête, les bulles disparaissent, les changements restent visibles par la couleur et le texte.

## 5. Composants et formes

- Boutons principaux : pilule `--lagon-fonce`, texte blanc, Fredoka, `--ombre` posée qui s'écrase au clic (`translateY(4px)` et ombre réduite).
- Saisie par **gros boutons et puces** plutôt que par champs texte : produits utilisés, pollution observée et fréquentation se choisissent au pouce, chaque option a son emoji (🧴 crème solaire, 🚬 cigarette, 🛢️ hydrocarbures, 🗑️ déchets, 🏄 surfeurs…).
- Compteurs de fréquentation en boutons `−` / `+` géants, pas en `<input type="number">`.
- Cartes : `--surface`, `--rayon-m`, bordure 2 px `rgb(6 40 61 / 0.08)`. La hiérarchie change le rayon : pilule pour les actions, `--rayon-m` pour les cartes, `--rayon-s` pour les petites étiquettes.
- Mobile d'abord : tout se fait au pouce sur un écran de 360 px, et la zone d'action principale reste en bas de l'écran.

## 6. Ton des textes

Tutoiement, phrases courtes, vocabulaire de surfeur sans en faire trop.

| Au lieu de | Écrire |
|---|---|
| « Enregistrer » | « Valider ma session 🤙 » |
| « Aucune donnée » | « Pas encore de session. Va te mouiller ! » |
| « Erreur : champ invalide » | « L'heure de sortie doit être après l'entrée. » |
| « Données synchronisées » | « Tes 2 sessions sont arrivées chez Surfrider 🌊 » |

Les emojis sont permis **dans les textes de l'interface** (dans les dictionnaires i18n), jamais dans les noms de code.

## 7. Accessibilité (non négociable)

- `<button>` pour les actions, `aria-pressed` sur les puces à bascule, `aria-label` sur les boutons qui ne contiennent qu'un emoji ou une icône.
- Les emojis décoratifs sont dans `<span aria-hidden="true">`.
- Focus clavier visible : `outline: 3px solid var(--soleil); outline-offset: 2px`.
- Les changements d'état importants (session enregistrée, hors connexion) sont annoncés avec `role="status"`.

## 8. Vérifier

1. `npm run dev`, puis regarder l'écran en largeur mobile (360 px) et desktop.
2. Tester avec `prefers-reduced-motion` activé (DevTools → Rendering → Emulate CSS media feature).
3. Tester le thème sombre : `document.documentElement.dataset.theme = 'dark'`.
4. Se demander : est-ce que ça donne envie de l'ouvrir en sortant de l'eau ? Sinon, retirer une décoration et renforcer la récompense.
