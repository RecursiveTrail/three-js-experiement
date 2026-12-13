import { describe, expect, it } from 'vitest'
import { Quaternion, Vector3 } from 'three'
import {
  GIANT_END_X,
  GIANT_INTERVAL_MS,
  GIANT_PASS_MS,
  GIANT_START_X,
  giantAt,
  giantPose,
} from './giant'

describe('giantAt', () => {
  it('is none before 90 seconds, shark at 90, whale at 180', () => {
    expect(giantAt(0)).toBeNull()
    expect(giantAt(GIANT_INTERVAL_MS - 1)).toBeNull()
    expect(giantAt(GIANT_INTERVAL_MS)).toBe('shark')
    expect(giantAt(GIANT_INTERVAL_MS * 2)).toBe('whale')
    expect(giantAt(GIANT_INTERVAL_MS * 3)).toBe('shark')
  })

  it('shows one guest at a time and lets that guest leave before the next', () => {
    expect(giantAt(GIANT_INTERVAL_MS + GIANT_PASS_MS - 1)).toBe('shark')
    expect(giantAt(GIANT_INTERVAL_MS + GIANT_PASS_MS)).toBeNull()
    expect(giantAt(GIANT_INTERVAL_MS * 2 - 1)).toBeNull()
    expect(giantAt(GIANT_INTERVAL_MS * 2)).toBe('whale')
    expect(giantAt(GIANT_INTERVAL_MS * 2 + GIANT_PASS_MS)).toBeNull()
  })

  it('does not take a press count', () => {
    expect(giantAt.length).toBe(1)
    expect(giantAt(GIANT_INTERVAL_MS)).toBe('shark')
    expect(giantAt(GIANT_INTERVAL_MS * 2)).toBe('whale')
  })
})

describe('giantPose', () => {
  it('crosses the back of the tank facing +x and is absent before the first pass', () => {
    expect(giantPose(0)).toBeNull()
    const start = giantPose(GIANT_INTERVAL_MS)
    const mid = giantPose(GIANT_INTERVAL_MS + GIANT_PASS_MS / 2)
    const end = giantPose(GIANT_INTERVAL_MS + GIANT_PASS_MS - 1)
    expect(start).toMatchObject({ kind: 'shark', x: GIANT_START_X, z: -0.22 })
    expect(mid?.x).toBeCloseTo(0, 5)
    expect(end && end.x).toBeGreaterThan(2)
    expect(start?.yaw).toBeCloseTo(-Math.PI / 2)

    const travel = new Vector3(GIANT_END_X - GIANT_START_X, 0, 0).normalize()
    const parentForward = new Vector3(0, 0, -1).applyAxisAngle(
      new Vector3(0, 1, 0),
      start!.yaw,
    )
    expect(parentForward.dot(travel)).toBeGreaterThan(0.99)
  })

  it('mounts the measured nose onto parent -z before yaw', () => {
    // Face_end minus Face on shark, and Head_end minus Head on whale, bind pose after GLB conversion.
    const noses = [
      new Vector3(0, 2.1, 170.5),
      new Vector3(0, 12.9, 106.3),
    ]
    const mount = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), new Vector3(0, 0, -1))
    for (const nose of noses) {
      const mounted = nose.clone().applyQuaternion(mount)
      const flat = mounted.clone().setY(0).normalize()
      expect(flat.dot(new Vector3(0, 0, -1))).toBeGreaterThan(0.9)
    }
  })
})
