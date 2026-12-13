import { Quaternion, Vector3 } from 'three'

/**
 * Turn a measured nose onto parent −Z. The kit README says +Z; the GLB
 * positions are what count. Pass the axis the measurement found.
 */
export function photoMountQuaternion(front: readonly [number, number, number]): Quaternion {
  return new Quaternion().setFromUnitVectors(
    new Vector3(front[0], front[1], front[2]),
    new Vector3(0, 0, -1),
  )
}

/**
 * madai.glb faces +X. The dense head sits at max X and the thin tail at min X;
 * Z is only the body's thickness.
 */
export function madaiMountQuaternion(): Quaternion {
  return photoMountQuaternion([1, 0, 0])
}
