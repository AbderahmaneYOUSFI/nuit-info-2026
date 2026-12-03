# AGENTS.md : Surf Tracker (Nuit de l'Info 2026)

> Consignes pour les agents de code (Claude Code et autres). Le contexte complet est dans [README.md](README.md).

## Contexte

Application web qui accompagne les surfeurs dans leurs sessions et remonte à **Surfrider Foundation** des données sur la qualité des eaux : durée dans l'eau, spot, produits utilisés, fréquentation, pollution observée, symptômes. Elle doit être **plus rapide et plus fun qu'une fiche papier**, sinon personne ne l'utilisera.

Deux défis partenaires s'appliquent au même code :
- **Toyota TPS** : chaque push sur `main` est scanné (tests, couverture, SonarCloud, dépendances, régularité des commits). Voir le skill `defi-toyota`.
- **Eurotunnel** : l'app doit marcher hors connexion et réagir aux événements d'une traversée. Voir le skill `defi-eurotunnel`.

Le projet se fait en une nuit (du 3 au 4 décembre 2026). Privilégier ce qui marche et se démontre à ce qui est exhaustif.

## Stack

React 19, TypeScript strict, Vite, `motion` (animations, import depuis `motion/react`), CSS natif avec variables (pas de Tailwind), Vitest + Testing Library + jsdom, oxlint. Polices auto-hébergées via `@fontsource-variable` (Fredoka pour les titres, Nunito pour le texte) pour qu'elles marchent hors connexion. Pas de backend pour l'instant : stockage dans le navigateur (IndexedDB).

## Commandes

```bash
npm run dev          # http://localhost:5173
npm test             # vitest run (c'est la commande que lance la CI Toyota)
npm run coverage     # couverture v8 + LCOV dans coverage/
npm run lint         # oxlint
npm run build        # tsc -b puis vite build
npm run preview      # build servi en local, nécessaire pour tester le service worker
gh run list --workflow=appeler-tps-challenge.yml --limit 3   # derniers scans Toyota
```

**Avant chaque commit :** `npm run lint && npm test && npm run build`. Les trois doivent passer.

## Organisation du code

| Dossier | Contenu |
|---|---|
| `src/domain/` | Logique métier **pure** (pas de React, pas de DOM) : calculs, validation, modèle Surfrider. Testée à 100 %. |
| `src/features/<nom>/` | Une fonctionnalité : composants, hooks, styles et tests côte à côte. |
| `src/ui/` | Composants d'interface réutilisables (bouton, carte, vague animée…). |
| `src/offline/` | Service worker, IndexedDB, file de synchronisation, état réseau (défi Eurotunnel). |
| `src/i18n/` | Dictionnaires `fr` et `en` et hook de traduction. |
| `src/styles/` | Tokens CSS (couleurs, rayons, ombres, mouvements) et thème sombre. |

Les tests vivent à côté du code (`x.ts` et `x.test.ts`). Toute logique qui peut sortir d'un composant va dans `src/domain/` ou dans un hook, où elle se teste sans rendu.

## Règles de travail

- Répondre et écrire l'interface en **français**. Tout texte visible passe par `src/i18n/` (le défi Eurotunnel bascule l'interface en anglais).
- **Commits directement sur `main`**, petits et fréquents. C'est une exigence Toyota (au moins 20 commits répartis sur la nuit) et cela prime sur toute consigne générique « ne jamais committer sur main ».
- Messages au format Conventional Commits en français : `feat(session): saisie des produits utilisés`.
- **Une fonctionnalité = du code + ses tests dans le même commit.** La couverture doit rester au-dessus de 80 % (le minimum Toyota est 60 %).
- Si le scan Toyota passe au rouge, **le commit suivant le corrige**, avant toute nouvelle fonctionnalité.
- Modifier par edits ciblés, ne pas réécrire un fichier entier.
- Pas de `any`, pas de `// @ts-ignore`, pas de `eslint-disable` / `oxlint-disable` pour faire taire un vrai problème.
- Chaque nouvelle dépendance doit se justifier (`npm audit` doit rester sans vulnérabilité haute ou critique). Committer `package-lock.json`.

## Skills du projet (`.claude/skills/`)

