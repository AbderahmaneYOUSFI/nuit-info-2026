import { motion, useReducedMotion } from 'motion/react'
import { useMemo } from 'react'
import { summarizeSessions } from '../../domain/sessionStats'
import { POLLUTION_SIGNS, SYMPTOMS, type SurfSession } from '../../domain/surfSession'
import { useT } from '../../i18n/useT'
import { ressort } from '../../styles/motion'
import { formatWaterTime } from './formatWaterTime'
import { Icon } from '../../ui/Icon'
import './SessionHistory.css'

interface SessionHistoryProps {
  sessions: readonly SurfSession[]
}

/** Décalage d'apparition entre deux sessions de la liste (secondes). */
const STAGGER = 0.04

/** Clé de tri : date puis heure d'entrée, comparables dans l'ordre lexicographique. */
function sortKey(session: SurfSession): string {
  return `${session.date}T${session.startTime}`
}

function formatDate(date: string, lang: string): string {
  const [year, month, day] = date.split('-').map(Number)
  return new Intl.DateTimeFormat(lang, {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day)))
}

/** Historique des sessions : chiffres clés puis liste, la plus récente en premier. */
export function SessionHistory({ sessions }: SessionHistoryProps) {
  const { t } = useT()
  const summary = useMemo(() => summarizeSessions(sessions), [sessions])
  const sorted = useMemo(
    () => [...sessions].sort((a, b) => sortKey(b).localeCompare(sortKey(a))),
    [sessions],
  )

  return (
    <section className="session-history" aria-labelledby="session-history-title">
      <h2 id="session-history-title" className="session-history__title">
        {t('history.title')}
      </h2>

      {sessions.length === 0 ? (
        <p className="session-history__empty">{t('history.empty')}</p>
      ) : (
        <>
          <dl className="session-history__stats" aria-label={t('history.statsLabel')}>
            <HeroStat value={String(summary.count)} label={t('history.sessions')} />
            <HeroStat
              value={formatWaterTime(summary.totalMinutes, t)}
              label={t('history.timeInWater')}
            />
            <HeroStat value={String(summary.topSpot)} label={t('history.topSpot')} small />
          </dl>

          <ol className="session-history__list">
            {sorted.map((session, index) => (
              <SessionItem key={session.id} session={session} index={index} />
            ))}
          </ol>
        </>
      )}
    </section>
  )
}

interface HeroStatProps {
  value: string
  label: string
  small?: boolean
}

/** Chiffre héros : la nouvelle valeur arrive par le bas quand elle change. */
function HeroStat({ value, label, small = false }: HeroStatProps) {
  const reduceMotion = useReducedMotion()
  return (
    <div className="session-history__stat">
      <dt className="session-history__stat-label">{label}</dt>
      <dd className={small ? 'session-history__stat-value is-small' : 'session-history__stat-value'}>
        <motion.span
          key={value}
          className="session-history__stat-roll"
          initial={reduceMotion ? false : { y: '60%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={ressort}
        >
          {value}
        </motion.span>
      </dd>
    </div>
  )
}

interface SessionItemProps {
  session: SurfSession
  index: number
}

function SessionItem({ session, index }: SessionItemProps) {
  const { t, lang } = useT()
  const pollution = POLLUTION_SIGNS.filter(({ id }) => session.pollution.includes(id))
  const symptoms = SYMPTOMS.filter(({ id }) => session.symptoms.includes(id))

  return (
    <motion.li
      className="session-history__item"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...ressort, delay: index * STAGGER }}
    >
      <div className="session-history__head">
        <h3 className="session-history__spot">{session.spot}</h3>
        <span className="session-history__duration">
          {formatWaterTime(session.durationMinutes, t)}
        </span>
      </div>
      <p className="session-history__meta">
        <span className="session-history__city">{session.city}</span>
        {' · '}
        <time dateTime={`${session.date}T${session.startTime}`}>
          {t('history.entry', { date: formatDate(session.date, lang), time: session.startTime })}
        </time>
      </p>

      {pollution.length > 0 && (
        <ul className="session-history__tags is-pollution" aria-label={t('history.pollution')}>
          {pollution.map(({ id }) => (
            <li key={id} className="session-history__tag">
              <Icon name={id} size={16} /> {t(`labels.pollution.${id}`)}
            </li>
          ))}
        </ul>
      )}

      {symptoms.length > 0 && (
        <ul className="session-history__tags is-symptoms" aria-label={t('history.symptoms')}>
          {symptoms.map(({ id }) => (
            <li key={id} className="session-history__tag">
              <Icon name={id} size={16} /> {t(`labels.symptomes.${id}`)}
            </li>
          ))}
        </ul>
      )}
    </motion.li>
  )
}
