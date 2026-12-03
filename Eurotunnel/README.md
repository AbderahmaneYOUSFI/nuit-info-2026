# 🚆 Défi Getlink Eurotunnel : « Mission sous la Manche »

> Énoncé officiel : [Eurotunnel-Nuit de l_informatique.pdf](Eurotunnel-Nuit%20de%20l_informatique.pdf)
> Retour au projet principal : [../README.md](../README.md)

| | |
|---|---|
| **Thème** | Résilience et expérience utilisateur |
| **Hub** | IUT du Littoral Côte d'Opale |
| **Lots** | 1er : goodies Getlink/Eurotunnel et accès prioritaire à un entretien pour un possible stage. 2e et 3e : goodies Getlink/Eurotunnel. |

---

## 1. Le défi en bref

Votre application est embarquée à bord du Shuttle. La traversée sous la Manche dure environ **35 minutes** et la connexion peut être instable.

Il faut ajouter au projet un mode **« Traversée sous la Manche »** : pendant quelques minutes, l'utilisateur doit pouvoir continuer à utiliser l'application malgré une connexion coupée ou fortement dégradée.

Pour rendre l'expérience ludique, l'application réagit à des événements liés à la traversée :

| Événement | Réaction attendue de l'interface |
|---|---|
| 🌊 Remous sous la Manche | l'écran tremble légèrement |
| 🟣 Passage dans le tunnel | passage en mode sombre |
| 🇬🇧 Contrôle britannique | l'interface passe en anglais |
| 🇫🇷 Retour côté français | retour au français |
| 🎲 Pause en famille | activité hors connexion pour passer le temps : quiz, mini-jeu, chasse au trésor ou défi bilingue |

**Objectif :** démontrer que l'application reste utile, compréhensible et agréable même dans des conditions imprévues, tout en proposant une expérience ludique aux familles pendant la traversée.

---

## 2. Critères d'évaluation et éléments attendus

**Critères d'évaluation**
- originalité et aspect ludique ;
- qualité du mode hors connexion ou dégradé ;
- intérêt de l'activité proposée pour les familles ;
- clarté des messages affichés ;
- rapidité de compréhension par l'utilisateur ;
- intégration au projet principal.

**Éléments attendus**
- fonctionnement hors connexion ou avec une connexion fortement dégradée ;
- maintien des fonctionnalités essentielles du projet principal ;
- réaction de l'interface à plusieurs événements liés à la traversée ;
- messages clairs et compréhension immédiate des changements d'état ;
- intégration cohérente avec le sujet principal ;
- expérience adaptée à un usage familial et, si possible, bilingue français / anglais.

---

## 3. Notre réponse : lien avec le sujet Surfrider

Le défi Eurotunnel n'est pas un module isolé. **Un surfeur sur une plage vit la même situation qu'un passager dans le tunnel** : réseau faible ou absent. Le mode hors connexion sert donc les deux sujets.

| Exigence Eurotunnel | Ce que fait notre application |
|---|---|
| Rester utilisable sans réseau | L'application est installable (PWA) et toutes les pages sont en cache. |
| Maintenir les fonctions essentielles | La saisie d'une session de surf fonctionne hors ligne. Les sessions sont stockées sur l'appareil puis envoyées automatiquement au retour du réseau. |
| Messages clairs | Un bandeau permanent indique l'état : « En ligne », « Connexion faible », « Hors connexion : 2 sessions en attente d'envoi ». |
| Activité familiale | **Quiz « Océan propre »** bilingue sur la pollution des océans et les bons gestes à la plage, jouable sans réseau. |
| Bilingue | Toute l'interface existe en français et en anglais. Le contrôle britannique bascule en anglais, le retour en France rebascule en français. |

---

## 4. Fonctionnement technique

### 4.1 Détection de l'état du réseau

| État | Détection | Affichage |
|---|---|---|
| 🟢 En ligne | `navigator.onLine` et requête de test (`/ping`) réussie en moins de 2 s | aucun bandeau, ou bandeau discret |
| 🟠 Connexion dégradée | requête de test lente (plus de 2 s) ou `navigator.connection.effectiveType` à `slow-2g` / `2g` | « Connexion faible : vos données sont enregistrées sur l'appareil » |
| 🔴 Hors connexion | événement `offline` ou échec de la requête de test | « Hors connexion : l'application continue de fonctionner » |

> `navigator.onLine` seul ne suffit pas : il peut valoir `true` alors que le réseau ne répond pas. La requête de test périodique sert à confirmer l'état.

### 4.2 Fonctionnement hors connexion

- **Service worker** : met en cache l'application (HTML, CSS, JS, images, traductions, questions du quiz) au premier chargement. Stratégie *cache first* pour les fichiers statiques, *network first* avec repli sur le cache pour les données.
- **IndexedDB** : stocke les sessions de surf saisies et une file d'attente des envois.
- **Synchronisation** : au retour de l'événement `online`, la file d'attente est vidée et chaque session est envoyée au serveur. En cas d'échec, l'envoi est retenté plus tard. L'utilisateur voit le nombre de sessions en attente.

