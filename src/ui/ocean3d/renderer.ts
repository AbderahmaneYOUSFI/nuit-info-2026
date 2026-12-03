import { WebGLRenderer, type Camera, type Scene } from 'three'

/** Ce dont la scène a besoin d'un moteur de rendu (remplaçable dans les tests). */
export interface OceanRenderer {
  setSize: (width: number, height: number) => void
  render: (scene: Scene, camera: Camera) => void
  dispose: () => void
}

export type RendererFactory = (canvas: HTMLCanvasElement) => OceanRenderer | null

/** Vrai si le navigateur expose WebGL (faux dans jsdom et sur les très vieux appareils). */
export function webglAvailable(): boolean {
  return typeof window !== 'undefined' && 'WebGLRenderingContext' in window
}

/** Moteur WebGL de three.js, ou `null` si la carte graphique refuse (l'en-tête garde alors sa vague SVG). */
export const createWebGLRenderer: RendererFactory = (canvas) => {
  if (!webglAvailable()) return null
  try {
    const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    return {
      setSize: (width, height) => renderer.setSize(width, height, false),
      render: (scene, camera) => renderer.render(scene, camera),
      dispose: () => renderer.dispose(),
    }
  } catch {
    return null
  }
}
