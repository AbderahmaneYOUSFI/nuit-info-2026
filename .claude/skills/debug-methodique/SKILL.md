---
name: debug-methodique
description: Méthode de débogage pas à pas pour trouver la cause racine d'un bug (erreur, comportement inattendu, régression, test qui échoue) au lieu de patcher le symptôme. Utiliser quand l'utilisateur dit "ça marche pas", "erreur", "bug", "pourquoi X", ou colle une stacktrace.
---

# Débogage méthodique

## Règle d'or

```
AUCUN CORRECTIF SANS AVOIR TROUVÉ LA CAUSE RACINE
```

Tant que la phase 1 n'est pas terminée, ne proposer aucun correctif. Corriger un symptôme, c'est garantir que le bug revient ailleurs. La méthode s'applique **surtout** quand on est pressé, quand le correctif "semble évident" ou quand une première tentative a déjà échoué : elle est plus rapide que les essais au hasard.

## Phase 1 : enquêter sur la cause

1. **Lire l'erreur en entier.** La dernière ligne d'une stacktrace Python donne le type ; la première frame dans le code du projet (pas dans les librairies) donne l'endroit. En JS, regarder la console navigateur ET l'onglet Réseau (statut + corps de réponse). Noter fichiers, lignes, codes d'erreur : la solution y est souvent écrite.
2. **Reproduire.** Obtenir une commande, une requête `curl` ou un scénario précis qui déclenche le bug à coup sûr. Pas reproductible : collecter plus de données, ne pas deviner.
3. **Regarder ce qui a changé.** `git diff`, `git log -p` récent, nouvelles dépendances, config, variables d'environnement, différences entre machines.
4. **Systèmes à plusieurs couches** (UI → API → service → BDD, CI → build → déploiement) : avant toute hypothèse, instrumenter **chaque frontière** (ce qui entre, ce qui sort, la config vue à cet endroit), lancer une fois, et lire où la donnée devient fausse. Ensuite seulement, creuser ce composant-là.
5. **Remonter le flux de données.** Si l'erreur apparaît loin dans la pile : d'où vient la mauvaise valeur ? Qui a appelé avec cette valeur ? Remonter jusqu'à la source et corriger là, pas au point où ça plante. Technique détaillée : [references/remonter-cause-racine.md](references/remonter-cause-racine.md).

## Phase 2 : comparer avec ce qui marche

- Trouver dans le même code un cas **similaire qui fonctionne** (une autre route, un autre composant, la version d'avant).
- Lister **toutes** les différences, même celles qui "ne peuvent pas compter".
- Si on applique un modèle (doc officielle, exemple), le lire **en entier**, pas en diagonale.

## Phase 3 : une hypothèse à la fois

- Écrire l'hypothèse : "Je pense que X est la cause parce que Y."
- La tester avec le **plus petit changement possible**, une variable à la fois.
- Ça ne marche pas : nouvelle hypothèse. Ne pas empiler un deuxième correctif sur le premier.
- Si on ne comprend pas : le dire ("je ne comprends pas X"), chercher, demander.

## Phase 4 : corriger

1. **Écrire d'abord un test qui échoue** et reproduit le bug (skill `tdd`). À défaut de framework, un script de reproduction.
2. **Un seul correctif**, sur la cause racine. Pas de "tant que j'y suis", pas de refactoring mélangé. Ne pas ajouter un `try/except` qui avale l'erreur.
3. **Vérifier** : le test passe, la suite complète passe, le scénario d'origine est réglé (skill `verification-avant-fin`).
4. Après coup, envisager des **validations à plusieurs couches** pour rendre le bug impossible : [references/defense-en-profondeur.md](references/defense-en-profondeur.md).
5. **Nettoyer** les logs temporaires.

### 3 correctifs ratés = problème d'architecture

Compter les tentatives. Moins de 3 : retour en phase 1 avec les nouvelles informations. **3 ou plus : s'arrêter.** Si chaque correctif révèle un nouveau problème ailleurs (état partagé, couplage), le modèle lui-même est en cause. En discuter avec l'utilisateur avant une 4e tentative.

## Signaux d'alerte : revenir en phase 1

- "Je corrige vite, j'enquêterai après."
- "Essayons de changer X pour voir."
- Plusieurs changements avant de relancer les tests.
- "C'est sûrement X" sans preuve ; "je ne comprends pas tout mais ça devrait marcher".
- Proposer une liste de correctifs sans avoir suivi le flux de données.
- "Encore une tentative" après deux échecs.
- L'utilisateur demande "ça ne se produit pas déjà ?", "arrête de deviner", "on est bloqués ?".

| Excuse | Réalité |
|---|---|
| "Le bug est simple, pas besoin de méthode" | Les bugs simples ont aussi une cause ; la méthode va vite sur eux. |
| "Urgence, pas le temps" | Les essais au hasard coûtent plus cher que l'enquête. |
| "J'écrirai le test après avoir vérifié le correctif" | Un correctif non testé ne tient pas. |
| "Je vois le problème, je corrige" | Voir le symptôme n'est pas comprendre la cause. |

## Quand il n'y a vraiment pas de cause interne

Si l'enquête montre un problème d'environnement, de timing ou externe : documenter ce qui a été vérifié, mettre en place une gestion adaptée (retry, timeout, message clair) et des logs pour la prochaine fois. Mais la plupart des "pas de cause" sont des enquêtes incomplètes.

Tests instables liés au timing : [references/attente-par-condition.md](references/attente-par-condition.md).

## Causes fréquentes à vérifier en premier

**Backend Python / FastAPI**
- Le serveur tourne encore sur l'ancien code (reload raté, `__pycache__` obsolète, plusieurs processus sur le même port).
- Variable d'environnement absente ou `.env` pas chargé depuis le bon répertoire.
- Ordre des routes : une route paramétrée capture une route fixe.
- Session async : relation lazy-loadée → `MissingGreenlet` ; oubli de `await` ; oubli de `commit`.
- JSON en base modifié en place sans réassignation → changement non persisté.
- 422 : le corps envoyé ne correspond pas au schéma Pydantic ; lire le `detail`.

**Frontend React**
- CORS ou proxy Vite mal configuré (l'appel part sur le mauvais port).
- Token expiré / intercepteur d'auth qui ne s'applique pas.
- État obsolète dans une closure (`useEffect` avec dépendances manquantes).
- Clés de liste instables → rendu incohérent.

**Environnement**
- Port déjà utilisé, conteneur Docker arrêté, base non migrée.
- Version de Node/Python différente de celle attendue.
- Fichier différent sous Windows (fins de ligne, chemins avec `\`, encodage non UTF-8).

## Rendu à l'utilisateur

Expliquer : cause racine, preuve (log, requête, ligne de code), correctif appliqué, comment il a été vérifié. Si la cause n'est pas certaine, le dire.

Sources : obra/superpowers (MIT) — skills/systematic-debugging
