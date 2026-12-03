import type { CrossingEffect, CrossingLanguage } from './events'
import './remous.css'

/** Durée du tremblement de l'écran pendant des remous. */
export const REMOUS_MS = 2000

/** Classe posée sur `<body>` pendant des remous (keyframes dans `remous.css`). */
export const REMOUS_CLASS = 'remous'

export interface EffectTargets {
  root: HTMLElement
  setLanguage: (lang: CrossingLanguage) => void
  openQuiz?: () => void
}

/** Applique le thème : `data-theme="dark"` sur `<html>`, ou retour au thème clair. */
export function applyTheme(root: HTMLElement, theme: 'dark' | 'light'): void {
  if (theme === 'dark') root.dataset.theme = 'dark'
  else delete root.dataset.theme
}

/**
 * Applique les effets d'un événement sur la page. Le tremblement n'est pas géré ici :
 * il dépend d'un minuteur, que le hook `useCrossing` possède et nettoie.
 */
export function applyEffect(effect: CrossingEffect, targets: EffectTargets): void {
  if (effect.theme) applyTheme(targets.root, effect.theme)
  if (effect.lang) targets.setLanguage(effect.lang)
  if (effect.openQuiz) targets.openQuiz?.()
}
