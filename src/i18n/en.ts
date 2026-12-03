import type { Dictionary } from './fr'

export const en: Dictionary = {
  app: {
    title: 'Surf Tracker',
    tagline: 'Your sessions, the ocean’s health.',
  },
  session: {
    new: 'New session',
    entry: 'Into the water',
    exit: 'Out of the water',
    duration: 'Session length',
  },
  network: {
    online: 'Online',
    degraded: {
      icon: '🐢',
      title: 'Weak connection',
      detail: 'Your data stays safe on your phone.',
    },
    offline: {
      icon: '📴',
      title: 'Offline',
      detail: 'The app keeps working, your sessions are kept safe.',
    },
  },
  labels: {
    produits: {
      'creme-solaire': 'Sunscreen',
      'creme-hydratante': 'Moisturiser',
      maquillage: 'Make-up',
      'parfum-deodorant': 'Perfume or deodorant',
      cigarette: 'Cigarette',
      essence: 'Petrol',
      'engrais-pesticides': 'Fertiliser or pesticides',
      peintures: 'Paint',
      autre: 'Other',
    },
    pollution: {
      dechets: 'Litter',
      mousse: 'Foam',
      'couleur-anormale': 'Weird water colour',
      odeur: 'Funny smell',
      hydrocarbures: 'Oil',
    },
    symptomes: {
      otite: 'Ear infection',
      'gastro-enterite': 'Stomach bug',
      'irritation-peau': 'Skin irritation',
      aucun: 'Nothing, feeling great',
    },
    frequentation: {
      swimmers: 'Swimmers',
      waterSports: 'Water sports',
      fishingBoats: 'Fishing boats',
      leisureBoats: 'Leisure boats',
      sailingBoats: 'Sailing boats',
    },
  },
  errors: {
    required: 'This one’s required.',
    'invalid-date': 'That date doesn’t exist.',
    'invalid-time': 'Invalid time (hh:mm).',
    'zero-duration': 'A 0-minute session? Check your times.',
    'too-long': 'Over 12 h in the water? Check your times.',
    negative: 'No negative numbers here.',
    'not-integer': 'Use a whole number.',
    duplicate: 'You already added that.',
    'unknown-value': 'Unknown choice.',
    'none-combined': '“Nothing” can’t go with a symptom.',
  },
}
