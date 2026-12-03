# 🌊 Nuit de l'Info 2026 : suivi des surfeurs et de leur exposition au milieu

Projet réalisé pendant la **Nuit de l'Info 2026** (nuit du 3 au 4 décembre 2026).

Le sujet principal est porté par **Surfrider Foundation Europe** : construire une application qui accompagne les surfeurs dans leur pratique et qui remonte à l'association des données utiles sur la qualité des eaux littorales.

Deux défis partenaires s'ajoutent au sujet principal :

| Défi | Partenaire | Thème | Documentation |
|---|---|---|---|
| 🚆 **Mission sous la Manche** | Getlink / Eurotunnel | Résilience et expérience utilisateur (mode hors connexion) | [Eurotunnel/README.md](Eurotunnel/README.md) |
| 🏭 **Développez façon TPS** | Toyota Motor Manufacturing France | Sécurité, qualité, kaizen (CI + SonarCloud) | [TOYOTA/README_CLI_TOYOTA.md](TOYOTA/README_CLI_TOYOTA.md) |

---

## 📋 Sommaire

1. [Le sujet principal](#1-le-sujet-principal)
2. [Ce que fait l'application](#2-ce-que-fait-lapplication)
3. [Données collectées](#3-données-collectées)
4. [Articulation avec les défis](#4-articulation-avec-les-défis)
5. [Organisation du dépôt](#5-organisation-du-dépôt)
6. [Installation et lancement](#6-installation-et-lancement)
7. [Tests et qualité](#7-tests-et-qualité)
8. [Conventions de travail pendant la nuit](#8-conventions-de-travail-pendant-la-nuit)
9. [Équipe](#9-équipe)

---

## 1. Le sujet principal

> Sujet complet : [LaNuitDeLInfo2026-Sujet-3-Surfeurs-2020.pdf](LaNuitDeLInfo2026-Sujet-3-Surfeurs-2020.pdf)

**Le constat.** Un tiers des surfeurs déclarent avoir déjà eu une otite, une gastro-entérite ou une irritation de la peau après une session. Les eaux littorales subissent des pollutions bactériologiques, des pollutions chimiques et des déchets. Or la surveillance européenne de ces eaux n'est obligatoire qu'en été.

**Le besoin de Surfrider.** L'association demande une surveillance toute l'année. Pour appuyer cette demande, elle a besoin de données sur la pratique : fréquence des sessions, temps passé dans l'eau, observations sur le milieu. Aujourd'hui, ces données sont recueillies sur des **fiches papier** remplies par des surfeurs volontaires. C'est fastidieux et impossible à étendre à grande échelle.

**Les trois enjeux fixés par le sujet :**

1. **Motiver les surfeurs** à utiliser l'application à chaque session. Ils consultent déjà webcams, météo et prévisions de houle avant d'aller à l'eau : l'application doit regrouper ces informations pour éviter de multiplier les outils.
2. **Collecter des données complètes sans freiner l'usage.** Saisir une session doit être plus rapide que la fiche papier. Il n'existe aujourd'hui aucun outil de suivi après la session, comme il en existe pour la course à pied ou le vélo.
3. **Visualiser et exporter les données** pour le travail d'expertise de Surfrider et son plaidoyer européen sur la qualité des eaux de baignade.

**Public visé :** les surfeurs réguliers, qui pratiquent plusieurs fois par mois toute l'année.

---

## 2. Ce que fait l'application

| Côté | Fonctionnalité | Enjeu couvert |
|---|---|---|
| **Avant la session** | Fiche du spot regroupant houle, marée, vent et webcam | Motivation (un seul outil) |
| **Pendant / après** | Saisie rapide d'une session : spot, heure d'entrée et de sortie, durée calculée | Collecte sans friction |
| **Après la session** | Déclaration des produits utilisés et des pollutions observées (déchets, odeurs, couleur de l'eau) | Collecte |
| **Après la session** | Signalement de symptômes dans les jours qui suivent (otite, gastro, irritation) | Collecte, lien santé / exposition |
| **Suivi personnel** | Historique, temps cumulé dans l'eau, statistiques par spot, badges | Motivation |
| **Surfrider** | Tableau de bord, carte des spots, export CSV des données anonymisées | Visualisation et export |

> Cette liste décrit la cible fonctionnelle. Cochez au fur et à mesure dans la [checklist de suivi](#suivi-davancement).

---

## 3. Données collectées

Le modèle de données reprend les champs déjà suivis par Surfrider (liste non exhaustive du sujet) :

**Identification du prélèvement / de la session**
- ville, spot, nom du waterman ;
- date, heure de début et de fin de baignade, durée (hh:mm).

**Le waterman (surfeur, kitesurfeur…)** : produits utilisés dans la journée
- crème solaire, crème hydratante, maquillage, parfum ou déodorant ;
- cigarette, essence, engrais ou pesticides, peintures, autre.

**Fréquentation du spot**
- nombre de baigneurs ;
- nombre de pratiquants d'activités nautiques ;
- bateaux : de pêche, de loisir, à voile.

**Observations ajoutées par l'équipe**
- pollution visible (déchets, mousse, couleur, odeur) ;
- symptômes déclarés après la session.

> 🔒 Les données personnelles sont réduites au strict nécessaire. L'export destiné à Surfrider ne contient pas d'identité nominative.

---

## 4. Articulation avec les défis

**Eurotunnel : mode « Traversée sous la Manche ».** Un surfeur est souvent sur une plage où le réseau passe mal. Le mode hors connexion exigé par Eurotunnel sert donc aussi directement le sujet principal : une session saisie sans réseau est stockée en local puis envoyée au retour de la connexion. Détails dans [Eurotunnel/README.md](Eurotunnel/README.md).

**Toyota : qualité continue.** Ce dépôt est branché sur la CI Toyota. Chaque push sur `main` déclenche tests, couverture, analyse SonarCloud et scan des dépendances. Mise en place pas à pas dans [TOYOTA/README_CLI_TOYOTA.md](TOYOTA/README_CLI_TOYOTA.md).

---

## 5. Organisation du dépôt

```text
nuit_info/
├── README.md                                   ← ce fichier
├── LaNuitDeLInfo2026-Sujet-3-Surfeurs-2020.pdf ← sujet principal (Surfrider, non versionné)
├── index.html                                  ← point d'entrée Vite
├── package.json / package-lock.json            ← dépendances et scripts npm
├── vite.config.ts                              ← config Vite et Vitest (couverture v8 / LCOV)
├── src/
│   ├── main.tsx                                ← montage React
│   ├── App.tsx (+ App.test.tsx)                ← page principale
│   ├── domain/                                 ← logique métier pure, testée unitairement
│   │   └── session.ts (+ session.test.ts)      ← durée d'une session de surf
│   └── test/setup.ts                           ← configuration des tests
├── Eurotunnel/
│   ├── README.md                               ← défi « Mission sous la Manche »
│   └── Eurotunnel-Nuit de l_informatique.pdf   ← énoncé du défi (non versionné)
├── TOYOTA/
│   ├── README_CLI_TOYOTA.md                    ← défi « Développez façon TPS »
│   └── TOYOTA - Nuit de l_informatique.pdf     ← énoncé du défi (non versionné)
└── .github/workflows/
    └── appeler-tps-challenge.yml               ← fichier d'appel Toyota (NE PAS MODIFIER)
```

Les PDF des sujets sont exclus du dépôt par le `.gitignore`. La logique métier va dans `src/domain/`, à côté de ses tests `*.test.ts`.

---

## 6. Installation et lancement

**Stack :** React 19, TypeScript, Vite, Vitest (avec jsdom et Testing Library), oxlint. Ce choix permet de cumuler les deux défis : PWA hors connexion pour Eurotunnel, couverture LCOV pour Toyota.

**Prérequis :** Git, Node.js 20 ou plus récent, npm.

```bash
git clone https://github.com/AbderahmaneYOUSFI/nuit-info-2026.git
cd nuit-info-2026
npm ci            # installe les dépendances à partir du lockfile
npm run dev       # serveur de développement
npm run build     # build de production
npm run preview   # sert le build (nécessaire pour tester le service worker hors connexion)
npm run lint      # analyse statique (oxlint)
```

---

## 7. Tests et qualité

```bash
npm test                                                                 # tests unitaires (vitest run)
npm run test:watch                                                       # tests en mode watch pendant le développement
npm test -- --coverage --coverage.provider=v8 --coverage.reporter=lcov   # couverture, comme la CI Toyota
npm audit --audit-level=high                                             # vulnérabilités des dépendances
```

Objectifs fixés par le défi Toyota :
- **couverture d'au moins 60 %** ;
- **Quality Gate SonarCloud vert** à chaque push ;
- aucune vulnérabilité critique ou haute.

---

## 8. Conventions de travail pendant la nuit

- **Petits commits fréquents**, au moins 20 sur la nuit et répartis régulièrement. Un test accompagne chaque nouvelle fonctionnalité.
- Messages de commit au format [Conventional Commits](https://www.conventionalcommits.org/fr/) : `feat:`, `fix:`, `test:`, `docs:`, `chore:`.
- Si le Quality Gate passe au rouge, **on corrige dans le commit suivant** avant d'ajouter quoi que ce soit.
- On ne touche **jamais** au fichier `.github/workflows/appeler-tps-challenge.yml`.
- On ne committe **jamais** de secret (`SONAR_TOKEN`, clés d'API).

### Suivi d'avancement

- [x] Dépôt public créé
- [ ] Dépôt branché sur la CI Toyota (SonarCloud, inscription, fichier d'appel)
- [x] Squelette de l'application et premier test
- [ ] Saisie d'une session de surf
- [ ] Produits utilisés et fréquentation du spot
- [ ] Observations de pollution et symptômes
- [ ] Historique et statistiques personnelles
- [ ] Tableau de bord et export pour Surfrider
- [ ] Mode « Traversée sous la Manche » (hors connexion et événements)
- [ ] Activité familiale hors connexion (quiz)
- [ ] Interface bilingue français / anglais

---

## 9. Équipe

| Membre | Rôle |
|---|---|
| _à compléter_ | _à compléter_ |

**Nom d'équipe (inscription Nuit de l'Info et Toyota) :** _à compléter_

---

## Remerciements

- **Surfrider Foundation Europe**, association qui agit depuis 1990 pour la protection de l'océan et de ses usagers ([surfrider.eu](https://www.surfrider.eu)).
- **Getlink / Eurotunnel** et l'IUT du Littoral Côte d'Opale pour le défi « Mission sous la Manche ».
- **Toyota Motor Manufacturing France** et l'UPHF / INSA Hauts-de-France pour le défi « Développez façon TPS ».
- Le bureau de la **Nuit de l'Info** et ses partenaires.
