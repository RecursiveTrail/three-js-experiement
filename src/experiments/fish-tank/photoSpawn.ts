import { PHOTO_FISH, type PhotoReach } from './constants'
import { DEFAULT_WATER_BOUNDS, type Vec3, type WaterBounds } from './reduce'

/** Inset so a small photo body (~0.32) stays inside the water, not only its center. */
export const PHOTO_BOUNDS: WaterBounds = {
  minX: DEFAULT_WATER_BOUNDS.minX + 0.16,
  maxX: DEFAULT_WATER_BOUNDS.maxX - 0.16,
  minY: DEFAULT_WATER_BOUNDS.minY + 0.12,
  maxY: DEFAULT_WATER_BOUNDS.maxY - 0.12,
  minZ: DEFAULT_WATER_BOUNDS.minZ + 0.08,
  maxZ: DEFAULT_WATER_BOUNDS.maxZ - 0.08,
}

/**
 * A fierce body is about 0.45 and centered on the cruise point, so half of
 * that length is 0.225. Inset 0.24 on X and Z keeps the nose inside the water.
 * Y inset covers the tallest fierce body (kasago, about 0.12 off the origin).
 */
export const FIERCE_BOUNDS: WaterBounds = {
  minX: DEFAULT_WATER_BOUNDS.minX + 0.24,
  maxX: DEFAULT_WATER_BOUNDS.maxX - 0.24,
  minY: DEFAULT_WATER_BOUNDS.minY + 0.14,
  maxY: DEFAULT_WATER_BOUNDS.maxY - 0.14,
  minZ: DEFAULT_WATER_BOUNDS.minZ + 0.24,
  maxZ: DEFAULT_WATER_BOUNDS.maxZ - 0.24,
}

export function boundsForPhoto(reach: PhotoReach): WaterBounds {
  return reach === 'fierce' ? FIERCE_BOUNDS : PHOTO_BOUNDS
}

export function photoSwimmerBase(speciesIndex: number): number {
  let base = 0
  for (let index = 0; index < speciesIndex; index++) base += PHOTO_FISH[index]!.copies
  return base
}

export const PHOTO_SWIMMER_COUNT = PHOTO_FISH.reduce((sum, species) => sum + species.copies, 0)

/** Start point for one photo swimmer. A pair does not share a point. */
export function photoSpawn(index: number, bounds: WaterBounds = PHOTO_BOUNDS): Vec3 {
  const { minX, maxX, minY, maxY, minZ, maxZ } = bounds
  const x = minX + 0.12 + ((index * 0.6180339887) % 1) * (maxX - minX - 0.24)
  const y = minY + 0.06 + ((index * 0.3819660113) % 1) * (maxY - minY - 0.12)
  const z = minZ + 0.04 + ((index * 0.7548776662) % 1) * (maxZ - minZ - 0.08)
  return { x, y, z }
}
