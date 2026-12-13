import { Quaternion, Vector3 } from 'three'

/**
 * madai.glb faces +X. The dense head sits at max X and the thin tail at min X;
 * Z is only the body's thickness. Measured from the POSITION accessor, which
 * disagrees with the kit README's +Z note.
 * Parent yaw uses a −Z front, so this mount turns the measured nose onto −Z.
 */
export function madaiMountQuaternion(): Quaternion {
  return new Quaternion().setFromUnitVectors(new Vector3(1, 0, 0), new Vector3(0, 0, -1))
}
