import { AnimatePresence, motion } from 'motion/react'
import { useT } from '../../i18n/useT'
import type { NetworkStatus } from '../../offline/networkStatus'
import { doux } from '../../styles/motion'
import { Icon } from '../../ui/Icon'
import './NetworkBanner.css'

interface NetworkBannerProps {
  status: NetworkStatus
}

/** Bandeau d'état réseau : invisible en ligne, explicite en mode dégradé ou hors connexion. */
export function NetworkBanner({ status }: NetworkBannerProps) {
  const { t } = useT()

  return (
    <AnimatePresence>
      {status !== 'online' && (
        <motion.div
          key={status}
          role="status"
          className="network-banner"
          data-status={status}
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={doux}
        >
          <Icon name={status === 'offline' ? 'offline' : 'slow'} className="network-banner__icon" />
          <span>
            <strong className="network-banner__title">{t(`network.${status}.title`)}</strong>{' '}
            {t(`network.${status}.detail`)}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
