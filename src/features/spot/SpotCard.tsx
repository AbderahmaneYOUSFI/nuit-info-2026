import { motion } from 'motion/react'
import { useState } from 'react'
import { useT } from '../../i18n/useT'
import { Chip } from '../../ui/Chip'
import { Icon } from '../../ui/Icon'
import type { IconName } from '../../ui/icons'
import { doux, ressort } from '../../styles/motion'
import {
  SPOTS,
  nextTide,
  rateSpot,
  toCardinal,
  toHhMm,
  windKind,
  type ConditionsRating,
  type Spot,
} from './spotConditions'
import './SpotCard.css'

/** Icône du verdict : de la plage à nettoyer jusqu'aux grosses vagues. */
const RATING_ICONS: Record<ConditionsRating, IconName> = {
  flat: 'leaf',
  petit: 'swell',
  bon: 'thumbs',
  gros: 'streak',
}

interface SpotCardProps {
  /** Heure de référence pour la prochaine marée (par défaut : ouverture de la fiche). */
  now?: Date
  /** Spots proposés (données d'exemple par défaut). */
  spots?: readonly Spot[]
}

/** Flèche décorative : pointe vers où va la houle ou le vent (« d'où vient » + 180°). */
function DirectionArrow({ deg }: { deg: number }) {
  return (
    <motion.span
      className="spot-card__arrow"
      aria-hidden="true"
      initial={false}
      animate={{ rotate: deg }}
      transition={ressort}
    >
      ↓
    </motion.span>
  )
}

/** Fiche d'un spot avant la session : houle, vent, marée, eau et verdict. */
export function SpotCard({ now, spots = SPOTS }: SpotCardProps) {
  const { t, lang } = useT()
  const [openedAt] = useState(() => new Date())
  const [selectedId, setSelectedId] = useState(spots[0]?.id)
  const spot = spots.find((s) => s.id === selectedId) ?? spots[0]
  const formatNumber = (value: number) => value.toLocaleString(lang)

  if (!spot) return null

  const kind = windKind(spot.wind.directionDeg, spot.beachFacingDeg)
  const rating = rateSpot(spot)
  const upcoming = nextTide(spot.tides, toHhMm(now ?? openedAt))

  return (
    <section className="spot" aria-labelledby="spot-title">
      <h2 id="spot-title" className="spot__title">
        {t('spot.title')}
      </h2>
      <p className="spot__demo" role="note">
        <Icon name="demo" size={16} />
        {t('spot.demo')}
      </p>

      <div className="spot__picker" role="group" aria-label={t('spot.picker')}>
        {spots.map((s) => (
          <Chip
            key={s.id}
            icon="location"
            label={s.city}
            pressed={s.id === spot.id}
            onToggle={() => setSelectedId(s.id)}
          />
        ))}
      </div>

      <motion.article
        key={spot.id}
        className="spot-card"
        aria-labelledby="spot-card-name"
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={doux}
      >
        <header className="spot-card__header">
          <h3 id="spot-card-name" className="spot-card__name">
            {spot.name}
          </h3>
          <p className="spot-card__place">
            {spot.city} · {spot.region}
          </p>
        </header>

        <div className={`spot-card__rating spot-card__rating--${rating}`}>
          <span className="spot-card__rating-icon">
            <Icon name={RATING_ICONS[rating]} size={28} />
          </span>
          <span>
            <span className="spot-card__label">{t('spot.rating.title')}</span>
            <strong className="spot-card__rating-text">{t(`spot.rating.${rating}.label`)}</strong>
          </span>
        </div>

        <div className="spot-card__grid">
          <section className="spot-card__block spot-card__block--swell">
            <h4 className="spot-card__label spot-card__label--icon">
              <Icon name="swell" size={16} />
              {t('spot.swell.title')}
            </h4>
            <p className="spot-card__hero">
              {t('spot.swell.height', { value: formatNumber(spot.swell.heightM) })}
            </p>
            <p>{t('spot.swell.period', { value: spot.swell.periodS })}</p>
            <p className="spot-card__direction">
              <DirectionArrow deg={spot.swell.directionDeg} />
              {t('spot.swell.direction', {
                direction: t(`spot.cardinals.${toCardinal(spot.swell.directionDeg)}`),
                deg: spot.swell.directionDeg,
              })}
            </p>
          </section>

          <section className="spot-card__block">
            <h4 className="spot-card__label spot-card__label--icon">
              <Icon name="wind" size={16} />
              {t('spot.wind.title')}
            </h4>
            <p className="spot-card__value">
              {t('spot.wind.speed', { value: spot.wind.speedKmh })}
            </p>
            <p className="spot-card__direction">
              <DirectionArrow deg={spot.wind.directionDeg} />
              {t('spot.wind.direction', {
                direction: t(`spot.cardinals.${toCardinal(spot.wind.directionDeg)}`),
              })}
            </p>
            <p className={`spot-card__wind spot-card__wind--${kind}`}>
              {t(`spot.wind.kind.${kind}`)}
            </p>
          </section>

          <section className="spot-card__block">
            <h4 className="spot-card__label spot-card__label--icon">
              <Icon name="water" size={16} />
              {t('spot.water.title')}
            </h4>
            <p className="spot-card__value">
              {t('spot.water.temp', { value: formatNumber(spot.waterTempC) })}
            </p>
          </section>

          <section className="spot-card__block spot-card__block--tide">
            <h4 className="spot-card__label spot-card__label--icon">
              <Icon name="tide" size={16} />
              {t('spot.tide.title')}
            </h4>
            {upcoming && (
              <p className="spot-card__next-tide">
                <span>{t('spot.tide.next')}</span>{' '}
                <strong className="spot-card__value">
                  {t('spot.tide.nextValue', {
                    type: t(`spot.tide.${upcoming.tide.type}`),
                    time: upcoming.tide.time,
                  })}
                </strong>
                {upcoming.tomorrow && <span> ({t('spot.tide.tomorrow')})</span>}
              </p>
            )}
            <p className="spot-card__label">{t('spot.tide.today')}</p>
            <ul className="spot-card__tides">
              {spot.tides.map((tide) => (
                <li
                  key={tide.time}
                  className="spot-card__tide"
                  aria-current={tide === upcoming?.tide && !upcoming.tomorrow ? 'time' : undefined}
                >
                  <span className="spot-card__tide-time">{tide.time}</span>
                  <span>{t(`spot.tide.${tide.type}`)}</span>
                  <span className="spot-card__tide-coef">
                    {t('spot.tide.coefficient', { value: tide.coefficient })}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </motion.article>
    </section>
  )
}
