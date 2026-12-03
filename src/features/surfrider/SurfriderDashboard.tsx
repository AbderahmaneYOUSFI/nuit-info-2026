import { motion } from 'motion/react'
import { useId, useMemo, useState } from 'react'
import { POLLUTION_SIGNS, SYMPTOMS, type SurfSession } from '../../domain/surfSession'
import { useT } from '../../i18n/useT'
import { ressort } from '../../styles/motion'
import { PrimaryButton } from '../../ui/PrimaryButton'
import { browserDownloadDeps, downloadCsv } from './csvDownload'
import { barPercent, computeDashboardStats, splitMinutes } from './dashboardStats'
import './SurfriderDashboard.css'

interface SurfriderDashboardProps {
  readonly sessions: readonly SurfSession[]
}

interface BarRow {
  readonly key: string
  readonly label: string
  readonly count: number
  readonly emoji?: string
  /** `ok` : barre verte (ex. « en pleine forme »). */
  readonly tone?: 'ok'
}

const EMOJI_BY_ID: Readonly<Record<string, string>> = Object.fromEntries(
  [...POLLUTION_SIGNS, ...SYMPTOMS].map(({ id, emoji }) => [id, emoji]),
)

/** Décalage entre deux barres à l'apparition (40 ms). */
const STAGGER_SECONDS = 0.04

/** Tableau de bord des données remontées à Surfrider (présentationnel). */
export function SurfriderDashboard({ sessions }: SurfriderDashboardProps) {
  const { t } = useT()
  const titleId = useId()
  const stats = useMemo(() => computeDashboardStats(sessions), [sessions])
  const empty = stats.sessionCount === 0

  const spotRows: BarRow[] = stats.bySpot.map(({ city, spot, count }) => ({
    key: `${city}/${spot}`,
    label: t('surfrider.spotLabel', { spot, city }),
    count,
  }))

  const pollutionRows: BarRow[] = stats.pollution.map(({ id, count }) => ({
    key: id,
    label: t(`labels.pollution.${id}`),
    emoji: EMOJI_BY_ID[id],
    count,
  }))

  const symptomRows: BarRow[] = stats.symptoms.reported.map(({ id, count }) => ({
    key: id,
    label: t(`labels.symptomes.${id}`),
    emoji: EMOJI_BY_ID[id],
    count,
  }))
  if (stats.symptoms.none > 0) {
    symptomRows.push({
      key: 'aucun',
      label: t('labels.symptomes.aucun'),
      emoji: EMOJI_BY_ID.aucun,
      count: stats.symptoms.none,
      tone: 'ok',
    })
  }

  const exposure = splitMinutes(stats.exposure.totalMinutes)

  return (
    <section className="surfrider" aria-labelledby={titleId}>
      <h2 id={titleId} className="surfrider__title">
        {t('surfrider.title')}
      </h2>

      {empty ? (
        <p className="surfrider__empty">{t('surfrider.empty')}</p>
      ) : (
        <>
          <p className="surfrider__intro">{t('surfrider.intro')}</p>

          <div role="group" aria-label={t('surfrider.keyFigures')}>
            <dl className="surfrider__figures">
              <div className="surfrider__figure">
                <dt>{t('surfrider.sessions')}</dt>
                <dd className="surfrider__figure-value">{stats.sessionCount}</dd>
              </div>
              <div className="surfrider__figure">
                <dt>{t('surfrider.exposure')}</dt>
                <dd className="surfrider__figure-value">
                  {t('surfrider.exposureValue', exposure)}
                </dd>
                <dd className="surfrider__figure-hint">
                  {t('surfrider.average', {
                    minutes: stats.exposure.averageMinutes,
                  })}
                </dd>
              </div>
              <div className="surfrider__figure">
                <dt>{t('surfrider.symptomRate')}</dt>
                <dd className="surfrider__figure-value">
                  {t('surfrider.symptomRateValue', { rate: stats.symptomRate })}
                </dd>
              </div>
            </dl>
          </div>

          <BarCard title={t('surfrider.bySpot')} rows={spotRows} emptyText="" />
          <BarCard
            title={t('surfrider.pollution')}
            rows={pollutionRows}
            emptyText={t('surfrider.noPollution')}
          />
          <BarCard
            title={t('surfrider.symptoms')}
            rows={symptomRows}
            emptyText={t('surfrider.noSymptom')}
          />
        </>
      )}

      <ExportCard sessions={sessions} />
    </section>
  )
}

interface BarCardProps {
  readonly title: string
  readonly rows: readonly BarRow[]
  readonly emptyText: string
}

/** Carte avec un classement en barres horizontales ; la valeur est aussi écrite en texte. */
function BarCard({ title, rows, emptyText }: BarCardProps) {
  const max = Math.max(0, ...rows.map((row) => row.count))
  return (
    <article className="surfrider__card">
      <h3 className="surfrider__card-title">{title}</h3>
      {rows.length === 0 ? (
        <p className="surfrider__card-empty">{emptyText}</p>
      ) : (
        <ul className="surfrider__bars">
          {rows.map((row, index) => (
            <li key={row.key} className="surfrider__bar" data-tone={row.tone}>
              <span className="surfrider__bar-label">
                {row.emoji && <span aria-hidden="true">{row.emoji} </span>}
                {row.label}
              </span>
              <span className="surfrider__bar-count">{row.count}</span>
              <span className="surfrider__bar-track" aria-hidden="true">
                <motion.span
                  className="surfrider__bar-fill"
                  style={{
                    width: `${barPercent(row.count, max)}%`,
                    originX: 0,
                  }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ ...ressort, delay: index * STAGGER_SECONDS }}
                />
              </span>
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}

type ExportState = { readonly kind: 'done'; readonly fileName: string } | { readonly kind: 'error' }

/** Bouton d'export CSV anonymisé, désactivé sans session. */
function ExportCard({ sessions }: SurfriderDashboardProps) {
  const { t } = useT()
  const [state, setState] = useState<ExportState | null>(null)

  function handleExport() {
    try {
      setState({
        kind: 'done',
        fileName: downloadCsv(sessions, browserDownloadDeps()),
      })
    } catch {
      setState({ kind: 'error' })
    }
  }

  return (
    <div className="surfrider__export">
      <PrimaryButton onClick={handleExport} disabled={sessions.length === 0}>
        {t('surfrider.export')}
      </PrimaryButton>
      <p className="surfrider__export-note">{t('surfrider.exportNote')}</p>
      <output className="surfrider__export-status" data-kind={state?.kind}>
        {state?.kind === 'done' && t('surfrider.exported', { fileName: state.fileName })}
        {state?.kind === 'error' && t('surfrider.exportFailed')}
      </output>
    </div>
  )
}
