import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { PHOTO_FISH } from './constants'
import { photoMountQuaternion } from './photoMount'
import { boundsForPhoto, FIERCE_BOUNDS, PHOTO_SWIMMER_COUNT, photoSpawn, photoSwimmerBase } from './photoSpawn'
import { DEFAULT_WATER_BOUNDS } from './reduce'

interface GlbPositions {
  positions: Float32Array
  animations: number
  imageMimes: string[]
}

function readMadaiPositions(path: string): GlbPositions {
  const buf = readFileSync(path)
  expect(buf.readUInt32LE(0)).toBe(0x46546c67)
  const jsonLength = buf.readUInt32LE(12)
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLength).toString('utf8')) as {
    animations?: unknown[]
    images?: { mimeType?: string }[]
    meshes: { primitives: { attributes: { POSITION: number } }[] }[]
    accessors: {
      bufferView: number
      componentType: number
      type: string
      count: number
      byteOffset?: number
      min?: number[]
      max?: number[]
    }[]
    bufferViews: { byteOffset?: number; byteLength: number; byteStride?: number }[]
  }
  const binChunk = 20 + jsonLength
  const binLength = buf.readUInt32LE(binChunk)
  const bin = buf.subarray(binChunk + 8, binChunk + 8 + binLength)
  const accessor = gltf.accessors[gltf.meshes[0]!.primitives[0]!.attributes.POSITION]!
  expect(accessor.componentType).toBe(5126)
  expect(accessor.type).toBe('VEC3')
  const view = gltf.bufferViews[accessor.bufferView]!
  const stride = view.byteStride ?? 12
  const start = (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0)
  const positions = new Float32Array(accessor.count * 3)
  for (let i = 0; i < accessor.count; i++) {
    const offset = start + i * stride
    positions[i * 3] = bin.readFloatLE(offset)
    positions[i * 3 + 1] = bin.readFloatLE(offset + 4)
    positions[i * 3 + 2] = bin.readFloatLE(offset + 8)
  }
  return {
    positions,
    animations: gltf.animations?.length ?? 0,
    imageMimes: (gltf.images ?? []).map((image) => image.mimeType ?? ''),
  }
}

