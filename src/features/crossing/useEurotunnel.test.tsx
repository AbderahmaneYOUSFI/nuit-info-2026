import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import type { SurfSession } from '../../domain/surfSession'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import { useT } from '../../i18n/useT'
import { createFakeSender } from '../../offline/sessionSender'
import { createMemoryStorage, type SessionStorage } from '../../offline/storage'
import { useEurotunnel, type UseEurotunnelOptions } from './useEurotunnel'

const SESSION: SurfSession = {
  id: 's1',
  city: 'Wissant',
  spot: 'La Baie',
  date: '2026-12-03',
  startTime: '10:00',
  endTime: '11:00',
  durationMinutes: 60,
  products: [],
  attendance: { swimmers: 0, waterSports: 2, fishingBoats: 0, leisureBoats: 0, sailingBoats: 0 },
  pollution: [],
  symptoms: ['aucun'],
}

const wrapper = ({ children }: { children: ReactNode }) => <LanguageProvider>{children}</LanguageProvider>
const neverAnswers = () => new Promise<never>(() => {})

function renderEurotunnel(options: UseEurotunnelOptions) {
  return renderHook(
    () => ({ eurotunnel: useEurotunnel({ ping: neverAnswers, ...options }), lang: useT().lang }),
    { wrapper },
  )
}

afterEach(() => {
  delete document.documentElement.dataset.theme
})

describe('useEurotunnel', () => {
  it('garde une session saisie hors connexion puis l’envoie au retour du réseau', async () => {
    const storage = createMemoryStorage()
    const sender = createFakeSender()
    const { result } = renderEurotunnel({ storage, sender })

    act(() => result.current.eurotunnel.forceNetwork('offline'))
    expect(result.current.eurotunnel.networkStatus).toBe('offline')
    act(() => result.current.eurotunnel.recordSession(SESSION))
    await waitFor(() => expect(result.current.eurotunnel.sync.pending).toBe(1))
    expect(sender.sent).toEqual([])

    act(() => result.current.eurotunnel.forceNetwork('online'))
    await waitFor(() => expect(result.current.eurotunnel.sync.lastSyncedCount).toBe(1))
    expect(result.current.eurotunnel.sync.pending).toBe(0)
    expect(sender.sent).toEqual([SESSION])
    expect(result.current.eurotunnel.sessions).toEqual([SESSION])
  })

  it('ouvre le quiz à la pause en famille et le referme', () => {
    const { result } = renderEurotunnel({ storage: createMemoryStorage(), sender: createFakeSender() })
    act(() => result.current.eurotunnel.crossing.trigger({ type: 'familyBreak' }))
    expect(result.current.eurotunnel.quizOpen).toBe(true)
    act(() => result.current.eurotunnel.closeQuiz())
    expect(result.current.eurotunnel.quizOpen).toBe(false)
    act(() => result.current.eurotunnel.openQuiz())
    expect(result.current.eurotunnel.quizOpen).toBe(true)
  })

  it('passe l’interface en anglais au contrôle britannique', () => {
    const { result } = renderEurotunnel({ storage: createMemoryStorage(), sender: createFakeSender() })
    act(() => result.current.eurotunnel.crossing.trigger({ type: 'ukBorder' }))
    expect(result.current.lang).toBe('en')
  })

  it('ne bloque pas la saisie si le stockage est en panne', async () => {
    const broken: SessionStorage = {
      ...createMemoryStorage(),
      saveSession: () => Promise.reject(new Error('disque plein')),
    }
    const { result } = renderEurotunnel({ storage: broken, sender: createFakeSender() })
    act(() => result.current.eurotunnel.forceNetwork('offline'))
    act(() => result.current.eurotunnel.recordSession(SESSION))
    await act(() => Promise.resolve())
    expect(result.current.eurotunnel.sync.pending).toBe(0)
  })
})
