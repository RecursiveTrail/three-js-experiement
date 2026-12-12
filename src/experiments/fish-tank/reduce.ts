export const EFFECTS = ['feed', 'bubbles', 'visitor', 'tint'] as const
export type Effect = (typeof EFFECTS)[number]

export const FRIENDS = ['Bub', 'Gold', 'Dot', 'Zip', 'Pip'] as const
export type FriendName = (typeof FRIENDS)[number]

export const TINTS = ['blue', 'green', 'gold'] as const
export type WaterTint = (typeof TINTS)[number]

export type Stars = Record<FriendName, number>

export const PRESS_DEBOUNCE_MS = 400
export const HOLD_MS = 2000
export const STAR_CAP = 3

export interface RosterEntry {
  id: string
  friend?: FriendName | null
}

export interface TankState {
  cursor: number
  lastPressMs: number
  effect: Effect | null
  seq: number
  stars: Stars
  starEarned: FriendName | null
  visitorId: string | null
  visitorName: FriendName | null
  tint: WaterTint | null
  holdUntilMs: number | null
  feedSeq: number
  bubbleSeq: number
}

export type TankEvent =
  | { type: 'press'; nowMs: number; repeat: boolean }
  | { type: 'ate'; friend: FriendName }
  | { type: 'tick'; nowMs: number }

export interface WaterBounds {
  minX: number
  maxX: number
  minY: number
  maxY: number
  minZ: number
  maxZ: number
}

export interface Vec3 {
  x: number
  y: number
  z: number
}

export const DEFAULT_WATER_BOUNDS: WaterBounds = {
  minX: -1.35,
  maxX: 1.35,
  minY: 0.18,
  maxY: 1.25,
  minZ: -0.48,
  maxZ: 0.48,
}

export function initialStars(): Stars {
  return {
    Bub: 0,
    Gold: 0,
    Dot: 0,
    Zip: 0,
    Pip: 0,
  }
}

export function initialTankState(): TankState {
  return {
    cursor: 0,
    lastPressMs: Number.NEGATIVE_INFINITY,
    effect: null,
    seq: 0,
    stars: initialStars(),
    starEarned: null,
    visitorId: null,
    visitorName: null,
    tint: null,
    holdUntilMs: null,
    feedSeq: 0,
    bubbleSeq: 0,
  }
}

export function awardStar(stars: Stars, friend: FriendName): Stars {
  const current = stars[friend]
  if (current >= STAR_CAP) return stars
  return {
    ...stars,
    [friend]: current + 1,
  }
}

export function reduceTank(
  state: TankState,
  event: TankEvent,
  rng: () => number = Math.random,
  roster: readonly RosterEntry[] = [],
): TankState {
  if (event.type === 'ate') {
    const nextStars = awardStar(state.stars, event.friend)
    if (nextStars === state.stars) return state
    return {
      ...state,
      stars: nextStars,
      starEarned: event.friend,
    }
  }

  if (event.type === 'tick') {
    if (state.holdUntilMs === null || event.nowMs < state.holdUntilMs) {
      return state
    }
    return {
      ...state,
      visitorName: null,
      tint: null,
      holdUntilMs: null,
    }
  }

  if (event.repeat) return state
  if (event.nowMs - state.lastPressMs < PRESS_DEBOUNCE_MS) return state

  const effect = EFFECTS[state.cursor % EFFECTS.length]!
  const base: TankState = {
    ...state,
    cursor: state.cursor + 1,
    lastPressMs: event.nowMs,
    effect,
    seq: state.seq + 1,
    starEarned: null,
  }

  switch (effect) {
    case 'feed':
      return {
        ...base,
        feedSeq: state.feedSeq + 1,
        visitorName: null,
        tint: null,
        holdUntilMs: null,
      }
    case 'bubbles':
      return {
        ...base,
        bubbleSeq: state.bubbleSeq + 1,
        visitorName: null,
        tint: null,
        holdUntilMs: null,
      }
    case 'visitor': {
      if (roster.length === 0) {
        return {
          ...base,
          visitorId: 'school-0',
          visitorName: null,
          holdUntilMs: null,
          tint: null,
        }
      }
      const idx = Math.min(roster.length - 1, Math.max(0, Math.floor(rng() * roster.length)))
      const pick = roster[idx]!
      const visitorName = pick.friend ?? null
      return {
        ...base,
        visitorId: pick.id,
        visitorName,
        holdUntilMs: visitorName !== null ? event.nowMs + HOLD_MS : null,
        tint: null,
      }
    }
    case 'tint': {
      const tint = TINTS[Math.floor(state.cursor / EFFECTS.length) % TINTS.length]!
      return {
        ...base,
        tint,
        holdUntilMs: event.nowMs + HOLD_MS,
        visitorName: null,
      }
    }
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function clampToWater(
  point: Vec3,
  bounds: WaterBounds = DEFAULT_WATER_BOUNDS,
): Vec3 {
  return {
    x: clamp(point.x, bounds.minX, bounds.maxX),
    y: clamp(point.y, bounds.minY, bounds.maxY),
    z: clamp(point.z, bounds.minZ, bounds.maxZ),
  }
}

function bounceAxis(next: number, vel: number, min: number, max: number): number {
  if (next < min) return Math.abs(vel)
  if (next > max) return -Math.abs(vel)
  return vel
}

export function stepCruise(
  pos: Vec3,
  vel: Vec3,
  dt: number,
  bounds: WaterBounds = DEFAULT_WATER_BOUNDS,
): { pos: Vec3; vel: Vec3 } {
  const nextX = pos.x + vel.x * dt
  const nextY = pos.y + vel.y * dt
  const nextZ = pos.z + vel.z * dt

  return {
    pos: clampToWater({ x: nextX, y: nextY, z: nextZ }, bounds),
    vel: {
      x: bounceAxis(nextX, vel.x, bounds.minX, bounds.maxX),
      y: bounceAxis(nextY, vel.y, bounds.minY, bounds.maxY),
      z: bounceAxis(nextZ, vel.z, bounds.minZ, bounds.maxZ),
    },
  }
}

export function yawToFace(dirX: number, dirZ: number): number {
  if (Math.hypot(dirX, dirZ) < 1e-6) return 0
  const yaw = Math.atan2(-dirX, -dirZ)
  return yaw === 0 ? 0 : yaw
}
