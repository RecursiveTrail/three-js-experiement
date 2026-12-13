import { CAMERA_FOV } from './constants'

/** Outer glass box. The camera frames this pane, and the mesh uses the same numbers. */
export const GLASS_WIDTH = 3.04
export const GLASS_HEIGHT = 1.4
export const GLASS_DEPTH = 1.26
export const GLASS_CENTER_Y = 0.72
export const GLASS_CENTER_Z = 0

/** Front face of the glass, the side toward the camera on +z. */
export const GLASS_FRONT_Z = GLASS_CENTER_Z + GLASS_DEPTH / 2

/**
 * Distance from the front glass to the camera so the pane covers the viewport.
 * Slightly inside a perfect fit so a resize does not leave a sky sliver.
 * Three.js vertical FOV: visible height = 2 * d * tan(fov/2).
 */
export function coverDistance(aspect: number, fovDeg: number = CAMERA_FOV): number {
  const tanHalf = Math.tan((fovDeg * Math.PI) / 360)
  const byHeight = GLASS_HEIGHT / (2 * tanHalf)
  const byWidth = GLASS_WIDTH / (2 * tanHalf * Math.max(aspect, 1e-3))
  return Math.min(byHeight, byWidth) * 0.98
}

export function cameraForAspect(aspect: number): {
  position: [number, number, number]
  lookAt: [number, number, number]
} {
  return {
    position: [0, GLASS_CENTER_Y, GLASS_FRONT_Z + coverDistance(aspect)],
    lookAt: [0, GLASS_CENTER_Y, 0],
  }
}