### 4.3 Événements de la traversée

Chaque événement correspond à une classe CSS ou à un changement d'état global, ce qui le rend facile à tester :

| Événement | Implémentation |
|---|---|
| 🌊 Remous | classe `.remous` sur `<body>` : animation CSS `shake` de quelques secondes. Désactivée si l'utilisateur a activé `prefers-reduced-motion`. |
| 🟣 Tunnel | attribut `data-theme="dark"` sur `<html>` et variables CSS du thème sombre |
| 🇬🇧 Contrôle britannique | changement de langue i18n vers `en` et message « Welcome to the United Kingdom » |
| 🇫🇷 Retour en France | changement de langue i18n vers `fr` et message « Bienvenue en France » |
| 🎲 Pause en famille | ouverture du quiz hors connexion |

**Déclenchement des événements**
- **Automatique** : une traversée simulée de 35 minutes, accélérable pour la démo, enchaîne les événements dans l'ordre : départ de Coquelles, entrée dans le tunnel, remous, contrôle britannique, pause en famille, arrivée à Folkestone (ou le trajet inverse).
- **Manuel** : un **panneau de démonstration** (bouton 🚆 ou raccourci clavier) permet au jury de déclencher chaque événement et de couper le réseau à la demande.

### 4.4 Activité familiale : le quiz « Océan propre »

- environ 20 questions en français et en anglais, stockées dans un fichier JSON mis en cache ;
- questions adaptées aux enfants : temps de dégradation d'un déchet, gestes à adopter à la plage, rôle de Surfrider ;
- score, encouragements, et un mode « défi bilingue » qui pose la question dans une langue et attend la réponse dans l'autre ;
- aucune requête réseau pendant le jeu.

---

## 5. Tester le mode hors connexion

```bash
npm run build
npm run preview      # le service worker n'est actif qu'en build de production
```

Puis, dans le navigateur :

1. Ouvrez l'application une première fois en ligne pour remplir le cache.
2. Ouvrez les outils de développement (F12), onglet **Réseau**, et choisissez **Hors connexion**, ou **3G lente** pour le mode dégradé.
3. Rechargez la page : l'application doit s'afficher.
4. Saisissez une session : elle apparaît comme « en attente d'envoi ».
5. Repassez **en ligne** : la session est envoyée et le compteur revient à 0.
6. Onglet **Application** : vérifiez le service worker, le cache et la base IndexedDB.

Tests automatisés (Vitest) à prévoir, ce qui compte aussi pour la couverture du défi Toyota :
- calcul de l'état réseau à partir des signaux reçus ;
- ajout et vidage de la file d'attente de synchronisation ;
- enchaînement des événements de la traversée simulée ;
- bascule de langue et de thème ;
- calcul du score du quiz.

---

## 6. Scénario de démonstration pour le jury (environ 3 minutes)

1. **En ligne** : présentation rapide de l'application Surfrider.
2. **Départ du Shuttle** : lancement de la traversée depuis le panneau 🚆.
3. **Entrée dans le tunnel** : le thème sombre s'active et le réseau est coupé. Le bandeau « Hors connexion » apparaît.
4. **Saisie d'une session** malgré l'absence de réseau : elle est enregistrée sur l'appareil.
5. **Remous** : l'écran tremble.
6. **Contrôle britannique** : l'interface passe en anglais.
7. **Pause en famille** : partie de quiz bilingue.
8. **Arrivée et retour du réseau** : synchronisation automatique, le compteur « en attente » revient à 0.
9. **Retour côté français** : l'interface repasse en français.

---

## ✅ Checklist du défi

- [x] Application installable (PWA) avec manifest et service worker
- [x] Toutes les pages accessibles hors connexion (vérifié : rechargement avec le serveur arrêté)
- [x] Saisie d'une session hors connexion, stockée dans IndexedDB
- [x] Synchronisation automatique au retour du réseau (envoi simulé, pas encore de serveur)
- [x] Bandeau d'état réseau (en ligne, dégradé, hors connexion) avec messages clairs
- [x] 🌊 Remous : tremblement de l'écran (respecte `prefers-reduced-motion`)
- [x] 🟣 Tunnel : thème sombre
- [x] 🇬🇧 / 🇫🇷 Bascule de langue anglais / français
- [x] 🎲 Quiz familial bilingue hors connexion
- [x] Panneau de démonstration pour déclencher les événements
- [x] Tests unitaires de la logique hors connexion et des événements

**Où regarder dans le code :** scénario et effets `src/offline/crossing/`, file d'envoi `src/offline/syncQueue.ts` et `syncEngine.ts`, stockage `src/offline/indexedDbStorage.ts`, panneau et messages `src/features/crossing/`, quiz `src/features/quiz/`, PWA `vite.config.ts`.
