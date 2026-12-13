import { describe, expect, it } from 'vitest'
import {
  advanceView,
  viewAt,
  viewBlend,
  VIEW_EASE_MS,
  VIEW_HOLD_MS,
  VIEW_SLOT_MS,
} from './views'

describe('fish tank viewpoints', () => {
  it('starts on the front view', () => {
    expect(viewAt(0)).toBe('front')
    expect(viewBlend(0)).toEqual({ from: 'front', to: 'front', t: 1 })
  })

  it('is still front just before the 12 second hold ends', () => {
    expect(VIEW_HOLD_MS).toBe(12_000)
    expect(viewAt(VIEW_HOLD_MS - 1)).toBe('front')
    expect(viewBlend(VIEW_HOLD_MS - 1).from).toBe('front')
    expect(viewBlend(VIEW_HOLD_MS - 1).to).toBe('front')
  })

  it('is corner after the move', () => {
    expect(VIEW_EASE_MS).toBe(2_500)
    expect(VIEW_SLOT_MS).toBe(14_500)
    expect(viewAt(VIEW_SLOT_MS)).toBe('corner')
    expect(viewBlend(VIEW_SLOT_MS)).toEqual({ from: 'corner', to: 'corner', t: 1 })
  })

  it('advances one view per skip and restarts the hold', () => {
    expect(viewAt(0, 1)).toBe('corner')
    const jumped = advanceView(0, 0)
    expect(jumped.elapsedMs).toBe(0)
    expect(viewAt(jumped.elapsedMs, jumped.skips)).toBe('corner')
    expect(viewBlend(jumped.elapsedMs, jumped.skips)).toEqual({
      from: 'corner',
      to: 'corner',
      t: 1,
    })

    const fromCorner = advanceView(VIEW_SLOT_MS, 0)
    expect(viewAt(fromCorner.elapsedMs, fromCorner.skips)).toBe('high')
    expect(viewBlend(fromCorner.elapsedMs, fromCorner.skips).to).toBe('high')
  })

  it('cycles front, corner, high, then front', () => {
    expect(viewAt(0)).toBe('front')
    expect(viewAt(VIEW_SLOT_MS)).toBe('corner')
    expect(viewAt(VIEW_SLOT_MS * 2)).toBe('high')
    expect(viewAt(VIEW_SLOT_MS * 3)).toBe('front')
  })

  it('spends the ease between front and corner', () => {
    const mid = viewBlend(VIEW_HOLD_MS + VIEW_EASE_MS / 2, 0)
    expect(mid.from).toBe('front')
    expect(mid.to).toBe('corner')
    expect(mid.t).toBeCloseTo(0.5, 5)
  })
})
