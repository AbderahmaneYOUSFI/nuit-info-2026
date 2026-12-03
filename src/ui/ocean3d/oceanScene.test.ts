import { Fog, Mesh, MeshStandardMaterial } from 'three'
import { describe, expect, it } from 'vitest'
import { OCEAN_PALETTES, createOceanScene } from './oceanScene'

function oceanMesh(scene: ReturnType<typeof createOceanScene>['scene']): Mesh {
  const mesh = scene.children.find((child): child is Mesh => child instanceof Mesh)
  if (!mesh) throw new Error('océan introuvable')
  return mesh
}

describe('createOceanScene', () => {
  it('pose une caméra, des lumières, l’océan et la planche', () => {
    const ocean = createOceanScene()
    expect(ocean.scene.children.length).toBeGreaterThanOrEqual(4)
    expect(ocean.scene.children).toContain(ocean.board)
    expect(ocean.scene.fog).toBeInstanceOf(Fog)
  })

  it('fait onduler la surface de l’eau', () => {
    const ocean = createOceanScene()
    const positions = oceanMesh(ocean.scene).geometry.getAttribute('position')
    ocean.update(0.5, { amplitude: 1, hopElapsed: -1 })
    const before = positions.getY(10)
    ocean.update(0.5, { amplitude: 1, hopElapsed: -1 })
    expect(positions.getY(10)).not.toBeCloseTo(before)
  })

  it('fait sauter la planche après une session', () => {
    const calm = createOceanScene()
    const hopping = createOceanScene()
    calm.update(0.1, { amplitude: 1, hopElapsed: -1 })
    hopping.update(0.1, { amplitude: 1, hopElapsed: 0.45 })
    expect(hopping.board.position.y).toBeGreaterThan(calm.board.position.y + 1)
  })

  it('agrandit la houle progressivement pendant les remous', () => {
    const ocean = createOceanScene()
    const positions = oceanMesh(ocean.scene).geometry.getAttribute('position')
    const peak = () => {
      let max = 0
      for (let i = 0; i < positions.count; i++) max = Math.max(max, Math.abs(positions.getY(i)))
      return max
    }
    ocean.update(0.016, { amplitude: 1, hopElapsed: -1 })
    const calm = peak()
    for (let i = 0; i < 60; i++) ocean.update(0.05, { amplitude: 2, hopElapsed: -1 })
    expect(peak()).toBeGreaterThan(calm * 1.5)
  })

  it('passe en couleurs de tunnel et revient', () => {
    const ocean = createOceanScene()
    const material = oceanMesh(ocean.scene).material as MeshStandardMaterial
    ocean.setTheme('dark')
    expect(`#${material.color.getHexString()}`).toBe(OCEAN_PALETTES.dark.water)
    expect(`#${(ocean.scene.fog as Fog).color.getHexString()}`).toBe(OCEAN_PALETTES.dark.fog)
    ocean.setTheme('light')
    expect(`#${material.color.getHexString()}`).toBe(OCEAN_PALETTES.light.water)
  })

  it('adapte la caméra à la taille du canevas et ignore une taille nulle', () => {
    const ocean = createOceanScene()
    ocean.resize(800, 400)
    expect(ocean.camera.aspect).toBe(2)
    ocean.resize(0, 400)
    expect(ocean.camera.aspect).toBe(2)
  })

  it('libère ses ressources sans erreur', () => {
    expect(() => createOceanScene().dispose()).not.toThrow()
  })
})
