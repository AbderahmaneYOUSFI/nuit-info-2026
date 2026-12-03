import { motion } from 'motion/react'
import { useMemo } from 'react'
import { BADGES, badgeProgress, earnedBadges, type BadgeId } from '../../domain/badges'
import type { SurfSession } from '../../domain/surfSession'
import type { TranslateFn } from '../../i18n/languageContext'
import { useT } from '../../i18n/useT'
import { rebond, ressort } from '../../styles/motion'
import { Icon } from '../../ui/Icon'
import './BadgeBoard.css'

interface BadgeBoardProps {
  sessions: readonly SurfSession[]
}

/** Décalage d'apparition entre deux badges (secondes). */
const STAGGER = 0.04

/** Valeur affichée d'une jauge : le badge `ten-hours` compte en minutes, on l'affiche en heures. */
function displayValue(id: BadgeId, value: number, t: TranslateFn): string {
  if (id === 'ten-hours') return t('badges.hoursValue', { h: Math.floor(value / 60) })
  return String(value)
}

/** Tableau des badges : gagnés en couleur, les autres grisés avec leur progression. */
export function BadgeBoard({ sessions }: BadgeBoardProps) {
  const { t } = useT()
  const progress = useMemo(() => badgeProgress(sessions), [sessions])
  const earned = useMemo(() => new Set(earnedBadges(sessions)), [sessions])
  const countKey = earned.size > 1 ? 'badges.countMany' : 'badges.countOne'

  return (
    <section className="badge-board" aria-labelledby="badge-board-title">
      <div className="badge-board__header">
        <h2 id="badge-board-title" className="badge-board__title">
          {t('badges.title')}
        </h2>
        <p className="badge-board__count">
          {t(countKey, { count: earned.size, total: BADGES.length })}
        </p>
      </div>

      <ul className="badge-board__grid">
        {BADGES.map(({ id }, index) => {
          const isEarned = earned.has(id)
          const { current, target } = progress[id]
          const currentText = displayValue(id, current, t)
          const targetText = displayValue(id, target, t)
          return (
            <motion.li
              key={`${id}-${isEarned ? 'earned' : 'locked'}`}
              className="badge-board__badge"
              data-earned={isEarned}
              initial={
                isEarned ? { opacity: 0, scale: 0.7, rotateY: -180 } : { opacity: 0, y: 12 }
              }
              animate={isEarned ? { opacity: 1, scale: 1, rotateY: 0 } : { opacity: 1, y: 0 }}
              transition={{ ...(isEarned ? rebond : ressort), delay: index * STAGGER }}
            >
              <span className="badge-board__medal">
                <Icon name={id} size={30} />
              </span>
              <h3 className="badge-board__name">{t(`badges.items.${id}.name`)}</h3>
              <p className="badge-board__description">{t(`badges.items.${id}.description`)}</p>
              {isEarned ? (
                <p className="badge-board__earned">{t('badges.earned')}</p>
              ) : (
                <div className="badge-board__progress">
                  <progress
                    value={current}
                    max={target}
                    aria-label={t('badges.progressLabel', {
                      current: currentText,
                      target: targetText,
                    })}
                  />
                  <span aria-hidden="true">
                    {t('badges.progress', { current: currentText, target: targetText })}
                  </span>
                </div>
              )}
            </motion.li>
          )
        })}
      </ul>
    </section>
  )
}
