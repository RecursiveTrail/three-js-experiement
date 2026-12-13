import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { FISH_ROSTER, FISH_SPECIES } from './constants'

const ASSETS_DIR = join(process.cwd(), 'public/assets/fish-tank')

describe('fish-tank assets', () => {
  it('keeps the school on small fish and adds shark and whale as guests', () => {
    const entries = readdirSync(ASSETS_DIR).filter((name) => !name.startsWith('._'))
    expect(entries).toContain('shark.glb')
    expect(entries).toContain('whale.glb')
    expect(entries).toContain('fish1.glb')
    expect(entries).toContain('fish2.glb')
    expect(entries).toContain('fish3.glb')
    expect(entries).toContain('madai.glb')
    expect(entries).not.toContain('fish-kit.js')
    expect(entries.some((name) => name.endsWith('.zip'))).toBe(false)
    for (const name of entries) {
      const lower = name.toLowerCase()
      expect(lower).not.toContain('dolphin')
      expect(lower).not.toContain('manta')
    }
    for (const species of FISH_SPECIES) {
      expect(species.url).not.toMatch(/shark|whale|madai/i)
    }
    expect(FISH_ROSTER.every((entry) => !entry.id.includes('madai'))).toBe(true)
  })

  it('documents CC0, Quaternius, and MiniPoly in ATTRIBUTION.md', () => {
    const attribution = readFileSync(join(ASSETS_DIR, 'ATTRIBUTION.md'), 'utf8')
    expect(attribution).toContain('CC0')
    expect(attribution).toContain('Quaternius')
    expect(attribution).toContain('MiniPoly')
    expect(attribution).toContain('shark.glb')
    expect(attribution).toContain('whale.glb')
    expect(attribution).toContain('madai.glb')
    expect(attribution).toContain('Fish Kit')
    expect(attribution).toContain('なちゃっと')
    expect(attribution).toContain('fish-kit/fish/madai.glb')
    expect(attribution).toContain('CC0 1.0')
  })
})
