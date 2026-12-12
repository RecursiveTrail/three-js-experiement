import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect } from 'react'
import { ExperienceCanvas } from '../../shared/r3f/ExperienceCanvas'
import { CAMERA_FOV, CAMERA_POS, LOOK_AT } from './constants'
import { Particles } from './Particles'
import type { FriendName, TankState } from './reduce'
import { School } from './School'
import { TankSet } from './TankSet'

function CameraRig() {
  const { camera } = useThree()
  useLayoutEffect(() => {
    camera.lookAt(...LOOK_AT)
  }, [camera])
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
    <ExperienceCanvas camera={{ position: CAMERA_POS, fov: CAMERA_FOV }}>
      <CameraRig />
      <TickBridge onTick={onTick} />
      <TankSet tint={tank.tint} />
      <School tank={tank} onAte={onAte} />
      <Particles feedSeq={tank.feedSeq} bubbleSeq={tank.bubbleSeq} />
    </ExperienceCanvas>
  )
}
