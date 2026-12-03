import { motion, useReducedMotion } from 'motion/react'
import './Bubbles.css'

interface BubblesProps {
  /**
   * Compteur de célébrations : chaque nouvelle valeur strictement positive
   * lance une nouvelle volée de bulles. 0 = aucune bulle.
   */
  burst: number
}

// Positions fixes (en % de la largeur) et tailles variées : pas d'aléatoire,
// le rendu reste prévisible et testable.
const BUBBLES = [
  { x: 8, size: 14, delay: 0 },
  { x: 18, size: 22, delay: 0.06 },
  { x: 29, size: 12, delay: 0.02 },
  { x: 38, size: 18, delay: 0.09 },
  { x: 47, size: 26, delay: 0.04 },
  { x: 56, size: 14, delay: 0.1 },
  { x: 65, size: 20, delay: 0.01 },
  { x: 74, size: 12, delay: 0.07 },
  { x: 83, size: 24, delay: 0.03 },
  { x: 92, size: 16, delay: 0.08 },
] as const

/** Bulles de célébration qui montent et s'effacent (désactivées si l'utilisateur réduit les animations). */
export function Bubbles({ burst }: BubblesProps) {
  const reduceMotion = useReducedMotion()
  if (burst <= 0 || reduceMotion) return null

  return (
    <div className="bubbles" aria-hidden="true" key={burst}>
      {BUBBLES.map((bubble) => (
        <motion.span
          key={bubble.x}
          className="bubbles__bubble"
          style={{ left: `${bubble.x}%`, width: bubble.size, height: bubble.size }}
          initial={{ y: 0, opacity: 0.9, scale: 0.5 }}
          animate={{ y: -220, opacity: 0, scale: 1.1 }}
          transition={{ duration: 0.5, delay: bubble.delay, ease: 'easeOut' }}
        />
      ))}
    </div>
  )
}
