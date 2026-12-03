import type { QuizQuestion } from './quiz'

/**
 * Questions du quiz « Océan propre », pour les enfants, en français et en anglais.
 * Les durées de dégradation sont des ordres de grandeur couramment cités
 * par les associations de protection de l'océan.
 */
export const QUESTIONS: readonly QuizQuestion[] = [
  {
    id: 'bouteille-plastique',
    theme: 'dechets',
    emoji: '🧴',
    question: {
      fr: 'Combien de temps met une bouteille en plastique pour disparaître dans la mer ?',
      en: 'How long does a plastic bottle take to break down in the sea?',
    },
    answers: [
      { fr: '1 an', en: '1 year' },
      { fr: '45 ans', en: '45 years' },
      { fr: 'Environ 450 ans', en: 'About 450 years' },
    ],
    correctIndex: 2,
    explanation: {
      fr: 'Environ 450 ans ! Et elle se casse en minuscules morceaux que les poissons avalent.',
      en: 'About 450 years! And it breaks into tiny pieces that fish swallow.',
    },
  },
  {
    id: 'megot',
    theme: 'dechets',
    emoji: '🚬',
    question: {
      fr: 'Combien de litres d’eau un seul mégot de cigarette peut-il polluer ?',
      en: 'How many litres of water can a single cigarette butt pollute?',
    },
    answers: [
      { fr: '1 verre', en: '1 glass' },
      { fr: 'Jusqu’à 500 litres', en: 'Up to 500 litres' },
      { fr: 'Aucun, il fond', en: 'None, it melts' },
    ],
    correctIndex: 1,
    explanation: {
      fr: 'Un mégot peut polluer jusqu’à 500 litres d’eau. Le cendrier de poche, c’est la classe !',
      en: 'One butt can pollute up to 500 litres of water. A pocket ashtray is cool!',
    },
  },
  {
    id: 'canette',
    theme: 'dechets',
    emoji: '🥫',
    question: {
      fr: 'Une canette en aluminium abandonnée sur la plage met combien de temps à disparaître ?',
      en: 'How long does an aluminium can left on the beach take to disappear?',
    },
    answers: [
      { fr: 'Environ 200 ans', en: 'About 200 years' },
      { fr: '2 semaines', en: '2 weeks' },
      { fr: '5 ans', en: '5 years' },
    ],
    correctIndex: 0,
    explanation: {
      fr: 'Environ 200 ans. Une canette se recycle à l’infini : direction la poubelle de tri !',
      en: 'About 200 years. A can can be recycled forever: put it in the recycling bin!',
    },
  },
  {
    id: 'verre',
    theme: 'dechets',
    emoji: '🍾',
    question: {
      fr: 'Quel déchet met le plus de temps à disparaître ?',
      en: 'Which piece of litter takes the longest to disappear?',
    },
    answers: [
      { fr: 'Une peau de banane', en: 'A banana peel' },
      { fr: 'Un mouchoir en papier', en: 'A paper tissue' },
      { fr: 'Une bouteille en verre', en: 'A glass bottle' },
    ],
    correctIndex: 2,
    explanation: {
      fr: 'Le verre peut rester des milliers d’années. Le mouchoir, lui, met environ 3 mois.',
      en: 'Glass can stay for thousands of years. A tissue takes about 3 months.',
    },
  },
  {
    id: 'chewing-gum',
    theme: 'dechets',
    emoji: '🍬',
    question: {
      fr: 'Un chewing-gum jeté par terre, c’est…',
      en: 'A chewing gum dropped on the ground is…',
    },
    answers: [
      { fr: 'Naturel, il disparaît vite', en: 'Natural, it disappears quickly' },
      { fr: 'Un déchet qui reste environ 5 ans', en: 'Litter that stays about 5 years' },
      { fr: 'De la nourriture pour les mouettes', en: 'Food for seagulls' },
    ],
    correctIndex: 1,
    explanation: {
      fr: 'Le chewing-gum contient du plastique et reste environ 5 ans. On le jette dans un papier.',
      en: 'Chewing gum contains plastic and stays about 5 years. Wrap it in paper and bin it.',
    },
  },
  {
    id: 'fil-peche',
    theme: 'dechets',
    emoji: '🎣',
    question: {
      fr: 'Un fil de pêche en nylon perdu dans l’eau dure environ…',
      en: 'A nylon fishing line lost in the water lasts about…',
    },
    answers: [
      { fr: '6 mois', en: '6 months' },
      { fr: '60 ans', en: '60 years' },
      { fr: '600 ans', en: '600 years' },
    ],
    correctIndex: 2,
    explanation: {
      fr: 'Environ 600 ans, et les oiseaux et les tortues peuvent s’y emmêler.',
      en: 'About 600 years, and birds and turtles can get tangled in it.',
    },
  },
  {
    id: 'microplastiques',
    theme: 'dechets',
    emoji: '🔬',
    question: {
      fr: 'Que sont les microplastiques ?',
      en: 'What are microplastics?',
    },
    answers: [
      { fr: 'De tout petits morceaux de plastique', en: 'Tiny pieces of plastic' },
      { fr: 'Des petits poissons', en: 'Small fish' },
      { fr: 'Des algues brillantes', en: 'Shiny seaweed' },
    ],
    correctIndex: 0,
    explanation: {
      fr: 'Ce sont des miettes de plastique plus petites qu’un grain de riz. On en trouve sur toutes les plages.',
      en: 'They are plastic crumbs smaller than a grain of rice. They are found on every beach.',
    },
  },
  {
    id: 'pique-nique',
    theme: 'plage',
    emoji: '🧺',
    question: {
      fr: 'Après un pique-nique sur la plage, que fais-tu de tes déchets ?',
      en: 'After a picnic on the beach, what do you do with your rubbish?',
    },
    answers: [
      { fr: 'Je les enterre dans le sable', en: 'I bury them in the sand' },
      { fr: 'Je les remporte ou je les trie', en: 'I take them home or sort them' },
      { fr: 'Je les laisse, la mer nettoie', en: 'I leave them, the sea cleans up' },
    ],
    correctIndex: 1,
    explanation: {
      fr: 'On remporte tout ! Le sable ne fait pas disparaître les déchets, le vent et la marée les emportent à la mer.',
      en: 'Take everything home! Sand does not make litter disappear, wind and tide carry it to the sea.',
    },
  },
  {
    id: 'creme-solaire',
    theme: 'plage',
    emoji: '🧴',
    question: {
      fr: 'Quelle crème solaire est la plus gentille avec l’océan ?',
      en: 'Which sunscreen is kindest to the ocean?',
    },
    answers: [
      { fr: 'Celle qui sent le plus bon', en: 'The one that smells nicest' },
      { fr: 'Une crème avec des filtres minéraux, sans excès', en: 'A mineral sunscreen, used sparingly' },
      { fr: 'Le plus de crème possible', en: 'As much sunscreen as possible' },
    ],
    correctIndex: 1,
    explanation: {
      fr: 'Certains filtres chimiques abîment les coraux. Un t-shirt anti-UV protège aussi très bien !',
      en: 'Some chemical filters harm corals. A UV t-shirt also protects you very well!',
    },
  },
  {
    id: 'laisse-de-mer',
    theme: 'plage',
    emoji: '🌿',
    question: {
      fr: 'La ligne d’algues et de coquillages laissée par la marée s’appelle la laisse de mer. Faut-il l’enlever ?',
      en: 'The line of seaweed and shells left by the tide is called the strandline. Should we remove it?',
    },
    answers: [
      { fr: 'Non, elle nourrit plein de petites bêtes', en: 'No, it feeds lots of little creatures' },
      { fr: 'Oui, c’est sale', en: 'Yes, it is dirty' },
      { fr: 'Oui, pour faire des châteaux', en: 'Yes, to build sandcastles' },
    ],
    correctIndex: 0,
    explanation: {
      fr: 'La laisse de mer est un garde-manger pour les oiseaux et les insectes. On ramasse seulement le plastique.',
      en: 'The strandline is a pantry for birds and insects. We only pick up the plastic.',
    },
  },
  {
    id: 'ramassage',
    theme: 'plage',
    emoji: '🧤',
    question: {
      fr: 'Tu vois un déchet sur la plage. Le meilleur réflexe ?',
      en: 'You see a piece of litter on the beach. The best move?',
    },
    answers: [
      { fr: 'Le pousser dans l’eau', en: 'Push it into the water' },
      { fr: 'Faire semblant de ne pas l’avoir vu', en: 'Pretend you did not see it' },
      { fr: 'Le ramasser (sans se piquer) et le jeter', en: 'Pick it up (carefully) and bin it' },
    ],
    correctIndex: 2,
    explanation: {
      fr: 'Bravo ! Si c’est coupant ou une seringue, on ne touche pas et on prévient un adulte.',
      en: 'Well done! If it is sharp or a syringe, do not touch it and tell an adult.',
    },
  },
  {
    id: 'gourde',
    theme: 'plage',
    emoji: '🥤',
    question: {
      fr: 'Pour boire à la plage sans créer de déchet, on prend…',
      en: 'To drink at the beach without making litter, you bring…',
    },
    answers: [
      { fr: 'Une gourde réutilisable', en: 'A reusable water bottle' },
      { fr: 'Plein de petites bouteilles', en: 'Lots of small bottles' },
      { fr: 'Des pailles en plastique', en: 'Plastic straws' },
    ],
    correctIndex: 0,
    explanation: {
      fr: 'Une gourde, ça se remplit des centaines de fois. Zéro déchet, et l’eau reste fraîche !',
      en: 'A bottle can be refilled hundreds of times. Zero waste, and the water stays cool!',
    },
  },
  {
    id: 'egout',
    theme: 'plage',
    emoji: '🌧️',
    question: {
      fr: 'Un papier jeté dans la rue un jour de pluie peut finir…',
      en: 'A paper dropped in the street on a rainy day can end up…',
    },
    answers: [
      { fr: 'Dans les nuages', en: 'In the clouds' },
      { fr: 'Dans la mer, par les égouts et les rivières', en: 'In the sea, through drains and rivers' },
      { fr: 'Nulle part, il s’envole', en: 'Nowhere, it flies away' },
    ],
    correctIndex: 1,
    explanation: {
      fr: 'Environ 80 % des déchets de la mer viennent de la terre. La mer commence dans ta rue !',
      en: 'About 80% of ocean litter comes from land. The sea starts in your street!',
    },
  },
  {
    id: 'tortue',
    theme: 'animaux',
    emoji: '🐢',
    question: {
      fr: 'Pourquoi les tortues de mer avalent-elles parfois des sacs plastiques ?',
      en: 'Why do sea turtles sometimes swallow plastic bags?',
    },
    answers: [
      { fr: 'Elles aiment le goût', en: 'They like the taste' },
      { fr: 'Elles les prennent pour des méduses', en: 'They mistake them for jellyfish' },
      { fr: 'Pour jouer', en: 'To play' },
    ],
    correctIndex: 1,
    explanation: {
      fr: 'Dans l’eau, un sac flotte comme une méduse, leur repas préféré. C’est très dangereux pour elles.',
      en: 'In water, a bag floats like a jellyfish, their favourite meal. It is very dangerous for them.',
    },
  },
  {
    id: 'oiseaux',
    theme: 'animaux',
    emoji: '🐦',
    question: {
      fr: 'Que peut-il arriver à un oiseau marin qui trouve des anneaux de packs de canettes ?',
      en: 'What can happen to a seabird that finds plastic can rings?',
    },
    answers: [
      { fr: 'Il s’en fait un collier', en: 'It wears it as a necklace' },
      { fr: 'Rien du tout', en: 'Nothing at all' },
      { fr: 'Il peut rester coincé dedans', en: 'It can get stuck in them' },
    ],
    correctIndex: 2,
    explanation: {
      fr: 'Les oiseaux s’y coincent le cou ou les pattes. On coupe toujours les anneaux avant de les jeter.',
      en: 'Birds get their neck or feet stuck. Always cut the rings before throwing them away.',
    },
  },
  {
    id: 'phoque',
    theme: 'animaux',
    emoji: '🦭',
    question: {
      fr: 'Tu croises un phoque qui se repose sur la plage. Que fais-tu ?',
      en: 'You find a seal resting on the beach. What do you do?',
    },
    answers: [
      { fr: 'Je m’approche pour un selfie', en: 'I get close for a selfie' },
      { fr: 'Je reste loin et je le laisse tranquille', en: 'I stay far away and let it rest' },
      { fr: 'Je le remets à l’eau', en: 'I push it back into the water' },
    ],
    correctIndex: 1,
    explanation: {
      fr: 'Le phoque se repose, il n’est pas perdu. On garde au moins 50 mètres et on tient son chien.',
      en: 'The seal is resting, not lost. Stay at least 50 metres away and keep your dog on a lead.',
    },
  },
  {
    id: 'oxygene',
    theme: 'animaux',
    emoji: '🫧',
    question: {
      fr: 'D’où vient une grande partie de l’oxygène que nous respirons ?',
      en: 'Where does a large part of the oxygen we breathe come from?',
    },
    answers: [
      { fr: 'Du plancton de l’océan', en: 'Ocean plankton' },
      { fr: 'Des voitures', en: 'Cars' },
      { fr: 'Des nuages', en: 'Clouds' },
    ],
    correctIndex: 0,
    explanation: {
      fr: 'Le plancton fabrique environ la moitié de l’oxygène de la planète. Merci l’océan !',
      en: 'Plankton makes about half of the planet’s oxygen. Thank you, ocean!',
    },
  },
  {
    id: 'surfrider-mission',
    theme: 'surfrider',
    emoji: '🏄',
    question: {
      fr: 'Que fait l’association Surfrider Foundation ?',
      en: 'What does the Surfrider Foundation do?',
    },
    answers: [
      { fr: 'Elle vend des planches de surf', en: 'It sells surfboards' },
      { fr: 'Elle organise des courses de bateaux', en: 'It organises boat races' },
      { fr: 'Elle protège l’océan, les vagues et le littoral', en: 'It protects the ocean, waves and coast' },
    ],
    correctIndex: 2,
    explanation: {
      fr: 'Surfrider protège l’océan et celles et ceux qui en profitent, avec des bénévoles partout en Europe.',
      en: 'Surfrider protects the ocean and the people who enjoy it, with volunteers all over Europe.',
    },
  },
  {
    id: 'surfrider-biarritz',
    theme: 'surfrider',
    emoji: '🌊',
    question: {
      fr: 'Dans quelle ville est née Surfrider Foundation Europe, en 1990 ?',
      en: 'In which town was Surfrider Foundation Europe founded, in 1990?',
    },
    answers: [
      { fr: 'Biarritz', en: 'Biarritz' },
      { fr: 'Paris', en: 'Paris' },
      { fr: 'Londres', en: 'London' },
    ],
    correctIndex: 0,
    explanation: {
      fr: 'À Biarritz, au Pays basque, une ville de surf au bord de l’Atlantique.',
      en: 'In Biarritz, in the Basque Country, a surf town on the Atlantic coast.',
    },
  },
  {
    id: 'initiatives-oceanes',
    theme: 'surfrider',
    emoji: '🧹',
    question: {
      fr: 'Que sont les « Initiatives Océanes » de Surfrider ?',
      en: 'What are Surfrider’s “Ocean Initiatives”?',
    },
    answers: [
      { fr: 'Des concours de châteaux de sable', en: 'Sandcastle contests' },
      { fr: 'Des ramassages de déchets ouverts à tous', en: 'Litter pick-ups open to everyone' },
      { fr: 'Des cours de natation', en: 'Swimming lessons' },
    ],
    correctIndex: 1,
    explanation: {
      fr: 'Tout le monde peut organiser ou rejoindre un ramassage, même en famille !',
      en: 'Anyone can organise or join a clean-up, even with the family!',
    },
  },
  {
    id: 'surfeur-sentinelle',
    theme: 'surfrider',
    emoji: '📱',
    question: {
      fr: 'Comment un surfeur peut-il aider à surveiller la qualité de l’eau ?',
      en: 'How can a surfer help monitor water quality?',
    },
    answers: [
      { fr: 'En buvant l’eau de mer', en: 'By drinking sea water' },
      { fr: 'En signalant la pollution et les symptômes après sa session', en: 'By reporting pollution and symptoms after a session' },
      { fr: 'En surfant plus vite', en: 'By surfing faster' },
    ],
    correctIndex: 1,
    explanation: {
      fr: 'C’est exactement ce que fait Surf Tracker : chaque session aide Surfrider à protéger les spots.',
      en: 'That is exactly what Surf Tracker does: every session helps Surfrider protect the spots.',
    },
  },
]
