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

/** Two small swimmers share one GLB and one measured mount. */
export const PHOTO_COPY_COUNT = 2

/** One fierce swimmer per species. */
export const FIERCE_COPY_COUNT = 1

export type PhotoReach = 'small' | 'fierce'

export interface PhotoSpecies {
  readonly id: string
  readonly url: string
  readonly scale: number
  /**
   * Measured nose in the GLB, from the POSITION accessor.
   * Longest axis is X. The dense, thicker head is at max X and the thin tail at min X.
   */
  readonly front: readonly [number, number, number]
  readonly copies: number
  readonly reach: PhotoReach
}

export const PHOTO_FISH: readonly PhotoSpecies[] = [
  { id: 'madai', url: MADAI_URL, scale: MADAI_SCALE, front: [1, 0, 0], copies: PHOTO_COPY_COUNT, reach: 'small' },
  { id: 'aji', url: 'assets/fish-tank/aji.glb', scale: 1.278, front: [1, 0, 0], copies: PHOTO_COPY_COUNT, reach: 'small' },
  { id: 'katakuchi', url: 'assets/fish-tank/katakuchi.glb', scale: 2.458, front: [1, 0, 0], copies: PHOTO_COPY_COUNT, reach: 'small' },
  { id: 'isaki_young', url: 'assets/fish-tank/isaki_young.glb', scale: 1.278, front: [1, 0, 0], copies: PHOTO_COPY_COUNT, reach: 'small' },
  { id: 'kurodai', url: 'assets/fish-tank/kurodai.glb', scale: 0.799, front: [1, 0, 0], copies: PHOTO_COPY_COUNT, reach: 'small' },
  { id: 'mebaru', url: 'assets/fish-tank/mebaru.glb', scale: 1.453, front: [1, 0, 0], copies: PHOTO_COPY_COUNT, reach: 'small' },
  { id: 'shibudai', url: 'assets/fish-tank/shibudai.glb', scale: 0.799, front: [1, 0, 0], copies: PHOTO_COPY_COUNT, reach: 'small' },
  // Fierce. Scale is 0.45 / measured length. Nose measured at +X, same cue as the small species.
  { id: 'tachiuo', url: 'assets/fish-tank/tachiuo.glb', scale: 0.4529, front: [1, 0, 0], copies: FIERCE_COPY_COUNT, reach: 'fierce' },
  { id: 'sawara', url: 'assets/fish-tank/sawara.glb', scale: 0.5616, front: [1, 0, 0], copies: FIERCE_COPY_COUNT, reach: 'fierce' },
  { id: 'kamasu', url: 'assets/fish-tank/kamasu.glb', scale: 1.2853, front: [1, 0, 0], copies: FIERCE_COPY_COUNT, reach: 'fierce' },
  { id: 'buri', url: 'assets/fish-tank/buri.glb', scale: 0.5609, front: [1, 0, 0], copies: FIERCE_COPY_COUNT, reach: 'fierce' },
  { id: 'hiramasa', url: 'assets/fish-tank/hiramasa.glb', scale: 0.4992, front: [1, 0, 0], copies: FIERCE_COPY_COUNT, reach: 'fierce' },
  { id: 'kihada', url: 'assets/fish-tank/kihada.glb', scale: 0.4493, front: [1, 0, 0], copies: FIERCE_COPY_COUNT, reach: 'fierce' },
  { id: 'kasago', url: 'assets/fish-tank/kasago.glb', scale: 2.0423, front: [1, 0, 0], copies: FIERCE_COPY_COUNT, reach: 'fierce' },
]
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
/** Unnamed cartoon fish besides the five friends. */
const SCHOOL_COUNT = 4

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
