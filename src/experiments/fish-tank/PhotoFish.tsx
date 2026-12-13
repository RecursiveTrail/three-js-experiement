import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Mesh, type Group } from 'three'
import { assetUrl } from '../../shared/assetUrl'
import { CRUISE_SPEED, PHOTO_FISH, type PhotoSpecies } from './constants'
import { photoMountQuaternion } from './photoMount'
import { boundsForPhoto, photoSpawn, photoSwimmerBase } from './photoSpawn'
import { stepCruise, yawToFace, type Vec3, type WaterBounds } from './reduce'

for (const species of PHOTO_FISH) {
  useGLTF.preload(assetUrl(species.url))
}

interface PhotoSim {
  pos: Vec3
  vel: Vec3
  nextYawAtMs: number
}

function createSim(index: number, bounds: WaterBounds): PhotoSim {
  const pos = photoSpawn(index, bounds)
  const vy = ((index % 5) - 2) * 0.012
  const horiz = Math.sqrt(Math.max(0.01, CRUISE_SPEED * CRUISE_SPEED - vy * vy))
  const angle = (index * 2.399963229) % (Math.PI * 2)
  return {
    pos,
    vel: {
      x: Math.cos(angle) * horiz,
      y: vy,
      z: Math.sin(angle) * horiz,
    },
    nextYawAtMs: 1600 + index * 430,
  }
}

function PhotoCopies({ species, speciesIndex }: { species: PhotoSpecies; speciesIndex: number }) {
  const { scene } = useGLTF(assetUrl(species.url))
  const bounds = boundsForPhoto(species.reach)
  const base = photoSwimmerBase(speciesIndex)
  const clones = useMemo(() => {
    return Array.from({ length: species.copies }, () => {
      const copy = scene.clone(true)
      copy.traverse((obj) => {
        if ('isMesh' in obj && (obj as Mesh).isMesh) {
          ;(obj as Mesh).castShadow = true
        }
      })
      return copy
    })
  }, [scene, species.copies])
  const mountQuat = useMemo(() => photoMountQuaternion(species.front), [species.front])
  const simsRef = useRef<PhotoSim[] | null>(null)
  if (!simsRef.current) {
    simsRef.current = Array.from({ length: species.copies }, (_, copy) =>
      createSim(base + copy, bounds),
    )
  }
  const outerRefs = useRef<(Group | null)[]>([])
  const swayRefs = useRef<(Group | null)[]>([])

  useFrame(({ clock }, delta) => {
    const sims = simsRef.current
    if (!sims) return
    const dt = Math.min(delta, 0.05)
    const now = performance.now()
    const t = clock.elapsedTime
    for (let copy = 0; copy < sims.length; copy++) {
      const sim = sims[copy]!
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
      const stepped = stepCruise(sim.pos, sim.vel, dt, bounds)
      sim.pos = stepped.pos
      sim.vel = stepped.vel
      const outer = outerRefs.current[copy]
      if (outer) {
        outer.position.set(sim.pos.x, sim.pos.y, sim.pos.z)
        outer.rotation.y = yawToFace(sim.vel.x, sim.vel.z)
      }
      const sway = swayRefs.current[copy]
      if (sway) {
        const phase = (base + copy) * 1.3
        sway.rotation.y = Math.sin(t * 4.2 + phase) * 0.14
        sway.rotation.z = Math.sin(t * 2.6 + phase) * 0.06
      }
    }
  })

  return (
    <>
      {clones.map((clone, copy) => {
        const start = simsRef.current![copy]!.pos
        return (
          <group
            key={copy}
            ref={(node) => {
              outerRefs.current[copy] = node
            }}
            position={[start.x, start.y, start.z]}
          >
            <group
              ref={(node) => {
                swayRefs.current[copy] = node
              }}
            >
              <group quaternion={mountQuat} scale={species.scale}>
                <primitive object={clone} />
              </group>
            </group>
          </group>
        )
      })}
    </>
  )
}

export function PhotoFish() {
  return (
    <group>
      {PHOTO_FISH.map((species, index) => (
        <PhotoCopies key={species.id} species={species} speciesIndex={index} />
      ))}
    </group>
  )
}
