import { motion } from 'motion/react'
import { useT } from '../../i18n/useT'
import { ressort } from '../../styles/motion'
import { Icon } from '../../ui/Icon'
import { SCREENS, type Screen } from './screens'
import './TabBar.css'

interface TabBarProps {
  current: Screen
  onChange: (screen: Screen) => void
}

/** Navigation principale en pilules ; l'écran courant est marqué par `aria-current`. */
export function TabBar({ current, onChange }: TabBarProps) {
  const { t } = useT()
  return (
    <nav className="tab-bar" aria-label={t('nav.label')}>
      <ul className="tab-bar__list">
        {SCREENS.map((screen) => {
          const active = screen === current
          return (
            <li key={screen}>
              <button
                type="button"
                className="tab-bar__tab"
                aria-current={active ? 'page' : undefined}
                onClick={() => onChange(screen)}
              >
                {active && (
                  <motion.span layoutId="tab-bar-active" className="tab-bar__active" transition={ressort} />
                )}
                <span className="tab-bar__text">
                  <Icon name={screen} size={18} />
                  {t(`nav.${screen}`)}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
