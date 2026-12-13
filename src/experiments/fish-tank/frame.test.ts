import { PerspectiveCamera, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { CAMERA_FOV } from './constants'
import {
  cameraForAspect,
  GLASS_CENTER_Y,
  GLASS_FRONT_Z,
  GLASS_HEIGHT,
  GLASS_WIDTH,
} from './frame'

function viewAtGlass(aspect: number) {
  const frame = cameraForAspect(aspect)
  const camera = new PerspectiveCamera(CAMERA_FOV, aspect, 0.1, 100)
  camera.position.set(...frame.position)
  camera.lookAt(...frame.lookAt)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld(true)

  const direction = new Vector3()
  camera.getWorldDirection(direction)
  const distance = camera.position.z - GLASS_FRONT_Z
  const visibleHeight = 2 * Math.tan((camera.fov * Math.PI) / 360) * distance
  const visibleWidth = visibleHeight * camera.aspect
  return { direction, visibleWidth, visibleHeight, cameraY: camera.position.y }
}

describe('fish tank covers the viewport', () => {
  for (const aspect of [16 / 9, 9 / 16, 1, 2.4, 844 / 390, 844 / 340]) {
    it(`fills a ${aspect.toFixed(2)} window with glass, camera looking down -z`, () => {
      const view = viewAtGlass(aspect)
      expect(view.direction.x).toBeCloseTo(0, 5)
      expect(view.direction.y).toBeCloseTo(0, 5)
      expect(view.direction.z).toBeCloseTo(-1, 5)
      expect(view.cameraY).toBeCloseTo(GLASS_CENTER_Y, 5)
      expect(view.visibleWidth).toBeLessThanOrEqual(GLASS_WIDTH + 1e-6)
      expect(view.visibleHeight).toBeLessThanOrEqual(GLASS_HEIGHT + 1e-6)
      const fill = Math.max(view.visibleWidth / GLASS_WIDTH, view.visibleHeight / GLASS_HEIGHT)
      expect(fill).toBeGreaterThan(0.97)
    })
  }
})
