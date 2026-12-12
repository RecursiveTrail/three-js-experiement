import { useAnimations, useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  LoopRepeat,
  Mesh,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
  type Group,
} from 'three'
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js'
import { assetUrl } from '../../shared/assetUrl'
import {
  CRUISE_SPEED,
  FEED_EAT_DIST,
  FEED_FISH_COUNT,
  FEED_STEER_MS,
  FISH_ROSTER,
  FISH_SPECIES,
  FLAKE_POINT,
  STEER_SPEED,
  SWIM_CLIP_NAME,
  VISITOR_PAUSE_MS,
  VISITOR_STEER_MS,
  VISITOR_TARGET,
  type FishRosterEntry,
} from './constants'
import {
  DEFAULT_WATER_BOUNDS,
  stepCruise,
  yawToFace,
  type FriendName,
  type TankState,
  type Vec3,
} from './reduce'

for (const species of FISH_SPECIES) {
  useGLTF.preload(assetUrl(species.url))
}

interface FishSim {
  pos: Vec3
  vel: Vec3
  nextYawAtMs: number
  paused: boolean
}

function createInitialSim(index: number): FishSim {
  const { minX, maxX, minY, maxY, minZ, maxZ } = DEFAULT_WATER_BOUNDS
  const t = (index + 0.5) / FISH_ROSTER.length
  const x = minX + 0.25 + ((index * 0.6180339887) % 1) * (maxX - minX - 0.5)
  const y = minY + 0.14 + t * (maxY - minY - 0.28)
  const z = minZ + 0.12 + (((index * 0.381966) % 1) * (maxZ - minZ - 0.24))

  const angle = (index * 2.39996) % (Math.PI * 2)
  const vy = ((index % 3) - 1) * 0.035
  const horizSpeed = Math.sqrt(Math.max(0.01, CRUISE_SPEED * CRUISE_SPEED - vy * vy))

  return {
    pos: { x, y, z },
    vel: {
      x: Math.cos(angle) * horizSpeed,
      y: vy,
      z: Math.sin(angle) * horizSpeed,
    },
    nextYawAtMs: 1500 + (index % 5) * 650,
    paused: false,
  }
}

function rotateHorizontal(vel: Vec3, deltaRad: number): Vec3 {
  const cos = Math.cos(deltaRad)
  const sin = Math.sin(deltaRad)
  return {
    x: vel.x * cos - vel.z * sin,
    y: vel.y,
    z: vel.x * sin + vel.z * cos,
  }
}

function directionToward(from: Vec3, to: Vec3, speed: number): { vel: Vec3; dist: number } {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const dz = to.z - from.z
  const dist = Math.hypot(dx, dy, dz)
  if (dist < 1e-5) {
    return { vel: { x: 0, y: 0, z: 0 }, dist }
  }
  const scale = speed / dist
  return {
    vel: { x: dx * scale, y: dy * scale, z: dz * scale },
    dist,
  }
}

function FishActor({
  entry,
  index,
  initialPos,
  registerGroup,
}: {
  entry: FishRosterEntry
  index: number
  initialPos: Vec3
  registerGroup: (index: number, group: Group | null) => void
}) {
  const species = FISH_SPECIES[entry.speciesIndex]!
  const { scene, animations } = useGLTF(assetUrl(species.url))

  const clonedScene = useMemo(() => {
    const cloned = cloneSkeleton(scene)
    const mat = new MeshStandardMaterial({
      color: entry.color,
      roughness: 0.48,
      metalness: 0,
    })
    cloned.traverse((obj) => {
      if ('isMesh' in obj && obj.isMesh) {
        const mesh = obj as Mesh
        mesh.material = mat
        mesh.castShadow = true
      }
    })
    return { cloned, mat }
  }, [scene, entry.color])

  useEffect(() => {
    return () => {
      clonedScene.mat.dispose()
    }
  }, [clonedScene])

  const facingQuat = useMemo(
    () => new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), new Vector3(0, 0, -1)),
    [],
  )

  const animGroupRef = useRef<Group>(null)
  const { actions, names } = useAnimations(animations, animGroupRef)

  useEffect(() => {
    const clipName = actions[SWIM_CLIP_NAME] ? SWIM_CLIP_NAME : names[0]
    if (!clipName) return
    const action = actions[clipName]
    if (!action) return

    action.setLoop(LoopRepeat, Infinity)
    action.reset()
    const duration = action.getClip().duration
    if (duration > 0) {
      action.time = (index * 0.37) % duration
    }
    action.play()

    return () => {
      action.stop()
    }
  }, [actions, names, index])

  return (
    <group
      ref={(group) => registerGroup(index, group)}
      position={[initialPos.x, initialPos.y, initialPos.z]}
    >
      <group ref={animGroupRef} quaternion={facingQuat} scale={species.scale}>
        <primitive object={clonedScene.cloned} />
      </group>
    </group>
  )
}

