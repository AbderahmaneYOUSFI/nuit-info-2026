import { AnimatePresence, motion } from 'motion/react'
import { useId } from 'react'
import { doux, ressort } from '../styles/motion'
import './Counter.css'

interface CounterProps {
  label: string
  emoji?: string
  value: number
  onChange: (next: number) => void
  /** Libellés accessibles des boutons, par exemple « Retirer un surfeur ». */
  decrementLabel: string
  incrementLabel: string
}

/** Compteur à gros boutons − / +, qui ne descend jamais sous 0. */
export function Counter({ label, emoji, value, onChange, decrementLabel, incrementLabel }: CounterProps) {
  const labelId = useId()

  return (
    <div className="counter" role="group" aria-labelledby={labelId}>
      <span className="counter__label" id={labelId}>
        {emoji && (
          <span className="counter__emoji" aria-hidden="true">
            {emoji}{' '}
          </span>
        )}
        {label}
      </span>
      <div className="counter__controls">
        <motion.button
          type="button"
          className="counter__button"
          aria-label={decrementLabel}
          disabled={value <= 0}
          onClick={() => onChange(Math.max(0, value - 1))}
          whileTap={{ scale: 0.9 }}
          transition={ressort}
        >
          −
        </motion.button>
        <span className="counter__value" aria-live="polite">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={value}
              className="counter__digit"
              initial={{ y: -16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 16, opacity: 0 }}
              transition={doux}
            >
              {value}
            </motion.span>
          </AnimatePresence>
        </span>
        <motion.button
          type="button"
          className="counter__button"
          aria-label={incrementLabel}
          onClick={() => onChange(value + 1)}
          whileTap={{ scale: 0.9 }}
          transition={ressort}
        >
          +
        </motion.button>
      </div>
    </div>
  )
}
