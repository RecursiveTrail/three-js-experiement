/** Outside-the-glass viewpoints. Order is the cycle. */
export const VIEWS = ['front', 'corner', 'high'] as const

export type ViewName = (typeof VIEWS)[number]

/** Settled hold before the camera starts moving. */
export const VIEW_HOLD_MS = 12_000

/** Ease from one viewpoint to the next. */
export const VIEW_EASE_MS = 2_500

export const VIEW_SLOT_MS = VIEW_HOLD_MS + VIEW_EASE_MS

export interface ViewBlend {
  readonly from: ViewName
  readonly to: ViewName
  readonly t: number
}

function viewIndex(steps: number): ViewName {
  const count = VIEWS.length
  const wrapped = ((steps % count) + count) % count
  return VIEWS[wrapped]!
}

/**
 * Settled viewpoint for elapsed time plus Look-button skips.
 * During an ease the name stays on the view being left; the next name
 * starts when the ease finishes.
 */
export function viewAt(elapsedMs: number, skips = 0): ViewName {
  const elapsed = Math.max(0, elapsedMs)
  const skipCount = Math.max(0, Math.floor(skips))
  const steps = Math.floor(elapsed / VIEW_SLOT_MS) + skipCount
  return viewIndex(steps)
}

/** Hold, then linear blend. t is 1 while holding and 0 at the start of an ease. */
export function viewBlend(elapsedMs: number, skips = 0): ViewBlend {
  const elapsed = Math.max(0, elapsedMs)
  const skipCount = Math.max(0, Math.floor(skips))
  const slot = Math.floor(elapsed / VIEW_SLOT_MS)
  const into = elapsed - slot * VIEW_SLOT_MS
  const from = viewIndex(slot + skipCount)
  if (into < VIEW_HOLD_MS) {
    return { from, to: from, t: 1 }
  }
  return {
    from,
    to: viewIndex(slot + skipCount + 1),
    t: (into - VIEW_HOLD_MS) / VIEW_EASE_MS,
  }
}

/**
 * Jump to the next viewpoint and start its hold over.
 * Elapsed returns to 0 so the ease clock does not keep running.
 */
export function advanceView(
  elapsedMs: number,
  skips = 0,
): { elapsedMs: number; skips: number } {
  const { from } = viewBlend(elapsedMs, skips)
  return { elapsedMs: 0, skips: VIEWS.indexOf(from) + 1 }
}
