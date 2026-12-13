import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Mesh, type Group } from 'three'
import { assetUrl } from '../../shared/assetUrl'
import { CRUISE_SPEED, MADAI_SCALE, MADAI_URL } from './constants'
import { madaiMountQuaternion } from './photoMount'
import {
  DEFAULT_WATER_BOUNDS,
  stepCruise,
  yawToFace,
  type Vec3,
  type WaterBounds,
} from './reduce'

useGLTF.preload(assetUrl(MADAI_URL))

/** Inset so the longer photo body stays inside the water, not only its center. */
const MADAI_BOUNDS: WaterBounds = {
  minX: DEFAULT_WATER_BOUNDS.minX + 0.16,
  maxX: DEFAULT_WATER_BOUNDS.maxX - 0.16,
  minY: DEFAULT_WATER_BOUNDS.minY + 0.12,
  maxY: DEFAULT_WATER_BOUNDS.maxY - 0.12,
  minZ: DEFAULT_WATER_BOUNDS.minZ + 0.08,
  maxZ: DEFAULT_WATER_BOUNDS.maxZ - 0.08,
}

interface PhotoSim {
  pos: Vec3
  vel: Vec3
  nextYawAtMs: number
}

function createSim(): PhotoSim {
  const vy = 0.02
  const horiz = Math.sqrt(CRUISE_SPEED * CRUISE_SPEED - vy * vy)
  const angle = 0.6
  return {
    pos: { x: 0.15, y: 0.72, z: 0.05 },
    vel: {
      x: Math.cos(angle) * horiz,
      y: vy,
      z: Math.sin(angle) * horiz,
    },
    nextYawAtMs: 2200,
  }
}

export function PhotoFish() {
  const { scene } = useGLTF(assetUrl(MADAI_URL))
  const cloned = useMemo(() => {
    const copy = scene.clone(true)
    copy.traverse((obj) => {
      if ('isMesh' in obj && (obj as Mesh).isMesh) {
        ;(obj as Mesh).castShadow = true
      }
    })
    return copy
  }, [scene])
  const mountQuat = useMemo(() => madaiMountQuaternion(), [])
  const outerRef = useRef<Group>(null)
  const swayRef = useRef<Group>(null)
  const simRef = useRef<PhotoSim | null>(null)
  if (!simRef.current) simRef.current = createSim()

  useFrame(({ clock }, delta) => {
    const sim = simRef.current
    const outer = outerRef.current
    if (!sim || !outer) return
    const dt = Math.min(delta, 0.05)
    const now = performance.now()
    if (now >= sim.nextYawAtMs) {
      sim.nextYawAtMs = now + 1800 + Math.random() * 2200
      const turn = (Math.random() - 0.5) * 0.85
      const cos = Math.cos(turn)
      const sin = Math.sin(turn)
      const x = sim.vel.x * cos - sim.vel.z * sin
      const z = sim.vel.x * sin + sim.vel.z * cos
      const speed = Math.hypot(x, sim.vel.y, z) || 1
      const norm = CRUISE_SPEED / speed
      sim.vel = {
        x: x * norm,
        y: Math.max(-0.06, Math.min(0.06, sim.vel.y * norm)),
        z: z * norm,
      }
    }
    const stepped = stepCruise(sim.pos, sim.vel, dt, MADAI_BOUNDS)
    sim.pos = stepped.pos
    sim.vel = stepped.vel
    outer.position.set(sim.pos.x, sim.pos.y, sim.pos.z)
    outer.rotation.y = yawToFace(sim.vel.x, sim.vel.z)
    const sway = swayRef.current
    if (sway) {
      const t = clock.elapsedTime
      sway.rotation.y = Math.sin(t * 4.2) * 0.14
      sway.rotation.z = Math.sin(t * 2.6) * 0.06
    }
  })

  const start = simRef.current.pos
  return (
    <group ref={outerRef} position={[start.x, start.y, start.z]}>
      <group ref={swayRef}>
        <group quaternion={mountQuat} scale={MADAI_SCALE}>
          <primitive object={cloned} />
        </group>
      </group>
    </group>
  )
}
