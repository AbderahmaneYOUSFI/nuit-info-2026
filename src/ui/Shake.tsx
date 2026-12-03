import { motion, useAnimationControls } from 'motion/react'
import { useEffect, type ReactNode } from 'react'

interface ShakeProps {
  /** Chaque nouvelle valeur strictement positive déclenche un tremblement. */
  trigger: number
  className?: string
  children: ReactNode
}

// 3 oscillations en 300 ms (recette « erreur de saisie » de la charte).
const OSCILLATIONS = [0, -8, 8, -6, 6, -3, 3, 0]

/** Fait trembler son contenu horizontalement, par exemple sur une erreur de saisie. */
export function Shake({ trigger, className, children }: ShakeProps) {
  const controls = useAnimationControls()

  useEffect(() => {
    if (trigger > 0) {
      void controls.start({ x: OSCILLATIONS, transition: { duration: 0.3 } })
    }
  }, [trigger, controls])

  return (
    <motion.div className={className} animate={controls} data-shake={trigger}>
      {children}
    </motion.div>
  )
}
