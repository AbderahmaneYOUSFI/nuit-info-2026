import { motion } from 'motion/react'
import { ressort } from '../styles/motion'
import { Icon } from './Icon'
import type { IconName } from './icons'
import './Chip.css'

export interface ChipOption {
  id: IconName
  label: string
}

interface ChipProps {
  icon: IconName
  label: string
  pressed: boolean
  onToggle: () => void
}

/** Puce à bascule : une icône, un libellé, et un état choisi ou non. */
export function Chip({ icon, label, pressed, onToggle }: ChipProps) {
  return (
    <motion.button
      type="button"
      className="chip"
      aria-pressed={pressed}
      onClick={onToggle}
      animate={{ scale: pressed ? 1.06 : 1 }}
      whileTap={{ scale: 0.94 }}
      transition={ressort}
    >
      <Icon name={icon} className="chip__icon" />
      <span className="chip__label">{label}</span>
    </motion.button>
  )
}

interface ChipGroupProps {
  legend: string
  options: readonly ChipOption[]
  selected: readonly string[]
  onChange: (next: string[]) => void
}

/** Groupe de puces à sélection multiple, présenté comme un fieldset. */
export function ChipGroup({ legend, options, selected, onChange }: ChipGroupProps) {
  const toggle = (id: string) => {
    onChange(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id])
  }

  return (
    <fieldset className="chip-group">
      <legend className="chip-group__legend">{legend}</legend>
      <div className="chip-group__list">
        {options.map((option) => (
          <Chip
            key={option.id}
            icon={option.id}
            label={option.label}
            pressed={selected.includes(option.id)}
            onToggle={() => toggle(option.id)}
          />
        ))}
      </div>
    </fieldset>
  )
}