export function School({
  tank,
  onAte,
}: {
  tank: TankState
  onAte: (friend: FriendName) => void
}) {
  const simsRef = useRef<FishSim[] | null>(null)
  if (!simsRef.current) {
    simsRef.current = FISH_ROSTER.map((_, index) => createInitialSim(index))
  }

  const groupRefs = useRef<(Group | null)[]>([])
  const registerGroup = (index: number, group: Group | null) => {
    groupRefs.current[index] = group
  }

  const lastFeedSeqRef = useRef(tank.feedSeq)
  const feedTargetsRef = useRef<Set<number>>(new Set())
  const feedUntilMsRef = useRef(0)
  const ateFriendsRef = useRef<Set<FriendName>>(new Set())

  const lastSeqRef = useRef(tank.seq)
  const visitorStateRef = useRef<{
    id: string
    steerUntilMs: number
    pauseUntilMs: number
  } | null>(null)

  useEffect(() => {
    if (tank.feedSeq === lastFeedSeqRef.current) return
    lastFeedSeqRef.current = tank.feedSeq
    const sims = simsRef.current
    if (!sims) return

    const ranked = sims
      .map((sim, idx) => ({
        idx,
        dist: Math.hypot(
          sim.pos.x - FLAKE_POINT.x,
          sim.pos.y - FLAKE_POINT.y,
          sim.pos.z - FLAKE_POINT.z,
        ),
      }))
      .sort((a, b) => a.dist - b.dist)
      .slice(0, FEED_FISH_COUNT)

    feedTargetsRef.current = new Set(ranked.map((r) => r.idx))
    feedUntilMsRef.current = performance.now() + FEED_STEER_MS
    ateFriendsRef.current = new Set()
  }, [tank.feedSeq])

  useEffect(() => {
    if (tank.seq === lastSeqRef.current) return
    lastSeqRef.current = tank.seq
    if (tank.effect !== 'visitor' || !tank.visitorId) return

    const now = performance.now()
    visitorStateRef.current = {
      id: tank.visitorId,
      steerUntilMs: now + VISITOR_STEER_MS,
      pauseUntilMs: now + VISITOR_STEER_MS + VISITOR_PAUSE_MS,
    }
  }, [tank.seq, tank.effect, tank.visitorId])

  useFrame((_, delta) => {
    const sims = simsRef.current
    if (!sims) return
    const dt = Math.min(delta, 0.05)
    const now = performance.now()

    const feedActive = now < feedUntilMsRef.current
    const visitor = visitorStateRef.current

    for (let i = 0; i < FISH_ROSTER.length; i++) {
      const entry = FISH_ROSTER[i]!
      const sim = sims[i]!
      const group = groupRefs.current[i]

      if (visitor && entry.id === visitor.id && now < visitor.pauseUntilMs) {
        if (now < visitor.steerUntilMs) {
          const { vel: steerVel, dist } = directionToward(sim.pos, VISITOR_TARGET, STEER_SPEED)
          if (dist > 0.04) {
            sim.paused = false
            const stepped = stepCruise(sim.pos, steerVel, dt, DEFAULT_WATER_BOUNDS)
            sim.pos = stepped.pos
            sim.vel = stepped.vel
          } else {
            sim.paused = true
            sim.vel = { x: 0, y: 0, z: 0 }
          }
        } else {
          sim.paused = true
          sim.vel = { x: 0, y: 0, z: 0 }
        }
      } else {
        if (sim.paused) {
          sim.paused = false
          const angle = Math.random() * Math.PI * 2
          sim.vel = {
            x: Math.cos(angle) * CRUISE_SPEED,
            y: (Math.random() - 0.5) * 0.05,
            z: Math.sin(angle) * CRUISE_SPEED,
          }
        }

        if (feedActive && feedTargetsRef.current.has(i)) {
          const { vel: feedVel, dist } = directionToward(sim.pos, FLAKE_POINT, STEER_SPEED)
          const stepped = stepCruise(sim.pos, feedVel, dt, DEFAULT_WATER_BOUNDS)
          sim.pos = stepped.pos
          sim.vel = stepped.vel

          if (
            entry.friend !== null &&
            dist <= FEED_EAT_DIST &&
            !ateFriendsRef.current.has(entry.friend)
          ) {
            ateFriendsRef.current.add(entry.friend)
            onAte(entry.friend)
          }
        } else {
          if (now >= sim.nextYawAtMs) {
            sim.nextYawAtMs = now + 1800 + Math.random() * 2200
            const rotated = rotateHorizontal(sim.vel, (Math.random() - 0.5) * 0.85)
            const speed = Math.hypot(rotated.x, rotated.y, rotated.z)
            if (speed < 0.1) {
              const angle = Math.random() * Math.PI * 2
              sim.vel = {
                x: Math.cos(angle) * CRUISE_SPEED,
                y: (Math.random() - 0.5) * 0.04,
                z: Math.sin(angle) * CRUISE_SPEED,
              }
            } else {
              const norm = CRUISE_SPEED / speed
              sim.vel = {
                x: rotated.x * norm,
                y: Math.max(-0.06, Math.min(0.06, (rotated.y + (Math.random() - 0.5) * 0.03) * norm)),
                z: rotated.z * norm,
              }
            }
          }

          const stepped = stepCruise(sim.pos, sim.vel, dt, DEFAULT_WATER_BOUNDS)
          sim.pos = stepped.pos
          sim.vel = stepped.vel
        }
      }

      if (group) {
        group.position.set(sim.pos.x, sim.pos.y, sim.pos.z)
        group.rotation.y = sim.paused ? yawToFace(0, 1) : yawToFace(sim.vel.x, sim.vel.z)
      }
    }
  })

  return (
    <group>
      {FISH_ROSTER.map((entry, index) => (
        <FishActor
          key={entry.id}
          entry={entry}
          index={index}
          initialPos={simsRef.current![index]!.pos}
          registerGroup={registerGroup}
        />
      ))}
    </group>
  )
}
