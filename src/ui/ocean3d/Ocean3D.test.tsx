import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Ocean3D from './Ocean3D'
import { createWebGLRenderer, webglAvailable, type OceanRenderer } from './renderer'

function fakeRenderer() {
  return {
    setSize: vi.fn<OceanRenderer['setSize']>(),
    render: vi.fn<OceanRenderer['render']>(),
    dispose: vi.fn<OceanRenderer['dispose']>(),
  } satisfies OceanRenderer
}

function canvas(container: HTMLElement): HTMLCanvasElement {
  const element = container.querySelector('canvas')
  if (!element) throw new Error('canevas introuvable')
  return element
}

function mockReducedMotion(reduce: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: reduce })),
  )
}

describe('Ocean3D', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    mockReducedMotion(false)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    delete document.documentElement.dataset.theme
  })

  it('reste invisible sans WebGL (jsdom), la vague SVG prend le relais', () => {
    const { container } = render(<Ocean3D />)
    expect(canvas(container)).toHaveAttribute('data-ready', 'false')
    expect(canvas(container)).toHaveAttribute('aria-hidden', 'true')
  })

  it('anime la scène image par image et libère tout au démontage', () => {
    const renderer = fakeRenderer()
    const { container, unmount } = render(<Ocean3D createRenderer={() => renderer} />)
    expect(canvas(container)).toHaveAttribute('data-ready', 'true')
    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(renderer.render.mock.calls.length).toBeGreaterThan(1)
    expect(renderer.setSize).toHaveBeenCalled()
    unmount()
    expect(renderer.dispose).toHaveBeenCalledOnce()
  })

  it('se redimensionne avec la fenêtre', () => {
    const renderer = fakeRenderer()
    render(<Ocean3D createRenderer={() => renderer} />)
    const calls = renderer.setSize.mock.calls.length
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    expect(renderer.setSize.mock.calls.length).toBe(calls + 1)
  })

  it('dessine une seule image fixe si les animations sont réduites, et suit le thème', async () => {
    mockReducedMotion(true)
    const renderer = fakeRenderer()
    const { rerender } = render(<Ocean3D createRenderer={() => renderer} />)
    const frames = renderer.render.mock.calls.length
    act(() => {
      vi.advanceTimersByTime(200)
    })
    expect(renderer.render.mock.calls.length).toBe(frames)

    document.documentElement.dataset.theme = 'dark'
    await act(async () => {
      await Promise.resolve()
    })
    expect(renderer.render.mock.calls.length).toBeGreaterThan(frames)

    rerender(<Ocean3D createRenderer={() => renderer} amplitude={2} splash />)
  })
})

describe('createWebGLRenderer', () => {
  it('renvoie null quand WebGL est absent', () => {
    expect(webglAvailable()).toBe(false)
    expect(createWebGLRenderer(document.createElement('canvas'))).toBeNull()
  })
})
