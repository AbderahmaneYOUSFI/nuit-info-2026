import { motion } from 'motion/react'
import { useState } from 'react'
import { useT } from '../../i18n/useT'
import type { CrossingEvent } from '../../offline/crossing/events'
import type { CrossingControls } from '../../offline/crossing/useCrossing'
import type { NetworkStatus } from '../../offline/networkStatus'
import { doux, ressort } from '../../styles/motion'
import { Icon } from '../../ui/Icon'
import './DemoPanel.css'

interface DemoPanelProps {
  crossing: CrossingControls
  forcedNetwork: NetworkStatus | undefined
  onForceNetwork: (status: NetworkStatus | undefined) => void
}

/** Événements déclenchables à la main, dans l'ordre d'une traversée. */
const MANUAL_EVENTS = [
  { type: 'tunnelEnter' },
  { type: 'remous' },
  { type: 'ukBorder' },
  { type: 'franceReturn' },
  { type: 'familyBreak' },
  { type: 'tunnelExit' },
] as const satisfies readonly CrossingEvent[]

const NETWORK_CHOICES = [undefined, 'online', 'degraded', 'offline'] as const

/** Panneau de démonstration pour le jury : traversée, événements un par un et réseau forcé. */
export function DemoPanel({ crossing, forcedNetwork, onForceNetwork }: DemoPanelProps) {
  const { t } = useT()
  const [open, setOpen] = useState(false)

  const networkLabel = (status: NetworkStatus | undefined) => {
    if (status === undefined) return t('crossing.panel.networkAuto')
    return status === 'online' ? t('network.online') : t(`network.${status}.title`)
  }

  return (
    <div className="demo-panel">
        {open && (
          <motion.section
            id="demo-panel"
            className="demo-panel__sheet"
            aria-labelledby="demo-panel-title"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={doux}
          >
            <h2 id="demo-panel-title" className="demo-panel__title">
              {t('crossing.panel.title')}
            </h2>

            <div className="demo-panel__row">
              {crossing.running ? (
                <button type="button" className="demo-panel__button" onClick={crossing.stop}>
                  {t('crossing.panel.stop')}
                </button>
              ) : (
                <>
                  <button type="button" className="demo-panel__button" onClick={() => crossing.start('fr-to-uk')}>
                    {t('crossing.panel.start')}
                  </button>
                  <button type="button" className="demo-panel__button" onClick={() => crossing.start('uk-to-fr')}>
                    {t('crossing.panel.startReverse')}
                  </button>
                </>
              )}
            </div>
            <div className="demo-panel__progress">
              <progress max={1} value={crossing.progress} aria-labelledby="demo-panel-progress" />
              <span id="demo-panel-progress">
                {crossing.running || crossing.minute > 0
                  ? t('crossing.panel.progress', { minute: Math.floor(crossing.minute) })
                  : t('crossing.panel.idle')}
              </span>
            </div>

            <fieldset className="demo-panel__group">
              <legend>{t('crossing.panel.events')}</legend>
              {MANUAL_EVENTS.map((event) => (
                <button
                  key={event.type}
                  type="button"
                  className="demo-panel__chip"
                  onClick={() => crossing.trigger(event)}
                >
                  {t(`crossing.buttons.${event.type}`)}
                </button>
              ))}
            </fieldset>

            <fieldset className="demo-panel__group">
              <legend>{t('crossing.panel.network')}</legend>
              {NETWORK_CHOICES.map((status) => (
                <button
                  key={status ?? 'auto'}
                  type="button"
                  className="demo-panel__chip"
                  aria-pressed={forcedNetwork === status}
                  onClick={() => onForceNetwork(status)}
                >
                  {networkLabel(status)}
                </button>
              ))}
            </fieldset>
          </motion.section>
        )}

      <motion.button
        type="button"
        className="demo-panel__toggle"
        aria-expanded={open}
        aria-controls="demo-panel"
        aria-label={open ? t('crossing.panel.close') : t('crossing.panel.open')}
        onClick={() => setOpen((value) => !value)}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.94 }}
        transition={ressort}
      >
        <Icon name={open ? 'close' : 'train'} size={26} />
      </motion.button>
    </div>
  )
}
