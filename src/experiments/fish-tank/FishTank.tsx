import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { ExperienceCanvas } from '../../shared/r3f/ExperienceCanvas'
import { CAMERA_FOV } from './constants'
import { cameraForAspect, cameraForView, GLASS_CENTER_Y } from './frame'
import { Giants } from './Giants'
import { Particles } from './Particles'
import { PhotoFish } from './PhotoFish'
import type { FriendName, TankState } from './reduce'
import { School } from './School'
import { TankSet } from './TankSet'
import { advanceView, viewBlend, type ViewName } from './views'

function smoothstep(t: number): number {
  const x = Math.min(1, Math.max(0, t))
  return x * x * (3 - 2 * x)
}

function CameraRig({ lookSeq }: { lookSeq: number }) {
  const { camera, size } = useThree()
  const elapsedRef = useRef(0)
  const skipsRef = useRef(0)
  const lookRef = useRef(lookSeq)
  const aspect = size.width / Math.max(size.height, 1)
  const poses = useMemo(() => {
    const framed = (view: ViewName) => cameraForView(view, aspect)
    return { front: framed('front'), corner: framed('corner'), high: framed('high') }
  }, [aspect])

  useFrame((_, delta) => {
    if (lookRef.current !== lookSeq) {
      const jumps = Math.max(1, lookSeq - lookRef.current)
      lookRef.current = lookSeq
      for (let jump = 0; jump < jumps; jump++) {
        const next = advanceView(elapsedRef.current, skipsRef.current)
        elapsedRef.current = next.elapsedMs
        skipsRef.current = next.skips
      }
    }
    elapsedRef.current += Math.min(delta, 0.05) * 1000
    const blend = viewBlend(elapsedRef.current, skipsRef.current)
    const from = poses[blend.from]
    const to = poses[blend.to]
    const t = smoothstep(blend.t)
    camera.position.set(
      from.position[0] + (to.position[0] - from.position[0]) * t,
      from.position[1] + (to.position[1] - from.position[1]) * t,
      from.position[2] + (to.position[2] - from.position[2]) * t,
    )
    camera.up.set(0, 1, 0)
    camera.lookAt(0, GLASS_CENTER_Y, 0)
  })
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
  lookSeq,
  onAte,
  onTick,
}: {
  tank: TankState
  lookSeq: number
  onAte: (friend: FriendName) => void
  onTick: (nowMs: number) => void
}) {
  return (
    <ExperienceCanvas
      camera={{ position: cameraForAspect(844 / 390).position, fov: CAMERA_FOV }}
      dpr={[1, 2]}
    >
      <CameraRig lookSeq={lookSeq} />
      <TickBridge onTick={onTick} />
      <TankSet tint={tank.tint} />
      <School tank={tank} onAte={onAte} />
      <PhotoFish />
      <Giants />
      <Particles feedSeq={tank.feedSeq} bubbleSeq={tank.bubbleSeq} />
    </ExperienceCanvas>
  )
}
