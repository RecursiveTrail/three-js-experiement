import { Box3, PerspectiveCamera, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { CAMERA_FOV } from './constants'
import {
  cameraForAspect,
  cameraForView,
  GLASS_CENTER_Y,
  GLASS_CENTER_Z,
  GLASS_DEPTH,
  GLASS_FRONT_Z,
  GLASS_HEIGHT,
  GLASS_WIDTH,
} from './frame'
import type { ViewName } from './views'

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

const GLASS_BOX = new Box3(
  new Vector3(
    -GLASS_WIDTH / 2,
    GLASS_CENTER_Y - GLASS_HEIGHT / 2,
    GLASS_CENTER_Z - GLASS_DEPTH / 2,
  ),
  new Vector3(
    GLASS_WIDTH / 2,
    GLASS_CENTER_Y + GLASS_HEIGHT / 2,
    GLASS_CENTER_Z + GLASS_DEPTH / 2,
  ),
)

function placeCamera(view: ViewName, aspect: number) {
  const frame = cameraForView(view, aspect)
  const camera = new PerspectiveCamera(CAMERA_FOV, aspect, 0.1, 100)
  camera.up.set(0, 1, 0)
  camera.position.set(...frame.position)
  camera.lookAt(...frame.lookAt)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld(true)
  return { frame, camera }
}

function outsideGlass(position: [number, number, number]) {
  return !GLASS_BOX.containsPoint(new Vector3(...position))
}

function glassNdc(camera: PerspectiveCamera) {
  let maxAbs = 0
  let spanX = 0
  let spanY = 0
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  const xs = [-GLASS_WIDTH / 2, GLASS_WIDTH / 2]
  const ys = [GLASS_CENTER_Y - GLASS_HEIGHT / 2, GLASS_CENTER_Y + GLASS_HEIGHT / 2]
  const zs = [GLASS_CENTER_Z - GLASS_DEPTH / 2, GLASS_CENTER_Z + GLASS_DEPTH / 2]
  for (const x of xs) {
    for (const y of ys) {
      for (const z of zs) {
        const projected = new Vector3(x, y, z).project(camera)
        minX = Math.min(minX, projected.x)
        maxX = Math.max(maxX, projected.x)
        minY = Math.min(minY, projected.y)
        maxY = Math.max(maxY, projected.y)
        maxAbs = Math.max(maxAbs, Math.abs(projected.x), Math.abs(projected.y))
      }
    }
  }
  spanX = maxX - minX
  spanY = maxY - minY
  return { maxAbs, spanX, spanY }
}

describe('corner and high views cover the glass', () => {
  for (const aspect of [16 / 9, 844 / 390, 844 / 340, 9 / 16]) {
    it(`keeps front identical and covers ${aspect.toFixed(2)} from the corner and from above`, () => {
      const front = cameraForView('front', aspect)
      expect(front).toEqual(cameraForAspect(aspect))

      const corner = placeCamera('corner', aspect)
      expect(corner.camera.position.y).toBeCloseTo(GLASS_CENTER_Y, 5)
      const orbit = Math.atan2(corner.camera.position.x, corner.camera.position.z)
      expect(orbit).toBeCloseTo((40 * Math.PI) / 180, 4)
      expect(outsideGlass(corner.frame.position)).toBe(true)
      expect(corner.camera.up.y).toBeCloseTo(1, 5)
      const cornerDir = new Vector3()
      corner.camera.getWorldDirection(cornerDir)
      expect(cornerDir.y).toBeCloseTo(0, 4)
      const cornerNdc = glassNdc(corner.camera)
      expect(cornerNdc.maxAbs).toBeGreaterThan(0.97)
      expect(cornerNdc.maxAbs).toBeLessThan(1.15)
      expect(Math.max(cornerNdc.spanX, cornerNdc.spanY)).toBeGreaterThan(1.8)

      const high = placeCamera('high', aspect)
      expect(high.camera.position.x).toBeCloseTo(0, 5)
      expect(high.camera.position.y).toBeGreaterThan(GLASS_CENTER_Y)
      expect(outsideGlass(high.frame.position)).toBe(true)
      expect(high.camera.up.x).toBeCloseTo(0, 5)
      expect(high.camera.up.y).toBeCloseTo(1, 5)
      expect(high.camera.up.z).toBeCloseTo(0, 5)
      const highDir = new Vector3()
      high.camera.getWorldDirection(highDir)
      const pitch = Math.atan2(highDir.y, Math.hypot(highDir.x, highDir.z))
      expect(pitch).toBeCloseTo((-25 * Math.PI) / 180, 4)
      const screenUp = new Vector3().setFromMatrixColumn(high.camera.matrixWorld, 1)
      expect(screenUp.y).toBeGreaterThan(0.85)
      const highNdc = glassNdc(high.camera)
      expect(highNdc.maxAbs).toBeGreaterThan(0.97)
      expect(highNdc.maxAbs).toBeLessThan(1.15)
      expect(Math.max(highNdc.spanX, highNdc.spanY)).toBeGreaterThan(1.8)

      const views: ViewName[] = ['front', 'corner', 'high']
      for (let i = 0; i < views.length; i++) {
        const a = cameraForView(views[i]!, aspect).position
        const b = cameraForView(views[(i + 1) % views.length]!, aspect).position
        for (const t of [0, 0.25, 0.5, 0.75, 1]) {
          const point: [number, number, number] = [
            a[0] + (b[0] - a[0]) * t,
            a[1] + (b[1] - a[1]) * t,
            a[2] + (b[2] - a[2]) * t,
          ]
          expect(outsideGlass(point)).toBe(true)
        }
      }
    })
  }
})
