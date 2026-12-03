---
name: defi-toyota
description: Discipline de production du défi Toyota TPS - commits réguliers sur main, tests et couverture, Quality Gate SonarCloud, audit des dépendances, lecture et correction d'un scan rouge. Utiliser avant chaque commit ou push, quand un scan Toyota échoue, quand SonarCloud signale un problème, ou pour faire le point sur le score.
---

# Défi Toyota : produire façon TPS

Le défi récompense la **qualité et la régularité**, pas le nombre de fonctionnalités. Le guide de mise en place complet est dans `TOYOTA/README_CLI_TOYOTA.md`.

## Ce qui rapporte (et ce qui coûte)

| Règle | Effet sur le score |
|---|---|
| Au moins 20 commits, répartis sur les 8 heures | Éligibilité, jusqu'à 10 pts de régularité (Heijunka) |
| Couverture d'au moins 60 % | 10 pts |
| Gate rouge corrigé dans le commit suivant | +3 pts par régression corrigée, jusqu'à 10 pts (Jidoka) |
| Aucun gate rouge plus de 30 min | +5 pts |
| Progression régulière de la qualité | jusqu'à 20 pts (pente Kaizen) |
| Aucune vulnérabilité critique ou haute | 5 pts |
| Dernier scan en régression | −5 pts |
| Gate rouge à la fin | −10 pts |
| Projet hors sujet | −50 pts |

## Routine pour chaque commit

1. Un commit = **un petit changement logique avec ses tests**. Viser un commit toutes les 15 à 25 minutes, jamais de gros commit en fin de nuit.
2. Avant de committer :
   ```bash
   npm run lint && npm test && npm run build
   npm run coverage          # vérifier que la couverture ne baisse pas
   ```
3. Indexer les fichiers nommément (`git add src/features/session/...`), pas `git add -A`.
4. Message Conventional Commits en français : `feat(session): choix du spot`, `test(domain): cas limites de durée`, `fix(sync): file vidée deux fois`.
5. `git push origin main`, puis vérifier le scan :
   ```bash
   gh run list --workflow=appeler-tps-challenge.yml --limit 3
   gh run watch          # suivre le scan en cours
   ```

On committe **directement sur `main`** : le workflow Toyota ne se déclenche que sur un push vers `main`.

## Quand le scan est rouge

C'est le Jidoka : on arrête la ligne et on corrige **avant toute nouvelle fonctionnalité**.

```bash
gh run view --log-failed      # lire l'étape qui échoue
```

| Étape en échec | Que faire |
|---|---|
| Jidoka — Contrôle de conformité | Problème d'inscription ou de fichier d'appel. Ne **jamais** modifier le fichier d'appel. Voir la section Dépannage de `TOYOTA/README_CLI_TOYOTA.md`. |
| Tests — validation du projet | Relancer `npm test` en local, corriger le test ou le code (skill `debug-methodique`). |
| Scan qualité SonarCloud | Ouvrir le projet `AbderahmaneYOUSFI_nuit-info-2026` sur sonarcloud.io, onglet *Issues* du nouveau code, corriger les bugs, vulnérabilités, code smells majeurs et duplications. |
| Supply chain — audit dépendances | `npm audit --audit-level=high`, puis `npm audit fix` ou mise à jour ciblée. |

## Ce que SonarCloud reproche le plus souvent

- Fonctions trop complexes : découper (complexité cognitive au-dessus de 15).
- Code dupliqué : extraire un composant ou une fonction de `src/domain/`.
- Nouveau code non couvert : le Quality Gate regarde la couverture **du nouveau code**, d'où un test dans chaque commit.
- `console.log` oubliés, variables inutilisées, `any`.
- Accessibilité : `<div onClick>` au lieu de `<button>`, images sans `alt`.
- `Math.random()` signalé comme « security hotspot » : acceptable pour un jeu (quiz), à justifier dans SonarCloud si ça bloque.

## Interdits (disqualification ou pénalité)

- Modifier, reformater ou renommer `.github/workflows/appeler-tps-challenge.yml` (vérifié par hash SHA-256).
- Ajouter `secrets: inherit` ou des exclusions SonarCloud.
- Committer `SONAR_TOKEN` ou tout autre secret.
- Finir la nuit sur un scan rouge ou en régression : le dernier commit doit être propre et vérifié.

## Faire le point

- Leaderboard (mis à jour toutes les 15 min) : https://haingue.github.io/nuitdelinfo2026/
- Nombre de commits de la nuit : `git rev-list --count --since="2026-12-03 16:30" main`
