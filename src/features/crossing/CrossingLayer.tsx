import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useT } from '../../i18n/useT'
import type { CrossingEvent, Terminal } from '../../offline/crossing/events'
import { doux, rebond } from '../../styles/motion'
import { QuizGame } from '../quiz/QuizGame'
import { DemoPanel } from './DemoPanel'
import type { EurotunnelState } from './useEurotunnel'
import './CrossingLayer.css'

/** Durée d'affichage d'un message de traversée ou de synchronisation. */
export const TOAST_MS = 4000

const TERMINALS: Record<Terminal, string> = { coquelles: 'Coquelles', folkestone: 'Folkestone' }

function terminalOf(event: CrossingEvent): string {
  if (event.type === 'departure') return TERMINALS[event.from]
  if (event.type === 'arrival') return TERMINALS[event.to]
  return ''
}

/** Affiche `value` pendant TOAST_MS à chaque changement, puis le masque. */
function useTransient<T>(value: T | null): T | null {
  const [shown, setShown] = useState<T | null>(null)
  const [previous, setPrevious] = useState<T | null>(null)
  if (value !== previous) {
    setPrevious(value)
    setShown(value)
  }
  useEffect(() => {
    if (shown === null) return
    const timer = setTimeout(() => setShown(null), TOAST_MS)
    return () => clearTimeout(timer)
  }, [shown])
  return shown
}

interface CrossingLayerProps {
  eurotunnel: EurotunnelState
}

/** Couche du défi Eurotunnel : messages de traversée, état de l'envoi, quiz et panneau de démo. */
export function CrossingLayer({ eurotunnel }: CrossingLayerProps) {
  const { t } = useT()
  const { crossing, sync, quizOpen, closeQuiz, forcedNetwork, forceNetwork } = eurotunnel
  const event = useTransient(crossing.lastEvent)
  const { lastSyncedCount, acknowledgeSynced, pending } = sync

  useEffect(() => {
    if (lastSyncedCount === 0) return
    const timer = setTimeout(acknowledgeSynced, TOAST_MS)
    return () => clearTimeout(timer)
  }, [lastSyncedCount, acknowledgeSynced])

  let syncMessage: string | null = null
  if (lastSyncedCount > 0) {
    syncMessage =
      lastSyncedCount === 1 ? t('sync.syncedOne') : t('sync.syncedMany', { count: lastSyncedCount })
  } else if (pending > 0) {
    syncMessage = pending === 1 ? t('sync.pendingOne') : t('sync.pendingMany', { count: pending })
  }

  return (
    <>
      <div className="crossing-toasts" role="status" aria-live="polite">
          {event && (
            <motion.p
              key={`event-${event.type}`}
              className="crossing-toast"
              data-event={event.type}
              initial={{ opacity: 0, y: -12, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={rebond}
            >
              {t(`crossing.events.${event.type}`, { terminal: terminalOf(event) })}
            </motion.p>
          )}
          {syncMessage && (
            <motion.p
              key={lastSyncedCount > 0 ? 'synced' : 'pending'}
              className="crossing-toast crossing-toast--sync"
              data-synced={lastSyncedCount > 0}
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={doux}
            >
              {syncMessage}
            </motion.p>
          )}
      </div>

      {quizOpen && (
        <div className="quiz-dialog">
          <div className="quiz-dialog__window" role="dialog" aria-modal="true" aria-labelledby="quiz-title">
            <QuizGame onClose={closeQuiz} />
          </div>
        </div>
      )}

      <DemoPanel crossing={crossing} forcedNetwork={forcedNetwork} onForceNetwork={forceNetwork} />
    </>
  )
}
