---
name: defi-eurotunnel
description: Mode "Traversée sous la Manche" du défi Eurotunnel - fonctionnement hors connexion (service worker, IndexedDB, file de synchronisation), bandeau d'état réseau, événements de la traversée (remous, tunnel sombre, bascule anglais/français), quiz familial bilingue et panneau de démo. Utiliser pour toute tâche hors connexion, PWA, synchronisation, i18n, thème sombre ou activité familiale.
---

# Défi Eurotunnel : Mission sous la Manche

L'énoncé complet et la checklist sont dans `Eurotunnel/README.md`. L'idée clé : **un surfeur sur la plage vit la même chose qu'un passager dans le tunnel**, avec un réseau faible ou absent. Le mode hors connexion sert donc aussi le sujet Surfrider.

Critères du jury : originalité et côté ludique, qualité du mode hors connexion, intérêt de l'activité familiale, clarté des messages, rapidité de compréhension, intégration au projet principal.

## Architecture (`src/offline/`)

```
src/offline/
├── networkStatus.ts      # pur : calcule 'online' | 'degraded' | 'offline' à partir de signaux
├── useNetworkStatus.ts   # hook : écoute online/offline + ping périodique, appelle networkStatus
├── syncQueue.ts          # pur : ajout, retrait, nouvelle tentative (opère sur un tableau)
├── storage.ts            # IndexedDB (sessions + file d'attente), derrière une petite interface
├── useSync.ts            # hook : vide la file au retour du réseau
└── crossing/
    ├── events.ts         # pur : liste des événements et scénario de traversée
    └── useCrossing.ts    # hook : déroule le scénario, applique thème, langue, remous
```

Règle : **toute la logique de décision est pure et testée** (`networkStatus`, `syncQueue`, `events`). Les hooks ne font que brancher le navigateur sur cette logique. C'est aussi ce qui fait monter la couverture du défi Toyota.

### État réseau

- `online` : `navigator.onLine` vrai et le ping répond en moins de 2 s.
- `degraded` : le ping répond en plus de 2 s, ou `navigator.connection.effectiveType` vaut `slow-2g` ou `2g`.
- `offline` : événement `offline`, ou ping en échec.
- `navigator.onLine` seul ne suffit pas, il peut être vrai sans réseau réel.
- Le panneau de démo peut **forcer** un état (prioritaire sur les signaux réels).

### Stockage et synchronisation

- Une session saisie est **toujours** écrite d'abord en local (IndexedDB), puis ajoutée à la file d'envoi. Le réseau n'est jamais sur le chemin de la saisie.
- Au passage à `online`, la file se vide dans l'ordre. En cas d'échec, l'élément reste dans la file avec un compteur de tentatives.
- Pas encore de backend : l'envoi passe par une interface `SessionSender` remplaçable par un faux en test et en démo.
- Tests : interface de stockage injectée (version en mémoire en test), ou `fake-indexeddb` si on teste `storage.ts` directement.

### Service worker (PWA)

- `vite-plugin-pwa` (Workbox) : précache du build (HTML, JS, CSS, polices, traductions, questions du quiz) et `manifest.webmanifest` pour rendre l'app installable.
- Ne s'active qu'avec `npm run build && npm run preview`.
- Aucune ressource externe (CDN) : tout doit être dans le build.

## Événements de la traversée

| Événement | Effet | Implémentation |
|---|---|---|
| 🌊 Remous | l'écran tremble légèrement, la vague s'agite | classe `remous` sur `<body>` pendant 2 s (keyframes CSS), amplitude de `Wave` augmentée. Rien si `prefers-reduced-motion`. |
| 🟣 Tunnel | mode sombre | `document.documentElement.dataset.theme = 'dark'` (tokens du skill `interface-fun`) |
| 🇬🇧 Contrôle britannique | interface en anglais | langue i18n `en` et message « Welcome to the United Kingdom! » |
| 🇫🇷 Retour côté français | retour au français | langue i18n `fr` et message « Bienvenue en France ! » |
| 🎲 Pause en famille | activité hors connexion | ouverture du quiz « Océan propre » |

**Scénario de traversée** (`events.ts`) : une liste ordonnée `{ at: minute, event }` sur 35 minutes (départ de Coquelles, tunnel, remous, contrôle britannique, pause en famille, arrivée à Folkestone), avec un facteur d'accélération pour la démo (35 min en 70 s). Le trajet inverse inverse l'ordre des langues.

**Panneau de démo** : bouton flottant 🚆 qui ouvre un panneau permettant de lancer la traversée, de déclencher chaque événement un par un, et de forcer l'état réseau. C'est l'outil principal de la démo devant le jury.

## Messages (clarté = critère du jury)

- Bandeau d'état toujours visible quand on n'est pas `online`, avec `role="status"` :
  - dégradé : « 🐢 Connexion faible : tes données restent sur ton téléphone » ;
  - hors ligne : « 📴 Hors connexion : l'app continue de marcher. 2 sessions en attente » ;
  - retour en ligne : « 🌊 Tes 2 sessions sont arrivées chez Surfrider ».
- Chaque changement d'état s'annonce une fois avec un toast animé, puis reste dans le bandeau.
- Toutes ces chaînes existent en `fr` **et** en `en`.

## i18n (`src/i18n/`)

- Deux dictionnaires typés `fr.ts` et `en.ts` avec les mêmes clés (le type de `en` est dérivé de `fr`, une clé manquante est donc une erreur de compilation).
- Un contexte `LanguageProvider` + hook `useT()`. Pas de librairie externe nécessaire.
- Tout texte visible passe par `useT()`.

## Quiz familial « Océan propre »

- Questions dans `src/features/quiz/questions.ts`, chacune en `fr` et `en`, adaptées aux enfants : temps de dégradation des déchets, bons gestes à la plage, animaux marins, rôle de Surfrider.
- Logique pure et testée (`quiz.ts`) : tirage sans répétition (graine injectable en test), score, série de bonnes réponses.
- Mode « défi bilingue » : la question s'affiche dans une langue et les réponses dans l'autre.
- Animations du skill `interface-fun` : bonne réponse = bulles et `rebond`, mauvaise = léger tremblement et explication.
- Zéro requête réseau pendant le jeu.

## Vérifier

1. `npm test` : la logique pure (`networkStatus`, `syncQueue`, `events`, `quiz`) est couverte.
2. `npm run build && npm run preview`, puis DevTools → Réseau → **Hors connexion**, puis recharger la page : l'app s'affiche.
3. Saisir une session hors ligne, elle apparaît « en attente ». Repasser en ligne, le compteur revient à 0.
4. Dérouler la traversée complète depuis le panneau 🚆 et vérifier chaque événement, en français puis en anglais.
