import { describe, expect, it } from 'vitest'
import { waterSurfaceOffset } from './waterSurface'

describe('waterSurfaceOffset', () => {
  it('moves over time and stays a small ripple', () => {
    const a = waterSurfaceOffset(0.2, -0.1, 0)
    const b = waterSurfaceOffset(0.2, -0.1, 1.3)
    expect(Math.abs(a)).toBeLessThan(0.06)
    expect(Math.abs(b)).toBeLessThan(0.06)
    expect(Math.abs(b - a)).toBeGreaterThan(0.002)
  })
})
