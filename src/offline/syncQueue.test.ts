import { describe, expect, it } from 'vitest'
import {
  enqueue,
  markFailed,
  markSent,
  nextToSend,
  pendingCount,
  retryDelay,
  RETRY_BASE_MS,
  RETRY_MAX_MS,
  shouldRetry,
  type SyncQueue,
} from './syncQueue'

const empty: SyncQueue = []

describe('enqueue', () => {
  it('ajoute une session en fin de file avec zéro tentative', () => {
    const queue = enqueue(enqueue(empty, 'a', 10), 'b', 20)
    expect(queue).toEqual([
      { sessionId: 'a', attempts: 0, enqueuedAt: 10 },
      { sessionId: 'b', attempts: 0, enqueuedAt: 20 },
    ])
  })

  it('ne crée pas de doublon et renvoie la même file', () => {
    const queue = enqueue(empty, 'a', 10)
    expect(enqueue(queue, 'a', 30)).toBe(queue)
  })

  it('ne modifie pas la file d’origine', () => {
    const queue = enqueue(empty, 'a', 10)
    enqueue(queue, 'b', 20)
    expect(queue).toHaveLength(1)
  })
})

describe('markSent', () => {
  it('retire la session envoyée', () => {
    const queue = enqueue(enqueue(empty, 'a', 1), 'b', 2)
    expect(markSent(queue, 'a').map((item) => item.sessionId)).toEqual(['b'])
  })

  it('ignore une session inconnue', () => {
    const queue = enqueue(empty, 'a', 1)
    expect(markSent(queue, 'z')).toEqual(queue)
  })
})

describe('markFailed', () => {
  it('incrémente les tentatives, note l’erreur et garde la place', () => {
    const queue = enqueue(enqueue(empty, 'a', 1), 'b', 2)
    const failed = markFailed(markFailed(queue, 'a', 'timeout', 100), 'a', 'boom', 200)
    expect(failed[0]).toEqual({
      sessionId: 'a',
      attempts: 2,
      lastError: 'boom',
      enqueuedAt: 1,
      lastAttemptAt: 200,
    })
    expect(failed[1]).toBe(queue[1])
  })
})

describe('pendingCount et nextToSend', () => {
  it('compte les éléments en attente', () => {
    expect(pendingCount(empty)).toBe(0)
    expect(pendingCount(enqueue(enqueue(empty, 'a', 1), 'b', 2))).toBe(2)
  })

  it('renvoie la tête de file, ou rien si elle est vide', () => {
    expect(nextToSend(empty)).toBeUndefined()
    expect(nextToSend(enqueue(enqueue(empty, 'a', 1), 'b', 2))?.sessionId).toBe('a')
  })
})

describe('retryDelay et shouldRetry', () => {
  it('double le délai à chaque échec, avec un plafond', () => {
    expect(retryDelay(0)).toBe(0)
    expect(retryDelay(1)).toBe(RETRY_BASE_MS)
    expect(retryDelay(2)).toBe(RETRY_BASE_MS * 2)
    expect(retryDelay(3)).toBe(RETRY_BASE_MS * 4)
    expect(retryDelay(50)).toBe(RETRY_MAX_MS)
  })

  it('autorise tout de suite un élément jamais tenté', () => {
    const [item] = enqueue(empty, 'a', 1)
    expect(shouldRetry(item, 1)).toBe(true)
  })

  it('attend la fin du délai après un échec', () => {
    const [item] = markFailed(enqueue(empty, 'a', 1), 'a', 'boom', 1000)
    expect(shouldRetry(item, 1000 + RETRY_BASE_MS - 1)).toBe(false)
    expect(shouldRetry(item, 1000 + RETRY_BASE_MS)).toBe(true)
  })
})
