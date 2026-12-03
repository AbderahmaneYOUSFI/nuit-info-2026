import type {
  AttendanceKey,
  PollutionSign,
  Product,
  SessionErrorCode,
  Symptom,
} from '../domain/surfSession'

/**
 * Dictionnaire de référence. Le type de tous les autres dictionnaires en est dérivé :
 * une clé ajoutée ici doit exister partout, sinon la compilation échoue.
 */
export const fr = {
  app: {
    title: 'Surf Tracker',
    tagline: 'Tes sessions, la santé de l’océan.',
    savedCount: 'Sessions enregistrées cette fois-ci : {count}',
  },
  session: {
    new: 'Nouvelle session',
    entry: 'Entrée dans l’eau',
    exit: 'Sortie de l’eau',
    duration: 'Durée de la session',
  },
  network: {
    online: 'En ligne',
    degraded: {
      icon: '🐢',
      title: 'Connexion faible',
      detail: 'Tes données restent sur ton téléphone.',
    },
    offline: {
      icon: '📴',
      title: 'Hors connexion',
      detail: 'L’app continue de marcher, tes sessions sont gardées au chaud.',
    },
  },
  sessionForm: {
    sections: {
      where: 'Où et quand ? 📍',
      products: 'Produits du jour 🧴',
      attendance: 'Du monde à l’eau ? 🏄',
      pollution: 'Pollution vue 👀',
      symptoms: 'Et toi, ça va ? 🩺',
    },
    hints: {
      products: 'Ce que tu as mis sur toi ou manipulé aujourd’hui.',
      attendance: 'Une estimation suffit.',
      pollution: 'Rien vu ? Ne coche rien.',
      symptoms: 'Après la session.',
    },
    fields: {
      city: 'Ville',
      cityPlaceholder: 'Biarritz',
      spot: 'Spot',
      spotPlaceholder: 'La Côte des Basques',
      date: 'Date',
      startTime: 'Entrée dans l’eau',
      endTime: 'Sortie de l’eau',
      duration: 'Durée dans l’eau',
      otherProduct: 'C’est quoi, l’autre produit ?',
      otherProductPlaceholder: 'Huile de monoï…',
    },
    counter: {
      decrement: 'Un de moins : {label}',
      increment: 'Un de plus : {label}',
    },
    submit: 'Valider ma session 🤙',
    success: 'Session enregistrée, merci pour l’océan ! 🌊',
    invalid: 'Il manque quelques infos, regarde en rouge 👆',
  },
  labels: {
    produits: {
      'creme-solaire': 'Crème solaire',
      'creme-hydratante': 'Crème hydratante',
      maquillage: 'Maquillage',
      'parfum-deodorant': 'Parfum ou déo',
      cigarette: 'Cigarette',
      essence: 'Essence',
      'engrais-pesticides': 'Engrais ou pesticides',
      peintures: 'Peintures',
      autre: 'Autre',
    },
    pollution: {
      dechets: 'Déchets',
      mousse: 'Mousse',
      'couleur-anormale': 'Eau d’une drôle de couleur',
      odeur: 'Odeur louche',
      hydrocarbures: 'Hydrocarbures',
    },
    symptomes: {
      otite: 'Otite',
      'gastro-enterite': 'Gastro',
      'irritation-peau': 'Irritation de la peau',
      aucun: 'Rien, en pleine forme',
    },
    frequentation: {
      swimmers: 'Baigneurs',
      waterSports: 'Sports nautiques',
      fishingBoats: 'Bateaux de pêche',
      leisureBoats: 'Bateaux de loisir',
      sailingBoats: 'Voiliers',
    },
  },
  errors: {
    required: 'Ce champ est obligatoire.',
    'invalid-date': 'Cette date n’existe pas.',
    'invalid-time': 'Heure invalide (format hh:mm).',
    'zero-duration': 'Ta session dure 0 minute ? Vérifie les heures.',
    'too-long': 'Plus de 12 h dans l’eau ? Vérifie les heures.',
    negative: 'Pas de nombre négatif ici.',
    'not-integer': 'Mets un nombre entier.',
    duplicate: 'Tu l’as déjà ajouté.',
    'unknown-value': 'Choix inconnu.',
    'none-combined': '« Rien » ne va pas avec un symptôme.',
  },
} as const satisfies Readonly<Record<string, unknown>> & {
  // Les libellés suivent exactement les identifiants du domaine (src/domain/surfSession.ts).
  labels: {
    produits: Record<Product, string>
    pollution: Record<PollutionSign, string>
    symptomes: Record<Symptom, string>
    frequentation: Record<AttendanceKey, string>
  }
  errors: Record<SessionErrorCode, string>
}

/** Même arbre que `fr`, avec des chaînes quelconques aux feuilles. */
type Widen<T> = { readonly [K in keyof T]: T[K] extends string ? string : Widen<T[K]> }

export type Dictionary = Widen<typeof fr>
