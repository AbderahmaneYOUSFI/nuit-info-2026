/** Écrans de l'application, dans l'ordre d'une journée de surf. */
export const SCREENS = ['session', 'spot', 'history', 'badges', 'surfrider'] as const

export type Screen = (typeof SCREENS)[number]
