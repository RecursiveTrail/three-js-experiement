import { describe, expect, it } from 'vitest'
import { shellFromViewport } from './viewport'

describe('fish tank shell on a phone', () => {
  it('uses the short landscape visual viewport instead of the taller layout viewport', () => {
    const box = shellFromViewport(
      { width: 844, height: 340, offsetLeft: 0, offsetTop: 0 },
      { width: 844, height: 390 },
    )
    expect(box).toEqual({ top: 0, left: 0, width: 844, height: 340 })
  })

  it('follows the visual viewport when the browser bar offsets it', () => {
    const box = shellFromViewport(
      { width: 800, height: 320, offsetLeft: 0, offsetTop: 24 },
      { width: 844, height: 390 },
    )
    expect(box.top).toBe(24)
    expect(box.height).toBe(320)
  })

  it('falls back to the layout viewport when there is no visual viewport', () => {
    const box = shellFromViewport(null, { width: 390, height: 844 })
    expect(box).toEqual({ top: 0, left: 0, width: 390, height: 844 })
  })
})
