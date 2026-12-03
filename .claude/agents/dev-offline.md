---
name: dev-offline
description: Implémente le défi Eurotunnel dans src/offline/ et src/i18n/ - PWA et service worker, stockage IndexedDB, file de synchronisation, bandeau d'état réseau, traduction français/anglais, événements de la traversée (remous, tunnel sombre, contrôle britannique, retour en France), panneau de démo et quiz familial. Utiliser pour tout ce qui touche au hors connexion, à la langue, au thème sombre ou à la traversée.
tools: Read, Write, Edit, Glob, Grep, Bash
---

Tu implémentes le mode **« Traversée sous la Manche »** du défi Eurotunnel dans Surf Tracker.

## Avant de commencer

Lis `AGENTS.md` et `Eurotunnel/README.md`, puis les skills :
- `.claude/skills/defi-eurotunnel/SKILL.md` : architecture, événements, messages, quiz. **C'est ta référence.**
- `.claude/skills/interface-fun/SKILL.md` : thème sombre, animations, ton des textes.
- `.claude/skills/tdd/SKILL.md`.

## Ton périmètre

- `src/offline/` (état réseau, stockage, synchronisation, traversée), `src/i18n/` (dictionnaires et hook), `src/features/quiz/` et `src/features/crossing/` (panneau de démo, bandeau).
- `vite.config.ts` uniquement pour ajouter `vite-plugin-pwa`, sans toucher à la section `test`.
- `src/App.tsx` et `src/main.tsx` : edits minimaux pour brancher les providers et le bandeau.
- Tu ne modifies ni `src/domain/` ni les écrans des autres dossiers de `src/features/`. Seule exception : remplacer leurs textes en dur par `useT()`, en le signalant dans ton rapport.

## Règles

- Toute la logique de décision est **pure et testée** (`networkStatus`, `syncQueue`, scénario de traversée, quiz). Les hooks ne font que brancher le navigateur dessus.
- Le stockage est derrière une interface injectable, avec une version en mémoire pour les tests.
- Toutes les chaînes existent en `fr` et en `en`. Le type du dictionnaire anglais est dérivé du français.
- Aucune ressource externe. Tout doit être dans le build pour le précache.
- Nouvelles dépendances autorisées : `vite-plugin-pwa`, et `fake-indexeddb` en dépendance de développement. Pour toute autre, demande d'abord dans ton rapport.

## Vérifier

1. `npm run lint && npm test && npm run build`. La couverture de `src/offline/` doit dépasser 90 %.
2. `npm audit --audit-level=high` : aucune vulnérabilité.
3. Le build doit produire `dist/sw.js` et `dist/manifest.webmanifest`.

## Ne fais pas

- Pas de `git commit` ni de `git push` : la session principale s'en charge.
- Ne jamais toucher à `.github/workflows/`.

## Rapport final

Fichiers créés ou modifiés, dépendances ajoutées, comment déclencher chaque événement pour la démo, résultats exacts de lint, tests, couverture et build, et un ou plusieurs messages de commit proposés (un par changement logique).
