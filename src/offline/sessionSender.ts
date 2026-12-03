import type { SurfSession } from '../domain/surfSession'

/** Envoi d'une session à Surfrider. Rejette la promesse en cas d'échec. */
export interface SessionSender {
  send(session: SurfSession): Promise<void>
}

export interface FakeSenderOptions {
  /** Durée simulée d'un envoi (ms). 0 par défaut. */
  delayMs?: number
  /** Décide si l'envoi échoue. `attempt` compte les appels à `send`, à partir de 1. */
  shouldFail?: (session: SurfSession, attempt: number) => boolean
  /** Message de l'erreur levée en cas d'échec. */
  errorMessage?: string
}

export interface FakeSender extends SessionSender {
  /** Sessions effectivement « arrivées », dans l'ordre. */
  readonly sent: readonly SurfSession[]
}

export const FAKE_SEND_ERROR = 'Envoi simulé en échec'

/** Faux envoi pour les tests et la démo : aucune requête réseau, il n'y a pas de backend. */
export function createFakeSender(options: FakeSenderOptions = {}): FakeSender {
  const { delayMs = 0, shouldFail = () => false, errorMessage = FAKE_SEND_ERROR } = options
  const sent: SurfSession[] = []
  let attempt = 0

  return {
    sent,
    async send(session) {
      attempt += 1
      const currentAttempt = attempt
      if (delayMs > 0) await new Promise<void>((resolve) => setTimeout(resolve, delayMs))
      if (shouldFail(session, currentAttempt)) throw new Error(errorMessage)
      sent.push(session)
    },
  }
}