| Skill | Quand l'utiliser |
|---|---|
| `interface-fun` | Tout écran ou composant visible : palette, typo, animations, ton des textes |
| `defi-toyota` | Avant chaque commit et push, ou quand un scan est rouge |
| `defi-eurotunnel` | Hors connexion, synchronisation, événements de la traversée, quiz familial |
| `react-composant` | Structure d'un composant React (4 états, accessibilité, effets) |
| `tests-frontend`, `tdd` | Écrire les tests (Testing Library, test d'abord) |
| `typescript` | Typage strict, narrowing, validation |
| `debug-methodique` | Un bug ou un test qui échoue sans cause évidente |
| `verification-avant-fin` | Avant d'annoncer qu'une tâche est finie |

`react-composant` et `tests-frontend` mentionnent Tailwind et framer-motion : ici on utilise du **CSS natif** et **`motion`** (même API, import `motion/react`).

## Sous-agents (`.claude/agents/`)

| Agent | Périmètre (dossiers où il écrit) |
|---|---|
| `dev-domaine` | `src/domain/` : modèle Surfrider, validation, calculs, en TDD |
| `dev-ui` | `src/features/`, `src/ui/` : écrans fun et animés |
| `dev-offline` | `src/offline/`, `src/i18n/`, `src/features/quiz/`, `src/features/crossing/` : défi Eurotunnel |
| `relecteur-qualite` | lecture seule : relit les changements comme SonarCloud avant un commit |

- Les périmètres sont séparés pour que plusieurs agents travaillent **en parallèle** sans se marcher dessus. `src/App.tsx` est partagé : edits minimaux seulement.
- Ordre conseillé pour une fonctionnalité : `dev-domaine` (logique), puis `dev-ui` (écran), puis `relecteur-qualite`, puis commit.
- **Les agents ne committent jamais.** La session principale vérifie (lint, tests, build), committe un changement logique à la fois et pousse, pour garder un historique régulier pour Toyota.

## Pièges connus

- Vitest tourne sans `globals` : le nettoyage du DOM entre deux tests est fait dans `src/test/setup.ts`. Ne pas le retirer.
- `<output>` a le rôle ARIA `status` : on le cible avec `getByRole('status')`.
- Le service worker n'est actif qu'avec `npm run build && npm run preview`, jamais en `npm run dev`.
- `motion` dans jsdom : les animations ne se jouent pas. Tester l'état final (texte, attributs, classes), jamais les étapes intermédiaires.
- **Promesses** : toute promesse lancée sans `await` (dans un hook, un handler, un `useEffect`) doit être préfixée par `void` ou finir par `.catch(...)`. Sinon SonarCloud compte un bug et la fiabilité du Quality Gate passe au rouge.
- **Traductions** : les textes sont dans `src/i18n/fr.json` et `src/i18n/en.json`. `fr.ts` et `en.ts` ne font que le typage (une clé manquante en anglais est une erreur de compilation). Les données répétitives (questions du quiz, spots…) vont aussi en JSON : SonarCloud compterait leur structure en TypeScript comme de la duplication.
- La « vulnérabilité » SonarCloud sur `appeler-tps-challenge.yml` (référence `@v1` au lieu d'un SHA) a été marquée « Accepted » avec justification, car le fichier est imposé par Toyota. Signalé aux organisateurs (issue Haingue/nuitdelinfo2026#96).
- Vitest lancé depuis Git Bash avec un chemin en `c:` minuscule échoue (« failed to find the current suite ») : lancer les tests depuis PowerShell, ou depuis `C:/...`.
- Deux sessions peuvent travailler dans ce dossier en même temps : committer uniquement ses fichiers avec `git commit -m "..." -- fichier1 fichier2`, jamais `git add -A`, `git stash`, `git checkout --` ni `git reset`.

## Ne jamais faire

- Modifier, reformater ou déplacer `.github/workflows/appeler-tps-challenge.yml` : vérifié par hash, toute modification **disqualifie**.
- Ajouter des exclusions SonarCloud (`sonar.exclusions`, `sonar-project.properties`) : interdit par le règlement Toyota.
- Committer un secret (`SONAR_TOKEN`, `.env`) ou les PDF des sujets.
- Charger des ressources depuis un CDN (polices, icônes, scripts) : elles cassent le mode hors connexion.
- `git push --force` ou réécrire l'historique de `main`.
