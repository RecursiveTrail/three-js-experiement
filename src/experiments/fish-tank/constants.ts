import type { FriendName, RosterEntry, Vec3, WaterTint } from './reduce'

export const CAMERA_FOV = 46

export const SKY_BG = '#b7e4ff'

export const TINT_COLORS: Record<WaterTint, string> = {
  blue: '#2f8cff',
  green: '#3ddea0',
  gold: '#ffd15a',
}

export const DEFAULT_TINT_COLOR = TINT_COLORS.blue

export interface FishSpecies {
  readonly url: string
  readonly scale: number
}

export const FISH_SPECIES: readonly FishSpecies[] = [
  { url: 'assets/fish-tank/fish1.glb', scale: 0.000401 },
  { url: 'assets/fish-tank/fish2.glb', scale: 0.000324 },
  { url: 'assets/fish-tank/fish3.glb', scale: 0.000406 },
]

export const CORAL_URL = 'assets/fish-tank/coral.glb'

/** Photo red sea bream. Not a school species and not a friend. */
export const MADAI_URL = 'assets/fish-tank/madai.glb'

/**
 * Raw GLB length along +X is about 0.451. 0.72 brings the world length
 * in line with the small Quaternius fish (~0.32) so it sits in the water.
 */
export const MADAI_SCALE = 0.72
export const SWIM_CLIP_NAME = 'Swim'

export const GIANT_ASSETS = {
  shark: { url: 'assets/fish-tank/shark.glb', scale: 0.000729, color: '#5d6e80' },
  whale: { url: 'assets/fish-tank/whale.glb', scale: 0.001394, color: '#d5e6f0' },
} as const

export interface FishRosterEntry extends RosterEntry {
  readonly id: string
  readonly friend: FriendName | null
  readonly color: string
  readonly speciesIndex: number
}

const FRIEND_SPECS: readonly { id: string; friend: FriendName; color: string }[] = [
  { id: 'friend-bub', friend: 'Bub', color: '#3ec6ff' },
  { id: 'friend-gold', friend: 'Gold', color: '#ffc233' },
  { id: 'friend-dot', friend: 'Dot', color: '#ff5ea8' },
  { id: 'friend-zip', friend: 'Zip', color: '#7dff4a' },
  { id: 'friend-pip', friend: 'Pip', color: '#c084fc' },
]

const SCHOOL_COLORS = ['#ff7a2f', '#ffd84d', '#33e6ff', '#ff6eb4', '#9eff3d'] as const
const SCHOOL_COUNT = 13

export const FISH_ROSTER: readonly FishRosterEntry[] = [
  ...FRIEND_SPECS.map((spec, index) => ({
    id: spec.id,
    friend: spec.friend,
    color: spec.color,
    speciesIndex: index % FISH_SPECIES.length,
  })),
  ...Array.from({ length: SCHOOL_COUNT }, (_, index) => ({
    id: `school-${index}`,
    friend: null,
    color: SCHOOL_COLORS[index % SCHOOL_COLORS.length]!,
    speciesIndex: (FRIEND_SPECS.length + index) % FISH_SPECIES.length,
  })),
]

export const CRUISE_SPEED = 0.22
export const STEER_SPEED = 0.34
export const FLAKE_POINT: Vec3 = { x: 0, y: 0.4, z: 0 }
export const FEED_STEER_MS = 2800
export const FEED_EAT_DIST = 0.2
export const FEED_FISH_COUNT = 7

export const VISITOR_TARGET: Vec3 = { x: 0, y: 0.75, z: 0.4 }
export const VISITOR_STEER_MS = 2200
export const VISITOR_PAUSE_MS = 2000

export const SAND_TOP_Y = 0.14
