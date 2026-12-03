/** Transitions partagées : réutiliser ces valeurs plutôt que d'en inventer d'autres. */
export const ressort = { type: 'spring', stiffness: 320, damping: 22 } as const
export const rebond = { type: 'spring', stiffness: 500, damping: 15 } as const
export const doux = { duration: 0.25, ease: 'easeOut' } as const
