import { ICONS, type IconName } from './icons'

interface IconProps {
  name: IconName
  /** Taille en pixels (par défaut 20). */
  size?: number
  className?: string
}

/** Icône décorative : toujours cachée aux lecteurs d'écran, le texte voisin porte le sens. */
export function Icon({ name, size = 20, className = 'icon' }: IconProps) {
  const Svg = ICONS[name]
  return <Svg className={className} size={size} strokeWidth={2.25} aria-hidden="true" focusable="false" />
}
