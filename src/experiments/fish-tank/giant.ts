import { yawToFace } from './reduce'

export const GIANT_INTERVAL_MS = 90_000
export const GIANT_PASS_MS = 18_000
export const GIANT_START_X = -2.2
export const GIANT_END_X = 2.2
export const GIANT_Y = 0.68
export const GIANT_Z = -0.22

export type GiantKind = 'shark' | 'whale'

export interface GiantPose {
  kind: GiantKind
  x: number
  y: number
  z: number
  yaw: number
}

/** Elapsed time only. Key presses are not an argument, so they cannot spawn or speed a guest. */
export function giantAt(elapsedMs: number): GiantKind | null {
  if (!Number.isFinite(elapsedMs) || elapsedMs < GIANT_INTERVAL_MS) return null
  const slot = Math.floor(elapsedMs / GIANT_INTERVAL_MS)
  const into = elapsedMs - slot * GIANT_INTERVAL_MS
  if (into >= GIANT_PASS_MS) return null
  return (slot - 1) % 2 === 0 ? 'shark' : 'whale'
}

export function giantPose(elapsedMs: number): GiantPose | null {
  const kind = giantAt(elapsedMs)
  if (!kind) return null
  const slot = Math.floor(elapsedMs / GIANT_INTERVAL_MS)
  const into = elapsedMs - slot * GIANT_INTERVAL_MS
  const t = into / GIANT_PASS_MS
  const x = GIANT_START_X + (GIANT_END_X - GIANT_START_X) * t
  return {
    kind,
    x,
    y: GIANT_Y,
    z: GIANT_Z,
    yaw: yawToFace(GIANT_END_X - GIANT_START_X, 0),
  }
}
