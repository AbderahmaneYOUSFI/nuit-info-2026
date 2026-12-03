import { motion } from 'motion/react'
import { rebond } from '../styles/motion'
import { wavePath } from './wavePath'
import './Wave.css'

interface WaveProps {
  /** Facteur de hauteur des vagues (1 = mer calme, plus grand = remous). */
  amplitude?: number
  /** Vrai pendant l'éclaboussure qui suit l'enregistrement d'une session. */
  splash?: boolean
}

const VIEW_WIDTH = 1440
const VIEW_HEIGHT = 100

// Chaque couche fait deux fois la largeur visible pour boucler sans saut.
const LAYERS = [
  { id: 'fond', baseline: 38, amplitude: 14, opacity: 0.35, duration: 14 },
  { id: 'milieu', baseline: 52, amplitude: 11, opacity: 0.6, duration: 9 },
  { id: 'avant', baseline: 66, amplitude: 8, opacity: 1, duration: 6 },
].map((layer) => ({
  ...layer,
  d: wavePath({
    width: VIEW_WIDTH * 2,
    height: VIEW_HEIGHT,
    baseline: layer.baseline,
    amplitude: layer.amplitude,
    waves: 4,
  }),
}))

export function Wave({ amplitude = 1, splash = false }: WaveProps) {
  return (
    <div className="wave" aria-hidden="true" data-splash={splash}>
      <motion.svg
        className="wave__svg"
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        preserveAspectRatio="none"
        style={{ originY: 1 }}
        animate={{ scaleY: splash ? amplitude * 1.8 : amplitude }}
        transition={rebond}
      >
        {LAYERS.map((layer) => (
          <path
            key={layer.id}
            className="wave__layer"
            d={layer.d}
            style={{ opacity: layer.opacity, animationDuration: `${layer.duration}s` }}
          />
        ))}
      </motion.svg>
    </div>
  )
}
