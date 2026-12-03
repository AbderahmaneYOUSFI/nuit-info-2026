import {
  BoxGeometry,
  Color,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SphereGeometry,
} from 'three'
import { approach, boardHop, waveHeight, waveSlope } from './waveMath'

export type OceanTheme = 'light' | 'dark'

/** Couleurs de la scène, alignées sur les tokens de `src/styles/tokens.css`. */
export const OCEAN_PALETTES: Record<OceanTheme, { water: string; glow: string; fog: string }> = {
  light: { water: '#1bb3d4', glow: '#000000', fog: '#0089a6' },
  // Tunnel : eaux profondes et légèrement bioluminescentes.
  dark: { water: '#0d5d80', glow: '#0a4f66', fog: '#082f47' },
}

/** État piloté par l'interface à chaque image. */
export interface OceanInput {
  /** Hauteur cible de la houle (1 = calme, 2 = remous). */
  amplitude: number
  /** Secondes écoulées depuis le dernier saut de la planche (négatif : pas de saut). */
  hopElapsed: number
}

export interface OceanScene {
  readonly scene: Scene
  readonly camera: PerspectiveCamera
  readonly board: Group
  /** Avance la scène de `dt` secondes. */
  update: (dt: number, input: OceanInput) => void
  setTheme: (theme: OceanTheme) => void
  resize: (width: number, height: number) => void
  dispose: () => void
}

const OCEAN_WIDTH = 44
const OCEAN_DEPTH = 30
const BOARD_Z = 1.2

/** Planche de surf low-poly : un ellipsoïde aplati et une latte centrale. */
function createBoard(): { group: Group; dispose: () => void } {
  const deckGeometry = new SphereGeometry(1, 18, 8)
  const deckMaterial = new MeshStandardMaterial({ color: '#ffc145', roughness: 0.45, flatShading: true })
  const deck = new Mesh(deckGeometry, deckMaterial)
  deck.scale.set(0.46, 0.1, 1.7)

  const stringerGeometry = new BoxGeometry(0.06, 0.03, 3.2)
  const stringerMaterial = new MeshStandardMaterial({ color: '#ff5d73', roughness: 0.6 })
  const stringer = new Mesh(stringerGeometry, stringerMaterial)
  stringer.position.y = 0.08

  const group = new Group()
  group.add(deck, stringer)
  return {
    group,
    dispose: () => {
      deckGeometry.dispose()
      deckMaterial.dispose()
      stringerGeometry.dispose()
      stringerMaterial.dispose()
    },
  }
}

/** Construit la scène (sans moteur de rendu, pour rester testable hors WebGL). */
export function createOceanScene(): OceanScene {
  const scene = new Scene()
  const fog = new Fog(OCEAN_PALETTES.light.fog, 9, 26)
  scene.fog = fog

  const camera = new PerspectiveCamera(48, 2, 0.1, 80)
  camera.position.set(0, 2.6, 9)
  camera.lookAt(0, 0.6, -4)

  scene.add(new HemisphereLight('#e6f7ff', '#06283d', 0.9))
  const sun = new DirectionalLight('#fff3d6', 3)
  // Soleil rasant : chaque facette de la houle prend sa propre teinte.
  sun.position.set(-8, 5, 3)
  scene.add(sun)

  const geometry = new PlaneGeometry(OCEAN_WIDTH, OCEAN_DEPTH, 48, 32)
  geometry.rotateX(-Math.PI / 2)
  const material = new MeshStandardMaterial({
    color: OCEAN_PALETTES.light.water,
    emissive: OCEAN_PALETTES.light.glow,
    roughness: 0.28,
    metalness: 0.05,
    flatShading: true,
  })
  const ocean = new Mesh(geometry, material)
  ocean.position.z = -6
  scene.add(ocean)

  const board = createBoard()
  scene.add(board.group)

  const positions = geometry.getAttribute('position')
  let time = 0
  let amplitude = 1

  const update = (dt: number, input: OceanInput) => {
    time += dt
    amplitude = approach(amplitude, input.amplitude, dt)

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i)
      const z = positions.getZ(i) + ocean.position.z
      positions.setY(i, waveHeight(x, z, time, amplitude))
    }
    positions.needsUpdate = true

    const sway = Math.sin(time * 0.35) * 1.2
    const { dx, dz } = waveSlope(sway, BOARD_Z, time, amplitude)
    board.group.position.set(sway, waveHeight(sway, BOARD_Z, time, amplitude) + 0.08 + boardHop(input.hopElapsed), BOARD_Z)
    board.group.rotation.set(Math.atan(dz), 0.5 + Math.sin(time * 0.2) * 0.25, -Math.atan(dx))
  }

  const setTheme = (theme: OceanTheme) => {
    const palette = OCEAN_PALETTES[theme]
    material.color = new Color(palette.water)
    material.emissive = new Color(palette.glow)
    fog.color = new Color(palette.fog)
  }

  const resize = (width: number, height: number) => {
    if (width <= 0 || height <= 0) return
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }

  const dispose = () => {
    geometry.dispose()
    material.dispose()
    board.dispose()
  }

  return { scene, camera, board: board.group, update, setTheme, resize, dispose }
}
