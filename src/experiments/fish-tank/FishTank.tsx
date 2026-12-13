import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect } from 'react'
import { ExperienceCanvas } from '../../shared/r3f/ExperienceCanvas'
import { CAMERA_FOV } from './constants'
import { cameraForAspect } from './frame'
import { Giants } from './Giants'
import { Particles } from './Particles'
import type { FriendName, TankState } from './reduce'
import { School } from './School'
import { TankSet } from './TankSet'

function CameraRig() {
  const { camera, size } = useThree()
  useLayoutEffect(() => {
    const aspect = size.width / Math.max(size.height, 1)
    const frame = cameraForAspect(aspect)
    camera.position.set(...frame.position)
    camera.lookAt(...frame.lookAt)
    camera.updateProjectionMatrix()
  }, [camera, size.height, size.width])
  return null
}

function TickBridge({ onTick }: { onTick: (nowMs: number) => void }) {
  useFrame(() => {
    onTick(performance.now())
  })
  return null
}

export function FishTank({
  tank,
  onAte,
  onTick,
}: {
  tank: TankState
  onAte: (friend: FriendName) => void
  onTick: (nowMs: number) => void
}) {
  return (
    <ExperienceCanvas
      camera={{ position: cameraForAspect(844 / 390).position, fov: CAMERA_FOV }}
      dpr={[1, 2]}
    >
      <CameraRig />
      <TickBridge onTick={onTick} />
      <TankSet tint={tank.tint} />
      <School tank={tank} onAte={onAte} />
      <Giants />
      <Particles feedSeq={tank.feedSeq} bubbleSeq={tank.bubbleSeq} />
    </ExperienceCanvas>
  )
}
