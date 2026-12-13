import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { FIERCE_COPY_COUNT, FISH_ROSTER, FISH_SPECIES, PHOTO_COPY_COUNT, PHOTO_FISH } from './constants'
import { PHOTO_SWIMMER_COUNT } from './photoSpawn'

const ASSETS_DIR = join(process.cwd(), 'public/assets/fish-tank')

describe('fish-tank assets', () => {
  it('keeps the school on small fish and adds shark and whale as guests', () => {
    const entries = readdirSync(ASSETS_DIR).filter((name) => !name.startsWith('._'))
    expect(entries).toContain('shark.glb')
    expect(entries).toContain('whale.glb')
    expect(entries).toContain('fish1.glb')
    expect(entries).toContain('fish2.glb')
    expect(entries).toContain('fish3.glb')
    expect(entries).not.toContain('fish-kit.js')
    expect(entries.some((name) => name.endsWith('.zip'))).toBe(false)
    for (const name of entries) {
      const lower = name.toLowerCase()
      expect(lower).not.toContain('dolphin')
      expect(lower).not.toContain('manta')
    }
    for (const species of PHOTO_FISH) {
      expect(entries).toContain(`${species.id}.glb`)
      expect(FISH_ROSTER.every((entry) => !entry.id.includes(species.id))).toBe(true)
      expect(FISH_SPECIES.every((cartoon) => !cartoon.url.includes(species.id))).toBe(true)
    }
    const friends = FISH_ROSTER.filter((entry) => entry.friend !== null)
    const unnamed = FISH_ROSTER.filter((entry) => entry.friend === null)
    const small = PHOTO_FISH.filter((species) => species.reach === 'small')
    const fierce = PHOTO_FISH.filter((species) => species.reach === 'fierce')
    expect(friends).toHaveLength(5)
    expect(unnamed).toHaveLength(4)
    expect(FISH_ROSTER).toHaveLength(9)
    expect(PHOTO_COPY_COUNT).toBe(2)
    expect(FIERCE_COPY_COUNT).toBe(1)
    expect(small).toHaveLength(7)
    expect(fierce).toHaveLength(7)
    expect(small.every((species) => species.copies === PHOTO_COPY_COUNT)).toBe(true)
    expect(fierce.every((species) => species.copies === FIERCE_COPY_COUNT)).toBe(true)
    expect(PHOTO_FISH).toHaveLength(14)
    expect(PHOTO_SWIMMER_COUNT).toBe(21)
    expect(PHOTO_SWIMMER_COUNT).toBeGreaterThan(FISH_ROSTER.length)
  })

  it('documents CC0, Quaternius, and MiniPoly in ATTRIBUTION.md', () => {
    const attribution = readFileSync(join(ASSETS_DIR, 'ATTRIBUTION.md'), 'utf8')
    expect(attribution).toContain('CC0')
    expect(attribution).toContain('Quaternius')
    expect(attribution).toContain('MiniPoly')
    expect(attribution).toContain('shark.glb')
    expect(attribution).toContain('whale.glb')
    expect(attribution).toContain('Fish Kit')
    expect(attribution).toContain('なちゃっと')
    expect(attribution).toContain('CC0 1.0')
    for (const species of PHOTO_FISH) {
      expect(attribution).toContain(`${species.id}.glb`)
      expect(attribution).toContain(`fish-kit/fish/${species.id}.glb`)
    }
  })
})
