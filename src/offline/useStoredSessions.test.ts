import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { SurfSession } from '../domain/surfSession'
import { createMemoryStorage, type SessionStorage } from './storage'
import { useStoredSessions } from './useStoredSessions'

function session(id: string): SurfSession {
  return {
    id,
    city: 'Plomeur',
    spot: 'La Torche',
    date: '2026-12-03',
    startTime: '14:00',
    endTime: '15:00',
    durationMinutes: 60,
    products: [],
    attendance: { swimmers: 0, waterSports: 6, fishingBoats: 0, leisureBoats: 0, sailingBoats: 1 },
    pollution: ['dechets'],
    symptoms: ['aucun'],
  }
}

describe('useStoredSessions', () => {
  it('lit les sessions déjà enregistrées au montage', async () => {
    const storage = createMemoryStorage({ sessions: [session('a'), session('b')] })
    const { result } = renderHook(() => useStoredSessions(storage))
    await waitFor(() => expect(result.current.sessions.map((s) => s.id)).toEqual(['a', 'b']))
  })

  it('relit le stockage à la demande', async () => {
    const storage = createMemoryStorage()
    const { result } = renderHook(() => useStoredSessions(storage))
    await storage.saveSession(session('c'))
    act(() => result.current.refresh())
    await waitFor(() => expect(result.current.sessions).toHaveLength(1))
  })

  it('garde la liste affichée si le stockage est illisible', async () => {
    const broken: SessionStorage = {
      ...createMemoryStorage(),
      listSessions: () => Promise.reject(new Error('base corrompue')),
    }
    const listSessions = vi.spyOn(broken, 'listSessions')
    const { result } = renderHook(() => useStoredSessions(broken))
    await waitFor(() => expect(listSessions).toHaveBeenCalled())
    expect(result.current.sessions).toEqual([])
  })

  it('ne met plus à jour l’état après le démontage', async () => {
    let release: (list: readonly SurfSession[]) => void = () => {}
    const slow: SessionStorage = {
      ...createMemoryStorage(),
      listSessions: () => new Promise((resolve) => (release = resolve)),
    }
    const { result, unmount } = renderHook(() => useStoredSessions(slow))
    unmount()
    await act(async () => release([session('z')]))
    expect(result.current.sessions).toEqual([])
  })
})
