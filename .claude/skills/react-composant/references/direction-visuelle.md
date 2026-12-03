# Direction visuelle : éviter le look générique

À lire quand on crée une nouvelle interface ou une refonte et que le projet n'impose pas déjà une charte ou un design system. Si une charte existe, ou si l'utilisateur a exprimé des préférences, elles priment toujours.

## Partir du sujet

Identifier le produit, son public et sa tâche principale. Les choix visuels distinctifs viennent du domaine (vocabulaire, matières, usages) : un outil de recrutement pour des commerciaux pressés ne ressemble pas à un tableau de bord d'analystes financiers. Utiliser du vrai contenu du domaine, pas du lorem ipsum.

## Les défauts qui trahissent une interface générée

Ils sont légitimes s'ils sont demandés, mais ne doivent pas être choisis par réflexe :
- Fond crème + titre serif à fort contraste + accent terracotta.
- Fond quasi noir + un seul accent vert acide ou vermillon.
- Le kit "SaaS" : tout découpé en cartes identiques, même `border-radius` partout quelle que soit la hiérarchie, même ombre grise douce, dégradés décoratifs.
- Chrome de template : petit label en MAJUSCULES espacées au-dessus de chaque titre, métadonnées "A · B · C", flèche "→" ajoutée à chaque bouton, police monospace pour les petites données.
- Un seul mot du titre en couleur ou en italique.
- Numéros 01 / 02 / 03 alors que le contenu n'est pas une séquence.
- Animation d'apparition "fondu + glissement" sur chaque section et effet de survol sur chaque carte.

## Méthode en deux passes

1. **Plan** (avant le code) :
   - Couleurs : 4 à 6 valeurs hexadécimales nommées (fond, surface, texte, texte secondaire, accent, état).
   - Typographie : une ou deux familles (si deux, nettement différentes), rôles et échelle de tailles.
   - Mise en page : concept en une phrase + wireframe ASCII ; alignement (gauche par défaut pour la lecture).
   - Principes : ce qui rend cette interface propre à ce produit.
2. **Relecture du plan** : si une partie ressemble à ce qu'on produirait pour n'importe quel projet similaire, la changer et dire pourquoi. Ensuite seulement, coder.

## Règles

- **Une seule audace** : un élément mémorable, tout le reste calme et discipliné. Retirer une décoration avant de livrer.
- **La structure est de l'information** : bordures, numéros, séparateurs, labels doivent encoder quelque chose, pas décorer.
- **Mouvement** : une seule séquence orchestrée vaut mieux que des effets partout. Les animations qui répondent à une action (ouvrir, déplier, confirmer) sont bienvenues car elles montrent ce qui a changé. Respecter `prefers-reduced-motion`.
- **Typographie** : lignes de moins de 80 caractères ; échelle de tailles claire ; graisses choisies.
- **Socle de qualité** : responsive jusqu'au mobile, focus clavier visible, contrastes suffisants, mode sombre cohérent si proposé.
- **CSS** : surveiller les spécificités qui s'annulent (marges entre sections) ; avec Tailwind, centraliser les couleurs dans les tokens du thème.
- Vérifier visuellement (capture d'écran du navigateur) et critiquer avant de livrer.

## Les textes de l'interface

- Nommer les choses comme l'utilisateur les comprend, pas comme le système est construit ("Notifications", pas "Configuration des webhooks").
- Boutons : verbe qui dit exactement ce qui se passe ("Enregistrer les modifications", pas "Valider"). Le même mot tout au long du parcours : bouton "Publier" → message "Publié".
- Erreurs : dire ce qui s'est passé et comment corriger, sans excuses ni flou.
- État vide : une invitation à agir ("Aucun candidat pour ce poste. Importer des CV").
- Phrases courtes, casse de phrase, pas de remplissage.
