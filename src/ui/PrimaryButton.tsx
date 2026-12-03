import { motion, type HTMLMotionProps } from 'motion/react'
import { ressort } from '../styles/motion'
import './PrimaryButton.css'

type PrimaryButtonProps = Omit<HTMLMotionProps<'button'>, 'whileTap' | 'whileHover'>

/** Bouton pilule principal : son ombre posée s'écrase quand on appuie. */
export function PrimaryButton({ className, type = 'button', ...props }: PrimaryButtonProps) {
  return (
    <motion.button
      {...props}
      type={type}
      className={['primary-button', className].filter(Boolean).join(' ')}
      whileHover={{ y: -2 }}
      whileTap={{ y: 4, scale: 0.98 }}
      transition={ressort}
    />
  )
}
