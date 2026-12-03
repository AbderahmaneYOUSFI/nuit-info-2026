# 🏭 Défi Toyota « Développez façon TPS » : mise en place en ligne de commande

> Énoncé officiel : [TOYOTA - Nuit de l_informatique.pdf](TOYOTA%20-%20Nuit%20de%20l_informatique.pdf)
> Retour au projet principal : [../README.md](../README.md) · Autre défi : [Eurotunnel](../Eurotunnel/README.md)

Ce guide résume le dépôt officiel du défi ([Haingue/nuitdelinfo2026](https://github.com/Haingue/nuitdelinfo2026)) et donne les commandes à lancer dans l'ordre.

> **Principe** : il n'y a pas de deuxième projet à coder. Vous branchez la CI Toyota sur le dépôt de votre projet principal (ici, l'application Surfrider). Toyota analyse ensuite votre code à chaque push sur `main` : tests, couverture, SonarCloud, dépendances (Trivy) et régularité des commits.

---

## Le défi en bref

| | |
|---|---|
| **Porté par** | Toyota Motor Manufacturing France (TMMF), usine d'Onnaing près de Valenciennes |
| **Hub** | UPHF / INSA Hauts-de-France |
| **Thème** | Sécurité, qualité, kaizen |
| **Lots** | **P1** : carte cadeau Amazon de 50 € et veste Toyota collector par membre, session de mentorat avec l'équipe IT&D, visite du site TMMF (si possible), goodies. **P2** : session de mentorat, visite du site TMMF (si possible), goodies. **P3** : goodies. |

**Construisez votre usine logicielle, façon Toyota Production System.** Quel que soit le thème de la nuit, ce défi récompense la **discipline de production** : Quality Gate vert, tests, couverture, régularité des commits et trajectoire d'amélioration continue (Kaizen).

> **Le produit qui gagne n'est pas celui qui fait le plus de fonctionnalités. C'est celui qui sort de la ligne avec la meilleure qualité.**

### Éléments attendus (énoncé officiel)

- Un **dépôt GitHub public** pour le projet de l'équipe, actif de l'inscription jusqu'à la clôture du défi.
- Le **fichier d'appel du workflow Toyota**, strictement conforme au modèle fourni (non modifiable).
- Une **branche `main` protégée** : le merge est bloqué si le Quality Gate SonarCloud est rouge.
- Un **token SonarCloud** propre à l'équipe, créé par le propriétaire du dépôt et stocké dans le secret `SONAR_TOKEN`.
- L'**empreinte d'identité** générée à l'inscription, présente dans le fichier d'appel.
- **Au moins 20 commits** sur la nuit, pour que la trajectoire d'amélioration continue ait un sens.
- Un projet **testé et scanné** : les tests doivent produire un rapport de couverture (JaCoCo, pytest-cov ou LCOV/Vitest).

### Application à notre projet

- Le dépôt scanné est celui de l'**application Surfrider** (voir [../README.md](../README.md)). Les dossiers `TOYOTA/` et `Eurotunnel/` ne contiennent que de la documentation et ne gênent pas l'analyse.
- Dépôt : **[AbderahmaneYOUSFI/nuit-info-2026](https://github.com/AbderahmaneYOUSFI/nuit-info-2026)**.
- Stack : **React + TypeScript + Vite, tests avec Vitest et `@vitest/coverage-v8`** (déjà installés à la même version, `npm test` lance `vitest run`). Voir la [section 5](#javascript--typescript-vitest-obligatoire-pour-la-couverture).
- La logique du mode hors connexion du défi Eurotunnel (état réseau, file de synchronisation, événements de la traversée, quiz) est du code pur, facile à tester : c'est une bonne source de couverture.

---

## 0. Prérequis (sur votre machine)

| Outil | Vérification | Installation (Windows) |
|---|---|---|
| Git | `git --version` | `winget install Git.Git` |
| GitHub CLI | `gh --version` | `winget install GitHub.cli` |
| Connexion GitHub | `gh auth status` | `gh auth login` |
| Votre stack | `node -v` / `python --version` / `java -version` | voir la section 5 |

---

## 1. Créer le dépôt GitHub public (le propriétaire du dépôt)

```bash
# Depuis le dossier de votre projet principal
git init -b main
git add .
git commit -m "chore: initialisation du projet"
gh repo create MON-EQUIPE/MON-PROJET --public --source=. --push
```

Vérifiez que la branche par défaut est bien **`main`**, car le workflow ne se déclenche que sur `main` :

```bash
gh repo view --json defaultBranchRef -q .defaultBranchRef.name   # doit afficher : main
```

Ajoutez les autres membres comme collaborateurs. Toyota compte les commits de toute l'équipe.

```bash
gh api -X PUT repos/MON-EQUIPE/MON-PROJET/collaborators/PSEUDO_GITHUB -f permission=push
```

---

## 2. SonarCloud (le propriétaire du dépôt uniquement)

1. Connectez-vous sur https://sonarcloud.io/login **avec GitHub**.
2. Choisissez **« Import repository from GitHub »** puis sélectionnez votre dépôt.
3. Notez la **clé d'organisation**. Elle apparaît dans l'URL `sonarcloud.io/VOTRE-CLE` et dans la liste https://sonarcloud.io/account/organizations.
   ⚠️ Ce n'est pas forcément votre login GitHub.
4. ⚠️ **Désactivez l'analyse automatique** : projet → *Administration* → *Analysis Method* → décochez **Automatic Analysis**. Sinon le scan Toyota plante avec l'erreur « *You are running CI analysis while Automatic Analysis is enabled* ».
5. Générez un token sur https://sonarcloud.io/account/access-tokens (par exemple avec le nom `nuitdelinfo2026`).

Enregistrez le token comme secret GitHub, sans jamais le committer :

```bash
gh secret set SONAR_TOKEN --repo MON-EQUIPE/MON-PROJET
# collez le token puis appuyez sur Entrée (sans espace ni retour à la ligne)
gh secret list --repo MON-EQUIPE/MON-PROJET   # SONAR_TOKEN doit apparaître
```

---

## 3. Inscription au défi

Ouvrez l'issue d'inscription :

```bash
gh issue create --repo Haingue/nuitdelinfo2026 --web
# choisissez le modèle « 🏭 Inscription au TPS Challenge »
```

Lien direct : https://github.com/Haingue/nuitdelinfo2026/issues/new?template=inscription.yml

Remplissez :
- le **nom de l'équipe** : il doit être unique et sera repris tel quel partout ;
- l'**URL du dépôt public** ;
- la **clé d'organisation SonarCloud** (étape 2.3) ;
- la case d'acceptation du règlement.

Le bot répond dans l'issue avec **« ✅ Inscription validée »** et un bloc YAML **personnalisé**. Ce bloc contient votre `team-name`, votre `identity-hash` (l'empreinte d'identité) et votre `sonar-org`.

---

## 4. Ajouter le fichier d'appel (⚠️ point le plus sensible)

Le fichier s'appelle **`.github/workflows/appeler-tps-challenge.yml`**.

> **Toute modification, même d'un seul caractère, entraîne la disqualification.** Le contenu est vérifié par hash SHA-256 à chaque exécution.

**Méthode la plus sûre** : créez le fichier **depuis l'interface web GitHub** (*Add file* → *Create new file*). Collez le bloc copié avec le bouton de copie du bloc de code dans l'issue, puis faites le commit sur `main`. Récupérez ensuite le fichier en local :

```bash
git pull origin main
```

Pièges à éviter :
- un éditeur qui transforme les apostrophes `'` en apostrophes typographiques, ou les tirets en tirets longs ;
- un copier-coller depuis un rendu Markdown qui supprime des retours à la ligne ;
- l'ajout de `secrets: inherit` (interdit) ;
- un reformatage du fichier par Prettier ou un autre outil. Excluez-le de vos formateurs, par exemple avec la ligne `.github/workflows/appeler-tps-challenge.yml` dans `.prettierignore`.

> Bon à savoir : les fins de ligne Windows (CRLF) et les espaces en fin de ligne sont ignorés par le contrôle.

Pour info, la structure du fichier généré est la suivante. **Ne la recopiez pas à la main**, prenez celle du bot :

```yaml
name: "TPS Challenge — Appel de l'usine qualité"
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  issues: read
jobs:
  tps-challenge:
    uses: Haingue/nuitdelinfo2026/.github/workflows/quality.yml@v1
    with:
      team-name: "<votre équipe>"
      identity-hash: "<empreinte fournie par le bot>"
      sonar-org: "<votre clé SonarCloud>"
    secrets:
      SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}
```

Pour lancer un scan manuellement et suivre son exécution :

```bash
gh workflow run appeler-tps-challenge.yml
gh run watch
```

---

## 5. Tests et couverture selon votre stack

La CI Toyota **détecte votre stack automatiquement** et lance les tests avec couverture. Votre travail consiste à avoir des tests qu'elle sait trouver. Objectif : **au moins 60 % de couverture**, ce qui donne les 10 points maximum.

### JavaScript / TypeScript (Vitest obligatoire pour la couverture)

```bash
npm install -D vitest @vitest/coverage-v8   # les DEUX à la même version
```

`package.json` :

```json
{
  "scripts": {
    "test": "vitest run"
  }
}
```

- Utilisez **`vitest run`** et non `vitest`, qui reste en mode watch.
- Committez le fichier de lock (`package-lock.json`, `pnpm-lock.yaml` ou `yarn.lock`). La CI lance `npm ci` ou `pnpm install --frozen-lockfile` et échoue sans lui.
- Placez les tests dans des fichiers `*.test.ts` ou `*.spec.ts`.
- Avec Jest à la place de Vitest, les tests passent mais **aucune couverture n'est envoyée** à SonarCloud, ce qui donne 0 point de couverture.

Vérification en local, comme le fait la CI :

```bash
npm test -- --coverage --coverage.provider=v8 --coverage.reporter=lcov
```

### Python (pytest)

```bash
pip install pytest pytest-cov
```

- Les tests doivent s'appeler `test_*.py` ou `*_test.py`, sinon ils ne sont pas détectés.
- Ajoutez un `requirements.txt` ou un `pyproject.toml` à la racine du projet. La CI installe les dépendances à partir de ce fichier.
- SonarCloud analyse le code en **Python 3.11**.

Vérification en local :

```bash
pytest --cov=. --cov-report=xml:coverage.xml
```

### Java (Maven ou Gradle, par exemple Spring Boot)

- Placez les tests dans `src/test/java/...`, avec des noms en `*Test.java` ou `*Tests.java`.
- JaCoCo est géré automatiquement par la CI.

Vérification en local :

```bash
mvn test        # ou : ./gradlew test
```

### Ce que SonarCloud ignore (imposé par Toyota)

- **Exclus de l'analyse** : `dist/`, `vendor/`, `node_modules/`, `*.min.js`, ainsi que les dossiers `dto/`, `entity/` et `model/`.
- **Exclus du calcul de couverture** : `*.test.*`, `*.spec.*`, `test/` et `tests/`.
- ⚠️ Vous n'avez **pas le droit** d'ajouter vos propres exclusions, car le scan doit porter sur tout le code.

---

## 6. Protéger la branche `main`

Cette protection est obligatoire dans le règlement : le merge doit être bloqué si le Quality Gate est rouge.

Protection de base (interdire les force-push et la suppression de la branche) :

```bash
gh api -X PUT repos/MON-EQUIPE/MON-PROJET/branches/main/protection \
  --input - <<'EOF'
{
  "required_status_checks": null,
  "enforce_admins": false,
  "required_pull_request_reviews": null,
  "restrictions": null,
  "allow_force_pushes": false,
  "allow_deletions": false
}
EOF
```

Ensuite, dans **Settings → Branches → main**, cochez **« Require status checks to pass »** et ajoutez le check **`tps-challenge / Scan qualité SonarCloud`**. Il n'apparaît dans la liste qu'après une première exécution du workflow.

> ⚠️ **Point à faire confirmer par les organisateurs** : le workflow Toyota ne se déclenche **que sur un push vers `main`**, jamais sur une pull request. Si vous rendez ce check obligatoire, GitHub peut refuser vos push directs sur `main`, et les PR resteront en attente d'un check qui ne viendra jamais. Avant la nuit, posez la question dans une [issue d'entraide](https://github.com/Haingue/nuitdelinfo2026/issues/new?template=entraide.yml) pour connaître la configuration attendue.

---

## 7. Pendant la nuit : la routine qui rapporte des points

| Règle | Pourquoi |
|---|---|
| **Au moins 20 commits**, répartis régulièrement sur les 8 heures | Éligibilité, plus jusqu'à 10 pts de Heijunka (pas de rush final) |
| Petits commits avec un test à chaque fois | Couverture ≥ 60 % (10 pts) |
| **Gate rouge → corrigé dans le commit suivant** | +3 pts par régression corrigée, +10 pts de Jidoka, +5 pts si aucun gate ne reste rouge plus de 30 min |
| Commencer avec un projet simple et propre, puis améliorer | La pente de progression vaut 20 pts |
| Ne jamais finir sur une régression | −5 pts si le dernier scan régresse, −10 pts si le gate est rouge à la fin |
| `npm audit fix` / dépendances à jour | 5 pts si aucune vulnérabilité critique ou haute |
| Rester dans le thème de la nuit | −50 pts si le projet est hors sujet |

Commandes utiles :

```bash
gh run list --workflow=appeler-tps-challenge.yml --limit 5   # derniers scans
gh run view --log-failed                                      # logs du job en échec
npm audit --audit-level=high                                  # (Node) vulnérabilités
```

Leaderboard (mis à jour toutes les 15 min) : https://haingue.github.io/nuitdelinfo2026/

---

## 8. Dépannage express

| Erreur | Solution |
|---|---|
| `Aucun fichier d'inscription trouvé pour l'équipe` | L'inscription n'est pas validée, ou le `team-name` diffère de celui de l'issue. |
| `Empreinte d'identité invalide` | Recollez **votre** bloc depuis **votre** issue d'inscription. |
| `Fichier d'appel non conforme` | Supprimez le fichier et recréez-le via l'interface web GitHub (section 4). |
| `Le repository doit être public` | Settings → General → *Change visibility* → Public, puis relancez le workflow. |
| `401` / `403` / `SONAR_TOKEN invalide` | Régénérez le token, puis relancez `gh secret set SONAR_TOKEN`. |
| `Automatic Analysis is enabled` | SonarCloud → Administration → Analysis Method → désactivez l'analyse automatique. |
| `not authorized to access this organization` | La clé d'organisation SonarCloud est fausse : ouvrez une issue d'entraide. |
| Échec de « Vérifier le Quality Gate » | Ce n'est pas un bug, c'est le Jidoka. Corrigez ce que SonarCloud signale, puis poussez. |
| Couverture à 0 % | Node : Vitest ou `@vitest/coverage-v8` manquant. Python : tests mal nommés. |

Le guide complet de dépannage se trouve dans [docs/DEBOGAGE.md](https://github.com/Haingue/nuitdelinfo2026/blob/main/docs/DEBOGAGE.md).
⚠️ Ne collez **jamais** votre `SONAR_TOKEN` dans une issue.

---

## ✅ Checklist avant la nuit

- [ ] Dépôt GitHub **public**, branche par défaut `main`
- [ ] Coéquipiers ajoutés comme collaborateurs
- [ ] Dépôt importé dans SonarCloud par le propriétaire, **analyse automatique désactivée**
- [ ] Secret `SONAR_TOKEN` présent dans le dépôt
- [ ] Inscription validée (« ✅ Inscription validée » dans l'issue)
- [ ] `.github/workflows/appeler-tps-challenge.yml` collé **tel quel** et exclu des formateurs
- [ ] Au moins un test, et la commande de couverture fonctionne en local
- [ ] Lockfile committé (Node) ou `requirements.txt` présent (Python)
- [ ] Branche `main` protégée
- [ ] Premier scan lancé : `gh workflow run appeler-tps-challenge.yml` puis `gh run watch`