describe('photo fish mounts', () => {
  it('gives each swimmer a different start inside its water inset', () => {
    const points = []
    for (let speciesIndex = 0; speciesIndex < PHOTO_FISH.length; speciesIndex++) {
      const species = PHOTO_FISH[speciesIndex]!
      const bounds = boundsForPhoto(species.reach)
      const base = photoSwimmerBase(speciesIndex)
      const starts = []
      for (let copy = 0; copy < species.copies; copy++) {
        const point = photoSpawn(base + copy, bounds)
        starts.push(point)
        points.push(point)
        expect(point.x).toBeGreaterThanOrEqual(bounds.minX)
        expect(point.x).toBeLessThanOrEqual(bounds.maxX)
        expect(point.y).toBeGreaterThanOrEqual(bounds.minY)
        expect(point.y).toBeLessThanOrEqual(bounds.maxY)
        expect(point.z).toBeGreaterThanOrEqual(bounds.minZ)
        expect(point.z).toBeLessThanOrEqual(bounds.maxZ)
      }
      if (species.copies === 2) {
        const a = starts[0]!
        const b = starts[1]!
        expect(a.x !== b.x || a.y !== b.y || a.z !== b.z).toBe(true)
      }
    }
    expect(points).toHaveLength(PHOTO_SWIMMER_COUNT)
    const keys = new Set(points.map((point) => `${point.x.toFixed(4)},${point.y.toFixed(4)},${point.z.toFixed(4)}`))
    expect(keys.size).toBe(PHOTO_SWIMMER_COUNT)
    const half = 0.225
    expect(FIERCE_BOUNDS.minX - half).toBeGreaterThanOrEqual(DEFAULT_WATER_BOUNDS.minX)
    expect(FIERCE_BOUNDS.maxX + half).toBeLessThanOrEqual(DEFAULT_WATER_BOUNDS.maxX)
    expect(FIERCE_BOUNDS.minZ - half).toBeGreaterThanOrEqual(DEFAULT_WATER_BOUNDS.minZ)
    expect(FIERCE_BOUNDS.maxZ + half).toBeLessThanOrEqual(DEFAULT_WATER_BOUNDS.maxZ)
  })

  for (const species of PHOTO_FISH) {
    it(`turns ${species.id}'s measured nose onto parent -z`, () => {
      const path = join(process.cwd(), 'public', species.url)
      const { positions, animations, imageMimes } = readMadaiPositions(path)
      expect(animations).toBe(0)
      expect(imageMimes).toContain('image/webp')

    const count = positions.length / 3
    const indexed = Array.from({ length: count }, (_, index) => ({
      x: positions[index * 3]!,
      y: positions[index * 3 + 1]!,
      z: positions[index * 3 + 2]!,
    }))
    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    let minZ = Infinity
    let maxZ = -Infinity
    for (const vertex of indexed) {
      minX = Math.min(minX, vertex.x)
      maxX = Math.max(maxX, vertex.x)
      minY = Math.min(minY, vertex.y)
      maxY = Math.max(maxY, vertex.y)
      minZ = Math.min(minZ, vertex.z)
      maxZ = Math.max(maxZ, vertex.z)
    }
    const lengthX = maxX - minX
    const lengthY = maxY - minY
    const lengthZ = maxZ - minZ
    expect(lengthX).toBeGreaterThan(lengthY)
    expect(lengthX).toBeGreaterThan(lengthZ)
    const worldLength = lengthX * species.scale
    if (species.reach === 'fierce') {
      expect(worldLength).toBeGreaterThan(0.42)
      expect(worldLength).toBeLessThan(0.48)
    } else {
      expect(worldLength).toBeGreaterThan(0.28)
      expect(worldLength).toBeLessThan(0.38)
    }

    const bins: { x: number; y: number; z: number }[][] = Array.from({ length: 8 }, () => [])
    for (const vertex of indexed) {
      const t = (vertex.x - minX) / (lengthX || 1)
      const slot = Math.min(7, Math.floor(t * 8))
      bins[slot]!.push(vertex)
    }
    const tail = bins[0]!
    const head = bins[7]!
    const spanZ = (points: { z: number }[]) => {
      let lo = Infinity
      let hi = -Infinity
      for (const point of points) {
        lo = Math.min(lo, point.z)
        hi = Math.max(hi, point.z)
      }
      return hi - lo
    }
    expect(tail.length).toBeGreaterThan(0)
    expect(head.length).toBeGreaterThan(tail.length)
    expect(spanZ(tail)).toBeLessThan(spanZ(head))

    const centroid = (points: { x: number; y: number; z: number }[]) => {
      const sum = new Vector3()
      for (const point of points) sum.add(new Vector3(point.x, point.y, point.z))
      return sum.multiplyScalar(1 / points.length)
    }
    expect(species.front).toEqual([1, 0, 0])
    const mount = photoMountQuaternion(species.front)
    const headNose = centroid(head).applyQuaternion(mount)
    const tailEnd = centroid(tail).applyQuaternion(mount)
    expect(headNose.z).toBeLessThan(tailEnd.z)
    const nose = headNose.clone().sub(tailEnd)
    nose.y = 0
    nose.normalize()
    expect(nose.z).toBeLessThan(-0.95)
    expect(Math.abs(nose.x)).toBeLessThan(0.1)

    const source = readFileSync(join(process.cwd(), 'src/experiments/fish-tank/PhotoFish.tsx'), 'utf8')
    expect(source).not.toContain('MeshStandardMaterial')
    expect(source).not.toContain('fish-kit.js')
    expect(source).toContain('photoMountQuaternion')
    expect(source).toContain('yawToFace')
    expect(source).not.toContain('madaiMountQuaternion')
    })
  }
})
