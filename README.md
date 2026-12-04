<div align="center">

<img src="docs/readme/hero.svg" alt="Surf Tracker, Nuit de l'Info 2026 : une nuit étoilée au-dessus de l'océan, une planche de surf flotte sur les vagues" width="100%">

**Une nuit, une équipe, un océan à protéger.**
Codé du coucher au lever du soleil, du 3 au 4 décembre 2026.

[Le sujet](#la-mission-de-la-nuit) · [L'app](#lapp-en-un-coup-dœil) · [Sujet Surfrider](#le-sujet-surfrider) · [Défi Eurotunnel](#le-défi-eurotunnel) · [Défi Toyota](#le-défi-toyota) · [Lancer le projet](#lancer-le-projet)

</div>

---

## La mission de la nuit

Un surfeur sur trois a déjà attrapé une otite, une gastro ou une irritation de la peau après une session. L'Europe ne surveille la qualité des eaux de baignade **qu'en été**. Surfrider Foundation veut une surveillance **toute l'année**, et il lui faut des données pour la réclamer.

Aujourd'hui, ces données arrivent sur des **fiches papier**. Notre pari pour la nuit :

> Si saisir une session est plus rapide et plus fun qu'une fiche papier, les surfeurs le feront à chaque fois.

Résultat : **Surf Tracker**, une application web qui accompagne le surfeur avant, pendant et après sa session, qui marche sans réseau, et qui transforme chaque session en donnée utile pour Surfrider.

---

## L'app en un coup d'œil

<table>
  <tr>
    <th>Spot</th>
    <th>Historique</th>
    <th>Badges</th>
  </tr>
  <tr>
    <td><img src="docs/captures/spot.png" alt="Fiche du spot : houle, vent, marée, verdict" width="260"></td>
    <td><img src="docs/captures/historique.png" alt="Historique des sessions et chiffres clés" width="260"></td>
    <td><img src="docs/captures/badges.png" alt="Tableau des badges, trois débloqués" width="260"></td>
  </tr>
  <tr>
    <th>Côté Surfrider</th>
    <th>Dans le tunnel, sans réseau</th>
    <th>Quiz en famille (en anglais)</th>
  </tr>
  <tr>
    <td><img src="docs/captures/surfrider.png" alt="Tableau de bord Surfrider avec export CSV" width="260"></td>
    <td><img src="docs/captures/tunnel-hors-ligne.png" alt="Mode tunnel sombre, hors connexion" width="260"></td>
    <td><img src="docs/captures/quiz.png" alt="Quiz Océan propre en anglais" width="260"></td>
  </tr>
</table>

**Ce qui rend l'app agréable :**
- un **océan en 3D** dans l'en-tête (three.js) : la houle ondule, une planche flotte et **saute à chaque session enregistrée** ;
- des **icônes SVG** partout, pas d'emojis : le rendu est le même sur tous les téléphones ;
- des animations douces (`motion`), coupées si l'utilisateur a demandé moins d'animations ;
- une interface **bilingue** français / anglais, et un **thème sombre** bioluminescent.

---

## Le sujet Surfrider

*Sujet principal, porté par Surfrider Foundation Europe.*

Le sujet fixe trois enjeux. Voici ce qu'on a construit pour chacun.

| Enjeu du sujet | Ce qu'on a fait |
|---|---|
| **Motiver les surfeurs**, éviter qu'ils jonglent entre plusieurs outils | Écran **Spot** : houle, vent (offshore ou onshore), marées du jour, température de l'eau et un verdict (« Bon : fonce à l'eau ! »). Écran **Historique** avec chiffres clés. **7 badges** à débloquer : première vague, lève-tôt, surfeur d'hiver, explorateur… |
| **Collecter des données complètes sans freiner l'usage** | Formulaire pensé pour le pouce en sortant de l'eau : durée calculée toute seule, puces à toucher, compteurs − / +, erreurs affichées à côté du champ. Tous les champs de la fiche papier Surfrider y sont. |
| **Visualiser et exporter** pour l'expertise et le plaidoyer | Écran **Surfrider** : sessions par spot, pollutions les plus signalées, symptômes, temps d'exposition cumulé. **Export CSV anonymisé** : ni nom ni identifiant, et protégé contre l'injection de formules dans un tableur. |

<details>
<summary><b>Les données collectées</b> (reprises de la fiche Surfrider)</summary>

- **La session** : ville, spot, date, heure d'entrée et de sortie de l'eau, durée.
- **Les produits du jour** : crème solaire, crème hydratante, maquillage, parfum ou déo, cigarette, essence, engrais ou pesticides, peintures, autre.
- **La fréquentation** : baigneurs, sports nautiques, bateaux de pêche, de loisir, voiliers.
- **Ajouté par l'équipe** : pollution visible (déchets, mousse, couleur, odeur, hydrocarbures) et symptômes après la session.

L'export pour Surfrider ne contient aucune donnée nominative.

</details>

**Encore à faire après la nuit :** de vraies prévisions de houle (l'écran Spot affiche des données de démonstration, et le dit clairement), la webcam du spot, une carte des spots et un vrai serveur de réception (l'envoi à Surfrider est simulé).

---

## Le défi Eurotunnel

*« Mission sous la Manche », porté par Getlink / Eurotunnel.*

<img src="docs/readme/eurotunnel.svg" alt="Un Shuttle traverse le tunnel sous la Manche : le réseau disparaît, l'app continue de marcher" width="100%">

**Notre idée :** un surfeur sur une plage vit la même chose qu'un passager dans le tunnel. Le réseau passe mal ou pas du tout. Le mode hors connexion demandé par Eurotunnel n'est donc pas un gadget à part : **il sert directement le sujet Surfrider**.

| Ce que demande le défi | Ce qu'on a fait |
|---|---|
| Rester utilisable sans réseau | PWA installable : tout le build est en cache dès la première visite (service worker), océan 3D et polices compris. Aucune ressource ne vient d'un CDN. |
| Garder les fonctions essentielles | La saisie d'une session marche hors ligne. La session est gardée dans **IndexedDB**, mise dans une file d'envoi, puis envoyée toute seule au retour du réseau. |
| Des messages clairs | Un bandeau indique l'état du réseau : « Connexion faible » ou « Hors connexion : l'app continue de marcher », et le nombre de sessions en attente. L'état est vérifié par une vraie requête, pas seulement `navigator.onLine`. |
| Réagir aux événements de la traversée | **Remous** : l'écran tremble et la houle 3D grossit. **Tunnel** : thème sombre. **Contrôle britannique** : l'app passe en anglais. **Retour en France** : retour au français. **Pause en famille** : le quiz s'ouvre. |
| Une activité pour les familles | **Quiz « Océan propre »** : 21 questions pour les enfants (8 tirées au sort par partie), en français et en anglais, avec un mode « défi bilingue » (question dans une langue, réponses dans l'autre). Jouable sans réseau. |

**Pour la démo :** le bouton jaune en forme de train, sur le bord droit, ouvre un panneau qui lance une traversée complète (Coquelles → Folkestone ou l'inverse, accélérée), déclenche chaque événement à la main et force l'état du réseau. Détails techniques dans [Eurotunnel/README.md](Eurotunnel/README.md).

---

## Le défi Toyota

*« Développez façon TPS », porté par Toyota Motor Manufacturing France.*

<img src="docs/readme/toyota.svg" alt="Les commits passent sur un tapis roulant sous le portique du Quality Gate, qui s'allume en vert" width="100%">

Toyota ne note pas les fonctionnalités, mais la **discipline de production**. Chaque push sur `main` passe dans l'usine qualité Toyota : tests, couverture, analyse SonarCloud, scan des dépendances et régularité des commits.

### Ce qu'on a mis en place

| Exigence | Où on en est |
|---|---|
| Couverture d'au moins 60 % | **99 %** de couverture, **446 tests** (Vitest + Testing Library). La logique métier de `src/domain/` est testée à 100 %. |
| Quality Gate SonarCloud vert | Vert depuis 22 h 52, à un scan près (voir Jidoka ci-dessous). Les promesses non attendues sont marquées (`void`) pour ne pas créer de « bug » Sonar, et les données répétitives (questions, traductions) sont en JSON pour éviter la duplication. |
| Au moins 20 commits réguliers | **Plus de 50 commits**, petits, au format Conventional Commits en français, chacun avec ses tests. |
| Aucune vulnérabilité haute ou critique | `npm audit` : aucune vulnérabilité haute ou critique. Chaque nouvelle dépendance est justifiée et sa version est fixée. |
| Jidoka : rouge, on arrête et on corrige | À 23 h 50, un scan est passé au rouge (deux fichiers oubliés dans un commit). Le commit de correction est parti dans la minute, avant toute nouvelle fonctionnalité. |
| Fichier d'appel non modifié | `.github/workflows/appeler-tps-challenge.yml` est la copie exacte du bot, exclue de Prettier. |

**Comment on a tenu le rythme :** avant chaque commit, `npm run lint && npm test && npm run build`. Plusieurs agents de code travaillaient en parallèle, chacun dans son dossier (domaine, interface, hors connexion), et une seule session vérifiait, committait et poussait, un changement logique à la fois.

### Le point bloquant

**1. Le contrôle de conformité nous a rejetés pendant 24 minutes (résolu).**
Nos **6 premiers scans** (de 22 h 28 à 22 h 45) ont échoué à l'étape « Jidoka : contrôle de conformité », avec le message :

```text
Aucun fichier d'inscription trouvé pour l'équipe '(CLUBBIZARRE × AWAVE × AKIIRRAN.MP3)²'
```

Notre inscription était pourtant validée, et le fichier d'appel était la copie exacte du bot. On a cherché la cause dans le code des organisateurs : notre nom d'équipe contient des caractères non ASCII (`×`, `²`), et **deux scripts ne calculent pas le nom de fichier de l'équipe de la même façon**.

| Script des organisateurs | Méthode | Le `×` devient | Fichier obtenu |
|---|---|---|---|
| Inscription (`inscription.yml`, `tr`) | octet par octet | 2 tirets (le `×` fait 2 octets en UTF-8) | `clubbizarre----awave----…` |
| Contrôle (`conformite.py`, `re.sub`) | caractère par caractère | 1 tiret | `clubbizarre---awave---…` |

On a ouvert l'[issue #96](https://github.com/Haingue/nuitdelinfo2026/issues/96) avec le diagnostic. Les organisateurs ont renommé notre fichier d'équipe et **tous les scans sont verts depuis**. Le bug concernait toutes les équipes dont le nom contient un accent ou un caractère spécial.

**2. Une vulnérabilité SonarCloud sur un fichier qu'on n'a pas le droit de toucher (accepté par les organisateurs).**
SonarCloud signale le fichier d'appel imposé par Toyota : il référence le workflow par un tag (`quality.yml@v1`) et non par un SHA de commit. Cette seule alerte fait passer la note de sécurité à C et donc le Quality Gate au rouge. Modifier le fichier disqualifie, et ajouter une exclusion SonarCloud est interdit. On a donc marqué l'alerte **« Accepted » avec une justification**, sans aucune exclusion. L'organisateur a confirmé dans l'issue #96 que c'était la bonne démarche (le tag `v1` lui permet de mettre à jour les scripts de toutes les équipes).

**3. La protection de `main` demandée est incompatible avec le workflow (encore ouvert).**
Le règlement demande une branche `main` dont le merge est bloqué si le Quality Gate est rouge. Or le workflow Toyota ne se lance **que sur un push vers `main`**, jamais sur une pull request. Rendre ce check obligatoire bloquerait nos push directs sur `main`, et une pull request attendrait un check qui ne vient jamais. On a donc protégé `main` contre les force-push et la suppression, sans check obligatoire, en attendant la configuration attendue par les organisateurs.

---

## Lancer le projet

**Stack :** React 19, TypeScript strict, Vite, `motion`, three.js, icônes Lucide, CSS natif avec tokens, Vitest + Testing Library + jsdom, oxlint, `vite-plugin-pwa`. Polices auto-hébergées (Fredoka, Nunito).

**Prérequis :** Git, Node.js 22.12 ou plus récent, npm.

```bash
git clone https://github.com/AbderahmaneYOUSFI/nuit-info-2026.git
cd nuit-info-2026
npm ci            # dépendances depuis le lockfile
npm run dev       # http://localhost:5173
npm test          # tests (la commande lancée par la CI Toyota)
npm run coverage  # couverture v8 + LCOV
npm run lint      # oxlint
npm run build     # build de production
npm run preview   # sert le build : nécessaire pour tester le hors connexion
```

> Le service worker n'est actif qu'avec `npm run build && npm run preview`. Pour tester le hors connexion : ouvrir l'app une fois, puis couper le réseau dans les outils du navigateur.

<details>
<summary><b>Déploiement sur Vercel</b></summary>

Tout est dans [`vercel.json`](vercel.json) : `npm ci` puis `npm run build`, sortie `dist/`, Node 22.12 ou plus récent.

1. Sur [vercel.com/new](https://vercel.com/new), importer le dépôt GitHub. Aucun réglage à changer.
2. Chaque push sur `main` déploie en production, chaque autre branche reçoit une URL de prévisualisation.

En ligne de commande : `npx vercel`, puis `npx vercel --prod`.

- **Service worker** : `sw.js`, `registerSW.js`, `index.html` et le manifeste sont servis sans cache HTTP, pour qu'une nouvelle version arrive dès la visite suivante. Les fichiers de `assets/` (noms avec hash) sont mis en cache un an.
- **Sécurité** : politique CSP stricte (tout vient du même domaine), pas d'intégration en iframe, caméra, micro et géolocalisation désactivés.

</details>

<details>
<summary><b>Organisation du code</b></summary>

```text
src/
├── domain/      logique métier pure, testée à 100 % : modèle Surfrider, validation, durée, statistiques, badges, export CSV
├── features/
│   ├── session/     formulaire de saisie au pouce
│   ├── spot/        fiche du spot (données de démo)
│   ├── history/     historique et chiffres clés
│   ├── badges/      tableau des badges
│   ├── surfrider/   tableau de bord et export CSV
│   ├── navigation/  barre d'onglets
│   ├── crossing/    bandeau réseau, panneau de démo, traversée (Eurotunnel)
│   └── quiz/        quiz « Océan propre » (questions.json)
├── offline/     service worker, IndexedDB, file d'envoi, état réseau, scénario de la traversée
├── i18n/        fr.json / en.json et hook de traduction
├── ui/          composants partagés : icônes, puces, compteur, vague, océan 3D (ocean3d/)
└── styles/      tokens CSS (thème clair et thème tunnel), transitions
```

Les tests vivent à côté du code (`x.ts` et `x.test.ts`). Les consignes pour les agents de code sont dans [AGENTS.md](AGENTS.md).

</details>

<details>
<summary><b>Nos règles pendant la nuit</b></summary>

- Petits commits fréquents, directement sur `main`, chacun avec ses tests.
- Messages au format [Conventional Commits](https://www.conventionalcommits.org/fr/) : `feat(session): …`, `fix: …`, `docs: …`.
- Un scan rouge se corrige dans le commit suivant, avant toute nouvelle fonctionnalité.
- On ne touche jamais au fichier d'appel Toyota, on n'ajoute jamais d'exclusion SonarCloud, on ne committe jamais de secret.
- Pas de `any`, pas de `@ts-ignore`, pas de ressource chargée depuis un CDN.

</details>

---

## L'équipe

**(CLUBBIZARRE × AWAVE × AKIIRRAN.MP3)²**

| Membre | Rôle |
|---|---|
| _à compléter_ | _à compléter_ |

## Merci

- **Surfrider Foundation Europe**, qui protège l'océan et ses usagers depuis 1990 ([surfrider.eu](https://www.surfrider.eu)).
- **Getlink / Eurotunnel** et l'IUT du Littoral Côte d'Opale, pour la « Mission sous la Manche ».
- **Toyota Motor Manufacturing France** et l'UPHF / INSA Hauts-de-France, pour « Développez façon TPS ».
- Le bureau de la **Nuit de l'Info**, ses partenaires, et le café.
