export interface WavePathOptions {
  /** Largeur totale du tracé. */
  width: number
  /** Hauteur totale : le tracé est fermé jusqu'en bas. */
  height: number
  /** Ligne moyenne de la vague, depuis le haut. */
  baseline: number
  /** Hauteur des crêtes au-dessus et au-dessous de la ligne moyenne. */
  amplitude: number
  /** Nombre de vagues complètes (une crête et un creux) sur la largeur. */
  waves: number
}

/**
 * Construit le chemin SVG d'une vague fermée par le bas.
 * Chaque demi-période est une courbe de Bézier quadratique.
 */
export function wavePath({ width, height, baseline, amplitude, waves }: WavePathOptions): string {
  if (!(width > 0) || !(height > 0)) {
    throw new RangeError('La largeur et la hauteur doivent être positives')
  }
  if (!Number.isInteger(waves) || waves < 1) {
    throw new RangeError('Le nombre de vagues doit être un entier supérieur ou égal à 1')
  }

  const half = width / (waves * 2)
  const segments: string[] = [`M0 ${baseline}`]
  for (let i = 0; i < waves * 2; i++) {
    const crest = i % 2 === 0 ? baseline - amplitude : baseline + amplitude
    segments.push(`Q${i * half + half / 2} ${crest} ${(i + 1) * half} ${baseline}`)
  }
  segments.push(`L${width} ${height}`, `L0 ${height}`, 'Z')
  return segments.join(' ')
}
