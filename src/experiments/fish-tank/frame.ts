import { CAMERA_FOV } from './constants'
import type { ViewName } from './views'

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

const LOOK_AT: [number, number, number] = [0, GLASS_CENTER_Y, 0]

/** Corner orbit around Y, from the +z front toward +x. */
const CORNER_YAW = (40 * Math.PI) / 180

/** High view looks down this far from horizontal. */
const HIGH_PITCH = (25 * Math.PI) / 180

const GLASS_MIN: [number, number, number] = [
  -GLASS_WIDTH / 2,
  GLASS_CENTER_Y - GLASS_HEIGHT / 2,
  GLASS_CENTER_Z - GLASS_DEPTH / 2,
]
const GLASS_MAX: [number, number, number] = [
  GLASS_WIDTH / 2,
  GLASS_CENTER_Y + GLASS_HEIGHT / 2,
  GLASS_CENTER_Z + GLASS_DEPTH / 2,
]

export function cameraForAspect(aspect: number): {
  position: [number, number, number]
  lookAt: [number, number, number]
} {
  return {
    position: [0, GLASS_CENTER_Y, GLASS_FRONT_Z + coverDistance(aspect)],
    lookAt: [0, GLASS_CENTER_Y, 0],
  }
}

/** Unit vector from the tank center out to the camera. Front stays on +z. */
function outwardDirection(view: Exclude<ViewName, 'front'>): [number, number, number] {
  if (view === 'corner') {
    return [Math.sin(CORNER_YAW), 0, Math.cos(CORNER_YAW)]
  }
  return [0, Math.sin(HIGH_PITCH), Math.cos(HIGH_PITCH)]
}

function exitDistance(dir: [number, number, number]): number {
  let exit = Infinity
  for (let axis = 0; axis < 3; axis++) {
    const component = dir[axis]!
    if (Math.abs(component) < 1e-8) continue
    const tNear = (GLASS_MIN[axis]! - LOOK_AT[axis]!) / component
    const tFar = (GLASS_MAX[axis]! - LOOK_AT[axis]!) / component
    exit = Math.min(exit, Math.max(tNear, tFar))
  }
  return exit
}

function cameraAt(dir: [number, number, number], distance: number): [number, number, number] {
  return [
    LOOK_AT[0] + dir[0] * distance,
    LOOK_AT[1] + dir[1] * distance,
    LOOK_AT[2] + dir[2] * distance,
  ]
}

/**
 * Screen basis for a +y up camera looking at the tank center.
 * Right is look × up. This is the only place those view angles become a frame.
 */
function viewBasis(position: [number, number, number]): {
  forward: [number, number, number]
  right: [number, number, number]
  up: [number, number, number]
} {
  const fx = LOOK_AT[0] - position[0]
  const fy = LOOK_AT[1] - position[1]
  const fz = LOOK_AT[2] - position[2]
  const flen = Math.hypot(fx, fy, fz)
  const forward: [number, number, number] = [fx / flen, fy / flen, fz / flen]
  const rx = -forward[2]
  const ry = 0
  const rz = forward[0]
  const rlen = Math.hypot(rx, ry, rz) || 1
  const right: [number, number, number] = [rx / rlen, ry / rlen, rz / rlen]
  const up: [number, number, number] = [
    right[1] * forward[2] - right[2] * forward[1],
    right[2] * forward[0] - right[0] * forward[2],
    right[0] * forward[1] - right[1] * forward[0],
  ]
  return { forward, right, up }
}

function glassCorners(): [number, number, number][] {
  const corners: [number, number, number][] = []
  for (const x of [GLASS_MIN[0], GLASS_MAX[0]]) {
    for (const y of [GLASS_MIN[1], GLASS_MAX[1]]) {
      for (const z of [GLASS_MIN[2], GLASS_MAX[2]]) {
        corners.push([x, y, z])
      }
    }
  }
  return corners
}

/** Largest |NDC| of the glass corners. Infinity when a corner is behind the camera. */
function maxAbsNdc(position: [number, number, number], aspect: number): number {
  const { forward, right, up } = viewBasis(position)
  const tanHalf = Math.tan((CAMERA_FOV * Math.PI) / 360)
  const safeAspect = Math.max(aspect, 1e-3)
  let maxAbs = 0
  for (const corner of glassCorners()) {
    const dx = corner[0] - position[0]
    const dy = corner[1] - position[1]
    const dz = corner[2] - position[2]
    const depth = dx * forward[0] + dy * forward[1] + dz * forward[2]
    if (depth < 0.05) return Infinity
    const xCam = dx * right[0] + dy * right[1] + dz * right[2]
    const yCam = dx * up[0] + dy * up[1] + dz * up[2]
    maxAbs = Math.max(maxAbs, Math.abs(xCam / (depth * tanHalf * safeAspect)), Math.abs(yCam / (depth * tanHalf)))
  }
  return maxAbs
}

/**
 * Closest pose that still shows the whole glass, then the same 2% step inward
 * the front pane uses. A pure cover of this wide tank from 40° shoves the
 * camera into the near corner and crops the sand away.
 */
function frameDistanceAlong(dir: [number, number, number], aspect: number): number {
  const exit = exitDistance(dir)
  let lo = exit + 0.05
  let hi = Math.max(lo + 1, 8)
  for (let expand = 0; expand < 8 && maxAbsNdc(cameraAt(dir, hi), aspect) > 1; expand++) {
    hi *= 1.45
  }
  for (let step = 0; step < 28; step++) {
    const mid = (lo + hi) * 0.5
    if (maxAbsNdc(cameraAt(dir, mid), aspect) <= 1) hi = mid
    else lo = mid
  }
  return Math.max(hi * 0.98, exit + 0.08)
}

/**
 * Front is today's cover-fit. Corner and high sit on their rays at the
 * distance that keeps every glass corner in frame, then step slightly closer.
 */
export function cameraForView(
  view: ViewName,
  aspect: number,
): { position: [number, number, number]; lookAt: [number, number, number] } {
  if (view === 'front') return cameraForAspect(aspect)
  const dir = outwardDirection(view)
  const distance = frameDistanceAlong(dir, aspect)
  return {
    position: cameraAt(dir, distance),
    lookAt: [LOOK_AT[0], LOOK_AT[1], LOOK_AT[2]],
  }
}
