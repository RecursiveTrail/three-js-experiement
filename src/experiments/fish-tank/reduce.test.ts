import { describe, expect, it } from 'vitest'
import {
  awardStar,
  clampToWater,
  DEFAULT_WATER_BOUNDS,
  FRIENDS,
  HOLD_MS,
  initialTankState,
  PRESS_DEBOUNCE_MS,
  reduceTank,
  STAR_CAP,
  stepCruise,
  yawToFace,
  type RosterEntry,
} from './reduce'

const sampleRoster: RosterEntry[] = [
  { id: 'friend-bub', friend: 'Bub' },
  { id: 'school-1', friend: null },
  { id: 'friend-pip', friend: 'Pip' },
]

describe('reduceTank', () => {
  it('starts with all stars 0 and effect null', () => {
    const state = initialTankState()
    expect(state.effect).toBeNull()
    expect(state.seq).toBe(0)
    expect(state.cursor).toBe(0)
    for (const friend of FRIENDS) {
      expect(state.stars[friend]).toBe(0)
    }
  })

  it('cycles feed, bubbles, visitor, tint and returns to feed on the fifth press', () => {
    let state = initialTankState()
    const effects = []
    for (let i = 0; i < 5; i++) {
      state = reduceTank(state, { type: 'press', nowMs: 1000 + i * 500, repeat: false }, () => 0, sampleRoster)
      effects.push(state.effect)
      expect(state.seq).toBe(i + 1)
    }
    expect(effects).toEqual(['feed', 'bubbles', 'visitor', 'tint', 'feed'])
    expect(state.feedSeq).toBe(2)
    expect(state.bubbleSeq).toBe(1)
  })

  it('ignores key repeat presses', () => {
    const start = initialTankState()
    const next = reduceTank(start, { type: 'press', nowMs: 1000, repeat: true })
    expect(next).toBe(start)
  })

  it('debounces presses within PRESS_DEBOUNCE_MS', () => {
    const s1 = reduceTank(initialTankState(), { type: 'press', nowMs: 1000, repeat: false })
    expect(s1.effect).toBe('feed')
    expect(s1.seq).toBe(1)

    const ignored = reduceTank(s1, { type: 'press', nowMs: 1000 + PRESS_DEBOUNCE_MS - 1, repeat: false })
    expect(ignored).toBe(s1)
    expect(ignored.seq).toBe(1)

    const s2 = reduceTank(ignored, { type: 'press', nowMs: 1000 + PRESS_DEBOUNCE_MS, repeat: false })
    expect(s2.effect).toBe('bubbles')
    expect(s2.seq).toBe(2)
  })

  it('awards stars up to STAR_CAP, preserves identity when capped, and leaves others at 0', () => {
    const s0 = initialTankState()
    const s1 = reduceTank(s0, { type: 'ate', friend: 'Bub' })
    expect(s1.stars.Bub).toBe(1)
    expect(s1.starEarned).toBe('Bub')

    const s2 = reduceTank(s1, { type: 'ate', friend: 'Bub' })
    expect(s2.stars.Bub).toBe(2)

    const s3 = reduceTank(s2, { type: 'ate', friend: 'Bub' })
    expect(s3.stars.Bub).toBe(STAR_CAP)

    const s4 = reduceTank(s3, { type: 'ate', friend: 'Bub' })
    expect(s4).toBe(s3)
    expect(s4.stars).toBe(s3.stars)
    expect(s4.stars.Bub).toBe(3)

    expect(awardStar(s3.stars, 'Bub')).toBe(s3.stars)

    for (const friend of FRIENDS) {
      if (friend !== 'Bub') {
        expect(s4.stars[friend]).toBe(0)
      }
    }
  })

  it('never decreases stars across a sequence of ate events', () => {
    let state = initialTankState()
    const events: Array<{ type: 'ate'; friend: (typeof FRIENDS)[number] }> = [
      { type: 'ate', friend: 'Gold' },
      { type: 'ate', friend: 'Gold' },
      { type: 'ate', friend: 'Zip' },
      { type: 'ate', friend: 'Gold' },
      { type: 'ate', friend: 'Gold' },
      { type: 'ate', friend: 'Dot' },
    ]
    for (const ev of events) {
      const prev = { ...state.stars }
      state = reduceTank(state, ev)
      for (const friend of FRIENDS) {
        expect(state.stars[friend]).toBeGreaterThanOrEqual(prev[friend])
      }
    }
  })

  it('picks visitor from roster via rng; friend sets visitorName and holdUntilMs, non-friend sets visitorName null', () => {
    let state = initialTankState()
    state = reduceTank(state, { type: 'press', nowMs: 1000, repeat: false })
    state = reduceTank(state, { type: 'press', nowMs: 2000, repeat: false })

    const friendVisit = reduceTank(
      state,
      { type: 'press', nowMs: 3000, repeat: false },
      () => 0,
      sampleRoster,
    )
    expect(friendVisit.effect).toBe('visitor')
    expect(friendVisit.visitorId).toBe('friend-bub')
    expect(friendVisit.visitorName).toBe('Bub')
    expect(friendVisit.holdUntilMs).toBe(3000 + HOLD_MS)

    const nonFriendVisit = reduceTank(
      state,
      { type: 'press', nowMs: 3000, repeat: false },
      () => 0.4,
      sampleRoster,
    )
    expect(nonFriendVisit.effect).toBe('visitor')
    expect(nonFriendVisit.visitorId).toBe('school-1')
    expect(nonFriendVisit.visitorName).toBeNull()
    expect(nonFriendVisit.holdUntilMs).toBeNull()

    const emptyVisit = reduceTank(
      state,
      { type: 'press', nowMs: 3000, repeat: false },
      () => 0,
      [],
    )
    expect(emptyVisit.visitorId).toBe('school-0')
    expect(emptyVisit.visitorName).toBeNull()
    expect(emptyVisit.holdUntilMs).toBeNull()
  })

  it('cycles tint order blue, green, gold, blue across four full cycles', () => {
    let state = initialTankState()
    const tints: Array<string | null> = []
    for (let i = 0; i < 16; i++) {
      state = reduceTank(state, { type: 'press', nowMs: 1000 + i * 500, repeat: false })
      if (i % 4 === 3) {
        expect(state.effect).toBe('tint')
        tints.push(state.tint)
      }
    }
    expect(tints).toEqual(['blue', 'green', 'gold', 'blue'])
  })

  it('keeps name/tint before holdUntilMs and clears them at holdUntilMs while keeping stars', () => {
    let state = initialTankState()
    state = reduceTank(state, { type: 'ate', friend: 'Pip' })
    state = reduceTank(state, { type: 'press', nowMs: 1000, repeat: false })
    state = reduceTank(state, { type: 'press', nowMs: 2000, repeat: false })
    state = reduceTank(
      state,
      { type: 'press', nowMs: 3000, repeat: false },
      () => 0,
      sampleRoster,
    )
    expect(state.visitorName).toBe('Bub')
    expect(state.holdUntilMs).toBe(5000)

    const before = reduceTank(state, { type: 'tick', nowMs: 4999 })
    expect(before).toBe(state)
    expect(before.visitorName).toBe('Bub')

    const atHold = reduceTank(before, { type: 'tick', nowMs: 5000 })
    expect(atHold.visitorName).toBeNull()
    expect(atHold.tint).toBeNull()
    expect(atHold.holdUntilMs).toBeNull()
    expect(atHold.visitorId).toBe('friend-bub')
    expect(atHold.stars.Pip).toBe(1)
  })
})

describe('spatial helpers', () => {
  it('clampToWater pulls an outside point inside', () => {
    const clamped = clampToWater({ x: 10, y: -5, z: 3 })
    expect(clamped).toEqual({
      x: DEFAULT_WATER_BOUNDS.maxX,
      y: DEFAULT_WATER_BOUNDS.minY,
      z: DEFAULT_WATER_BOUNDS.maxZ,
    })
  })

  it('stepCruise flips velocity and clamps when crossing maxX', () => {
    const result = stepCruise(
      { x: DEFAULT_WATER_BOUNDS.maxX, y: 0.5, z: 0 },
      { x: 1.0, y: 0, z: 0 },
      0.1,
    )
    expect(result.pos.x).toBeLessThanOrEqual(DEFAULT_WATER_BOUNDS.maxX)
    expect(result.vel.x).toBeLessThan(0)
  })

  it('yawToFace aligns local -z forward with direction', () => {
    expect(yawToFace(0, -1)).toBe(0)
    expect(yawToFace(1, 0)).toBe(-Math.PI / 2)
    expect(Math.abs(yawToFace(0, 1))).toBeCloseTo(Math.PI)
    expect(yawToFace(0, 0)).toBe(0)
  })
})
