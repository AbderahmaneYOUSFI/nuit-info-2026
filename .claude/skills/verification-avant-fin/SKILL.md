---
name: verification-avant-fin
description: Vérifier par des commandes réelles avant d'annoncer qu'un travail est terminé, corrigé ou que les tests passent. Utiliser avant tout message de réussite ("c'est fait", "corrigé", "les tests passent"), avant un commit, une PR/MR, le passage à la tâche suivante, ou après qu'un sous-agent a déclaré avoir réussi.
---

# Vérifier avant d'annoncer

## Principe

**Des preuves avant les affirmations, toujours.**

```
AUCUNE ANNONCE DE RÉUSSITE SANS UNE VÉRIFICATION FRAÎCHE
```

Si la commande de vérification n'a pas été lancée dans ce message, on ne peut pas dire qu'elle passe.

## Le contrôle

Avant toute affirmation sur l'état du travail :

1. **Identifier** la commande qui prouve l'affirmation.
2. **La lancer** en entier, maintenant.
3. **Lire** toute la sortie : code de retour, nombre d'échecs, avertissements.
4. **Comparer** : la sortie confirme-t-elle l'affirmation ?
   - Non : annoncer l'état réel, avec la preuve.
   - Oui : annoncer, avec la preuve.

## Ce qui prouve quoi

| Affirmation | Preuve nécessaire | Insuffisant |
|---|---|---|
| Les tests passent | Sortie de la suite : 0 échec | Une exécution précédente, "ça devrait passer" |
| Le lint est propre | Sortie du linter : 0 erreur | Un contrôle partiel |
| Le build fonctionne | Commande de build : code 0 | Le lint passe, les logs ont l'air bons |
| Le bug est corrigé | Le scénario d'origine ne reproduit plus | Le code a changé |
| Le test de non-régression marche | Cycle rouge-vert vérifié (voir ci-dessous) | Il passe une fois |
| Le sous-agent a terminé | `git diff` / `git status` montrent les changements | Son rapport dit "succès" |
| La demande est satisfaite | Checklist ligne par ligne de la demande | Les tests passent |
| L'interface marche | Page ouverte, console sans erreur, action testée | Le build passe |

**Test de non-régression** : écrire → lancer (passe) → annuler le correctif → lancer (**doit échouer**) → remettre le correctif → lancer (passe).

**Demande satisfaite** : relire la demande ou le plan, en faire une checklist, vérifier chaque point, signaler les manques.

## Signaux d'alerte

- Employer "devrait", "probablement", "a l'air de".
- Se réjouir avant d'avoir vérifié ("Parfait !", "C'est bon !").
- S'apprêter à committer ou pousser sans vérification.
- Faire confiance au rapport d'un sous-agent.
- Se contenter d'une vérification partielle.
- Toute formulation qui laisse entendre la réussite sans preuve.

| Excuse | Réalité |
|---|---|
| "Ça devrait marcher maintenant" | Lancer la vérification. |
| "Je suis confiant" | La confiance n'est pas une preuve. |
| "Le linter passe" | Le linter ne compile pas. |
| "L'agent dit que c'est bon" | Vérifier soi-même. |
| "Une vérification partielle suffit" | Partielle ne prouve rien. |

## Quand l'appliquer

Toujours avant : toute annonce de réussite ou de fin, un commit, une PR/MR, le passage à la tâche suivante, la délégation d'une suite de travail.

Si une vérification est impossible (pas d'accès, pas de navigateur, service externe), le dire explicitement plutôt que de la sauter en silence.

Sources : obra/superpowers (MIT) — skills/verification-before-completion
