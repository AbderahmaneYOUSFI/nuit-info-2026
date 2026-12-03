---
name: tdd
description: Développement piloté par les tests (cycle rouge-vert-refactor) pour une nouvelle fonctionnalité, une correction de bug ou un changement de comportement, quelle que soit la stack. Utiliser avant d'écrire le code d'implémentation, quand l'utilisateur demande du TDD, "écris d'abord les tests", ou pour corriger un bug avec un test de non-régression.
---

# TDD : tests d'abord

## Principe

Écrire le test. Le voir échouer. Écrire le code minimal pour le faire passer. Nettoyer.

**Si on n'a pas vu le test échouer, on ne sait pas s'il teste la bonne chose.**

```
PAS DE CODE DE PRODUCTION SANS UN TEST QUI ÉCHOUE D'ABORD
```

S'applique à : nouvelles fonctionnalités, corrections de bugs, refactorings, changements de comportement. Exceptions à valider avec l'utilisateur : prototype jetable, code généré, fichiers de configuration.

Code écrit avant le test ? Le mettre de côté et repartir du test. Ne pas le garder "comme référence" : on finirait par l'adapter, ce qui revient à tester après.

## Le cycle

### 1. ROUGE : écrire un test qui échoue

Un seul comportement, un nom clair, du vrai code (mocks seulement si inévitable).

```python
def test_retente_trois_fois_avant_succes():
    tentatives = 0
    def operation():
        nonlocal tentatives
        tentatives += 1
        if tentatives < 3:
            raise ConnectionError("échec")
        return "ok"

    assert retry(operation) == "ok"
    assert tentatives == 3
```

Mauvais exemple : `test_retry_marche` qui vérifie seulement `mock.call_count == 3` (nom vague, teste le mock).

### 2. Vérifier le rouge (obligatoire)

```bash
pytest tests/test_retry.py::test_retente_trois_fois_avant_succes -v
```

- Le test **échoue** (pas une erreur de syntaxe ou d'import).
- Le message d'échec est celui attendu.
- Il échoue parce que la fonctionnalité manque.

Le test passe déjà ? Il teste un comportement existant : le corriger. Il plante ? Corriger l'erreur et relancer jusqu'à un échec propre.

### 3. VERT : code minimal

Le plus simple qui fait passer le test. Pas d'options "pour plus tard" (YAGNI), pas d'amélioration d'autre code.

### 4. Vérifier le vert (obligatoire)

- Le test passe.
- **La suite complète du projet** passe (`pytest`, `npm test`, `./gradlew test`, `flutter test`), pas seulement le fichier.
- Sortie propre : pas d'erreur ni d'avertissement.

Le test échoue : corriger le code, pas le test. Un autre test échoue : corriger maintenant. Tout échec vu, même non causé par soi, est signalé.

### 5. REFACTOR

Seulement au vert : supprimer la duplication, renommer, extraire. Les tests restent verts, aucun comportement ajouté.

Puis test suivant pour le comportement suivant.

## Correction de bug

1. ROUGE : un test qui reproduit le bug (`test_refuse_un_email_vide`).
2. Le voir échouer avec le symptôme réel.
3. VERT : corriger la cause.
4. Contrôle : annuler temporairement le correctif, le test **doit** échouer ; remettre le correctif, il passe.

Pas de correction de bug sans test. Pour trouver la cause, voir le skill `debug-methodique`.

## Bons tests

| Qualité | Bon | Mauvais |
|---|---|---|
| Minimal | Une chose. "et" dans le nom : découper. | `test_valide_email_et_domaine_et_espaces` |
| Clair | Le nom décrit le comportement | `test1` |
| Montre l'intention | Montre l'API souhaitée | Cache ce que le code doit faire |

Règles détaillées (nommer la casse attrapée, valeurs écrites à la main, mocks au bon niveau, contrôle par mutation) : skill `strategie-tests`.

## Bloqué ?

| Problème | Solution |
|---|---|
| Je ne sais pas comment tester | Écrire l'API rêvée et l'assertion d'abord. Demander. |
| Test trop compliqué | Le design est trop compliqué : simplifier l'interface. |
| Il faut tout mocker | Code trop couplé : injecter les dépendances. |
| Mise en place énorme | Extraire des helpers ; si c'est encore lourd, simplifier le design. |

## Excuses à ne pas croire

| Excuse | Réalité |
|---|---|
| "Trop simple pour être testé" | Le code simple casse aussi. Le test prend 30 secondes. |
| "Je testerai après" | Un test écrit après passe tout de suite : il ne prouve rien et suit le code plutôt que le besoin. |
| "J'ai testé à la main" | Non rejouable, non tracé, cas oubliés sous pression. |
| "Supprimer des heures de travail, c'est du gâchis" | Le temps est déjà dépensé ; garder du code non fiable coûte plus. |
| "Il faut d'abord explorer" | D'accord : explorer, jeter, puis repartir en TDD. |
| "Le code existant n'a pas de tests" | On l'améliore : ajouter les tests de la zone touchée. |

Signaux d'alerte : code avant test, test qui passe du premier coup, impossible d'expliquer pourquoi il a échoué, "juste cette fois". Dans tous les cas : revenir au test.

## Checklist avant de dire "fini"

- [ ] Chaque nouvelle fonction ou méthode a un test
- [ ] Chaque test a été vu en échec, pour la bonne raison
- [ ] Code minimal pour chaque test
- [ ] Suite complète verte, sortie propre
- [ ] Vrai code testé (mocks seulement si inévitable)
- [ ] Cas limites et erreurs couverts

Sources : obra/superpowers (MIT) — skills/test-driven-development
