import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Object3D, type InstancedMesh } from 'three'
import { DEFAULT_WATER_BOUNDS } from './reduce'

const AMBIENT_BUBBLE_COUNT = 40
const BURST_BUBBLE_COUNT = 24
const FLAKE_COUNT = 16

const BURST_DURATION_MS = 2500
const FLAKE_DURATION_MS = 3000

interface BubbleParticle {
  x: number
  y: number
  z: number
  speed: number
  radius: number
  phase: number
}

interface FlakeParticle {
  x: number
  y: number
  z: number
  fallSpeed: number
  radius: number
  phase: number
}

function createAmbientBubbles(): BubbleParticle[] {
  const { minX, maxX, minY, maxY, minZ, maxZ } = DEFAULT_WATER_BOUNDS
  return Array.from({ length: AMBIENT_BUBBLE_COUNT }, (_, i) => ({
    x: minX + 0.1 + ((i * 0.371) % 1) * (maxX - minX - 0.2),
    y: minY + ((i * 0.618) % 1) * (maxY - minY),
    z: minZ + 0.08 + ((i * 0.293) % 1) * (maxZ - minZ - 0.16),
    speed: 0.14 + (i % 5) * 0.035,
    radius: 0.032 + (i % 4) * 0.008,
    phase: i * 0.7,
  }))
}

function createBurstBubbles(): BubbleParticle[] {
  return Array.from({ length: BURST_BUBBLE_COUNT }, (_, i) => ({
    x: ((i * 0.618) % 1 - 0.5) * 0.65,
    y: DEFAULT_WATER_BOUNDS.minY + (i % 4) * 0.05,
    z: ((i * 0.417) % 1 - 0.5) * 0.35,
    speed: 0.42 + (i % 5) * 0.07,
    radius: 0.036 + (i % 4) * 0.008,
    phase: i * 0.9,
  }))
}

function createFlakes(): FlakeParticle[] {
  return Array.from({ length: FLAKE_COUNT }, (_, i) => ({
    x: ((i * 0.531) % 1 - 0.5) * 0.28,
    y: 1.2 + (i % 3) * 0.03,
    z: ((i * 0.713) % 1 - 0.5) * 0.22,
    fallSpeed: 0.24 + (i % 4) * 0.045,
    radius: 0.045 + (i % 3) * 0.012,
    phase: i * 0.8,
  }))
}

export function Particles({
  feedSeq,
  bubbleSeq,
}: {
  feedSeq: number
  bubbleSeq: number
}) {
  const dummy = useMemo(() => new Object3D(), [])

  const ambientRef = useRef<InstancedMesh>(null)
  const burstRef = useRef<InstancedMesh>(null)
  const flakesRef = useRef<InstancedMesh>(null)

  const ambientData = useMemo(() => createAmbientBubbles(), [])
  const burstData = useMemo(() => createBurstBubbles(), [])
  const flakeData = useMemo(() => createFlakes(), [])

  const lastBubbleSeqRef = useRef(bubbleSeq)
  const burstUntilMsRef = useRef(0)

  const lastFeedSeqRef = useRef(feedSeq)
  const feedUntilMsRef = useRef(0)

  useEffect(() => {
    if (bubbleSeq === lastBubbleSeqRef.current) return
    lastBubbleSeqRef.current = bubbleSeq
    for (let i = 0; i < burstData.length; i++) {
      const b = burstData[i]!
      b.x = (Math.random() - 0.5) * 0.7
      b.y = DEFAULT_WATER_BOUNDS.minY + Math.random() * 0.14
      b.z = (Math.random() - 0.5) * 0.35
    }
    burstUntilMsRef.current = performance.now() + BURST_DURATION_MS
  }, [bubbleSeq, burstData])

  useEffect(() => {
    if (feedSeq === lastFeedSeqRef.current) return
    lastFeedSeqRef.current = feedSeq
    for (let i = 0; i < flakeData.length; i++) {
      const f = flakeData[i]!
      f.x = (Math.random() - 0.5) * 0.3
      f.y = 1.2 + Math.random() * 0.06
      f.z = (Math.random() - 0.5) * 0.24
    }
    feedUntilMsRef.current = performance.now() + FLAKE_DURATION_MS
  }, [feedSeq, flakeData])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const elapsed = state.clock.elapsedTime
    const now = performance.now()

    const ambientMesh = ambientRef.current
    if (ambientMesh) {
      for (let i = 0; i < ambientData.length; i++) {
        const b = ambientData[i]!
        b.y += b.speed * dt
        if (b.y > DEFAULT_WATER_BOUNDS.maxY) {
          b.y = DEFAULT_WATER_BOUNDS.minY
        }
        dummy.position.set(
          b.x + Math.sin(elapsed * 2 + b.phase) * 0.015,
          b.y,
          b.z + Math.cos(elapsed * 1.7 + b.phase) * 0.015,
        )
        dummy.scale.setScalar(b.radius)
        dummy.updateMatrix()
        ambientMesh.setMatrixAt(i, dummy.matrix)
      }
      ambientMesh.instanceMatrix.needsUpdate = true
    }

    const burstMesh = burstRef.current
    if (burstMesh) {
      const active = now < burstUntilMsRef.current
      for (let i = 0; i < burstData.length; i++) {
        const b = burstData[i]!
        if (active) {
          b.y += b.speed * dt
          if (b.y > DEFAULT_WATER_BOUNDS.maxY) {
            b.y = DEFAULT_WATER_BOUNDS.minY
          }
          dummy.position.set(
            b.x + Math.sin(elapsed * 3.5 + b.phase) * 0.03,
            b.y,
            b.z,
          )
          dummy.scale.setScalar(b.radius)
        } else {
          dummy.position.set(0, -10, 0)
          dummy.scale.setScalar(0)
        }
        dummy.updateMatrix()
        burstMesh.setMatrixAt(i, dummy.matrix)
      }
      burstMesh.instanceMatrix.needsUpdate = true
    }

    const flakesMesh = flakesRef.current
    if (flakesMesh) {
      const active = now < feedUntilMsRef.current
      for (let i = 0; i < flakeData.length; i++) {
        const f = flakeData[i]!
        if (active) {
          f.y = Math.max(0.35, f.y - f.fallSpeed * dt)
          dummy.position.set(
            f.x + Math.sin(elapsed * 2.2 + f.phase) * 0.02,
            f.y,
            f.z + Math.cos(elapsed * 1.9 + f.phase) * 0.02,
          )
          dummy.scale.set(f.radius, f.radius * 0.45, f.radius)
        } else {
          dummy.position.set(0, -10, 0)
          dummy.scale.setScalar(0)
        }
        dummy.updateMatrix()
        flakesMesh.setMatrixAt(i, dummy.matrix)
      }
      flakesMesh.instanceMatrix.needsUpdate = true
    }
  })

  return (
    <group>
      <instancedMesh ref={ambientRef} args={[undefined, undefined, AMBIENT_BUBBLE_COUNT]}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshStandardMaterial
          color="#e4f7ff"
          roughness={0.15}
          transparent
          opacity={0.55}
          depthWrite={false}
        />
      </instancedMesh>

      <instancedMesh ref={burstRef} args={[undefined, undefined, BURST_BUBBLE_COUNT]}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshStandardMaterial
          color="#f0fbff"
          roughness={0.15}
          transparent
          opacity={0.65}
          depthWrite={false}
        />
      </instancedMesh>

      <instancedMesh ref={flakesRef} args={[undefined, undefined, FLAKE_COUNT]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshStandardMaterial color="#ffbe4f" roughness={0.65} />
      </instancedMesh>
    </group>
  )
}
