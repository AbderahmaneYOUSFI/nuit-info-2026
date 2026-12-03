import { useEffect, useRef, useState } from 'react'
import { HOP_SECONDS } from './waveMath'
import { createOceanScene } from './oceanScene'
import { createWebGLRenderer, type RendererFactory } from './renderer'
import './Ocean3D.css'

interface Ocean3DProps {
  /** Hauteur de la houle (1 = calme, 2 = remous de la traversée). */
  amplitude?: number
  /** Vrai juste après l'enregistrement d'une session : la planche saute. */
  splash?: boolean
  /** Moteur de rendu (WebGL par défaut ; injecté dans les tests). */
  createRenderer?: RendererFactory
}

/** Écart maximal entre deux images (s) : évite un bond après un onglet en arrière-plan. */
const MAX_DT = 0.1

/**
 * Océan 3D low-poly de l'en-tête : la houle ondule, une planche flotte dessus,
 * saute quand une session est enregistrée et suit le thème sombre du tunnel.
 * Purement décoratif : caché aux lecteurs d'écran, figé si l'utilisateur limite les animations.
 */
export default function Ocean3D({ amplitude = 1, splash = false, createRenderer = createWebGLRenderer }: Ocean3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const live = useRef({ amplitude, hopStartedAt: Number.NEGATIVE_INFINITY })
  const [ready, setReady] = useState(false)

  useEffect(() => {
    live.current.amplitude = amplitude
  }, [amplitude])

  useEffect(() => {
    if (splash) live.current.hopStartedAt = performance.now()
  }, [splash])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const renderer = createRenderer(canvas)
    if (!renderer) return

    const ocean = createOceanScene()
    const root = document.documentElement
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    let frame = 0
    let last = performance.now()

    const draw = (now: number) => {
      const dt = reducedMotion ? 0 : Math.min((now - last) / 1000, MAX_DT)
      last = now
      const hopElapsed = (now - live.current.hopStartedAt) / 1000
      ocean.update(dt, {
        amplitude: live.current.amplitude,
        hopElapsed: reducedMotion || hopElapsed > HOP_SECONDS ? -1 : hopElapsed,
      })
      renderer.render(ocean.scene, ocean.camera)
    }

    const tick = (now: number) => {
      draw(now)
      frame = requestAnimationFrame(tick)
    }

    const applyTheme = () => {
      ocean.setTheme(root.dataset.theme === 'dark' ? 'dark' : 'light')
      if (reducedMotion) draw(performance.now())
    }

    const resize = () => {
      const { clientWidth, clientHeight } = canvas
      renderer.setSize(clientWidth, clientHeight)
      ocean.resize(clientWidth, clientHeight)
      if (reducedMotion) draw(performance.now())
    }

    const themeObserver = new MutationObserver(applyTheme)
    themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
    window.addEventListener('resize', resize)
    applyTheme()
    resize()
    if (reducedMotion) draw(last)
    else frame = requestAnimationFrame(tick)
    setReady(true)

    return () => {
      cancelAnimationFrame(frame)
      themeObserver.disconnect()
      window.removeEventListener('resize', resize)
      ocean.dispose()
      renderer.dispose()
    }
  }, [createRenderer])

  return <canvas ref={canvasRef} className="ocean3d" data-ready={ready} aria-hidden="true" />
}
