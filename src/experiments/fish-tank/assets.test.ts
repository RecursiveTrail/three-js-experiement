import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const ASSETS_DIR = join(process.cwd(), 'public/assets/fish-tank')

describe('fish-tank assets', () => {
  it('excludes shark and whale files', () => {
    const entries = readdirSync(ASSETS_DIR).filter((name) => !name.startsWith('._'))
    for (const name of entries) {
      const lower = name.toLowerCase()
      expect(lower).not.toContain('shark')
      expect(lower).not.toContain('whale')
    }
    expect(entries).not.toContain('Shark.glb')
    expect(entries).not.toContain('Whale.glb')
  })

  it('documents CC0, Quaternius, and MiniPoly in ATTRIBUTION.md', () => {
    const attribution = readFileSync(join(ASSETS_DIR, 'ATTRIBUTION.md'), 'utf8')
    expect(attribution).toContain('CC0')
    expect(attribution).toContain('Quaternius')
    expect(attribution).toContain('MiniPoly')
  })
})
