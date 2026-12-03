/**
 * Calculs purs de l'océan 3D : hauteur de la houle, saut de la planche, lissage.
 * Aucune dépendance à three.js ni au DOM, pour être testés sans WebGL.
 */

/** Hauteur de l'eau au point (x, z) à l'instant `t` (secondes). `amplitude` 1 = mer calme. */
export function waveHeight(x: number, z: number, t: number, amplitude: number): number {
  const houle = 0.34 * Math.sin(0.42 * x + 1.05 * t)
  const croisee = 0.22 * Math.sin(0.68 * z + 0.18 * x + 0.8 * t)
  const clapot = 0.1 * Math.sin(1.35 * (x + z) + 1.7 * t)
  return amplitude * (houle + croisee + clapot)
}

/** Pente de l'eau (dérivées partielles) au point (x, z), pour incliner la planche. */
export function waveSlope(x: number, z: number, t: number, amplitude: number): { dx: number; dz: number } {
  const step = 0.05
  const dx = (waveHeight(x + step, z, t, amplitude) - waveHeight(x - step, z, t, amplitude)) / (2 * step)
  const dz = (waveHeight(x, z + step, t, amplitude) - waveHeight(x, z - step, t, amplitude)) / (2 * step)
  return { dx, dz }
}

/** Durée du saut de la planche après l'enregistrement d'une session (secondes). */
export const HOP_SECONDS = 0.9
const HOP_HEIGHT = 1.1

/** Hauteur du saut `elapsed` secondes après son début (0 en dehors du saut). */
export function boardHop(elapsed: number): number {
  if (elapsed < 0 || elapsed >= HOP_SECONDS) return 0
  return HOP_HEIGHT * Math.sin((Math.PI * elapsed) / HOP_SECONDS)
}

/** Rapproche `current` de `target` sans saut brusque (`rate` par seconde, `dt` en secondes). */
export function approach(current: number, target: number, dt: number, rate = 3): number {
  const factor = 1 - Math.exp(-rate * Math.max(0, dt))
  return current + (target - current) * factor
}
