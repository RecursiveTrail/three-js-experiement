import { useGLTF } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo } from 'react'
import {
  Box3,
  CanvasTexture,
  Color,
  DoubleSide,
  Mesh,
  PlaneGeometry,
  PMREMGenerator,
  RepeatWrapping,
  SRGBColorSpace,
  Vector3,
  type Group,
  type Material,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { assetUrl } from '../../shared/assetUrl'
import {
  CORAL_URL,
  DEFAULT_TINT_COLOR,
  SAND_TOP_Y,
  SKY_BG,
  TINT_COLORS,
} from './constants'
import { GLASS_CENTER_Y, GLASS_CENTER_Z, GLASS_DEPTH, GLASS_HEIGHT, GLASS_WIDTH } from './frame'
import type { WaterTint } from './reduce'
import { waterSurfaceOffset } from './waterSurface'

useGLTF.preload(assetUrl(CORAL_URL))

function TankEnvironment() {
  const { gl, scene } = useThree()

  useLayoutEffect(() => {
    const sky = new Color(SKY_BG)
    scene.background = sky
    gl.setClearColor(sky, 1)
  }, [gl, scene])

  useEffect(() => {
    const pmrem = new PMREMGenerator(gl)
    const room = new RoomEnvironment()
    const renderTarget = pmrem.fromScene(room, 0.04)
    scene.environment = renderTarget.texture

    return () => {
      scene.environment = null
      renderTarget.dispose()
      room.traverse((obj) => {
        if ('isMesh' in obj && obj.isMesh) {
          const mesh = obj as Mesh
          mesh.geometry.dispose()
          if (Array.isArray(mesh.material)) {
            for (const mat of mesh.material) mat.dispose()
          } else {
            mesh.material.dispose()
          }
        }
      })
      room.dispose()
      pmrem.dispose()
    }
  }, [gl, scene])

  return null
}

function CoralPair() {
  const { scene } = useGLTF(assetUrl(CORAL_URL))
  const [leftCoral, rightCoral] = useMemo<[Group, Group]>(
    () => [scene.clone(true), scene.clone(true)],
    [scene],
  )

  useLayoutEffect(() => {
    const box = new Box3()
    const size = new Vector3()

    const fitCoral = (coral: Group) => {
      coral.scale.set(1, 1, 1)
      coral.position.set(0, 0, 0)
      coral.updateMatrixWorld(true)

      box.setFromObject(coral)
      box.getSize(size)
      const maxDim = Math.max(size.x, size.y, size.z)
      const scale = maxDim > 0 ? 0.62 / maxDim : 1
      coral.scale.setScalar(scale)
      coral.updateMatrixWorld(true)

      box.setFromObject(coral)
      coral.position.y = SAND_TOP_Y - box.min.y

      coral.traverse((obj) => {
        if (!('isMesh' in obj) || !obj.isMesh) return
        const mesh = obj as Mesh
        mesh.castShadow = true
        mesh.receiveShadow = true
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
        for (const mat of mats) tuneCoral(mat)
      })
    }

    fitCoral(leftCoral)
    leftCoral.position.x = -0.82
    leftCoral.position.z = -0.16
    leftCoral.rotation.y = 0.45

    fitCoral(rightCoral)
    rightCoral.position.x = 0.84
    rightCoral.position.z = -0.12
    rightCoral.rotation.y = -1.15
  }, [leftCoral, rightCoral])

  return (
    <group>
      <primitive object={leftCoral} />
      <primitive object={rightCoral} />
    </group>
  )
}

function tuneCoral(mat: Material) {
  if (!('metalness' in mat)) return
  const standard = mat as Material & {
    metalness: number
    roughness: number
    emissiveIntensity?: number
    emissive?: { set: (hex: string) => void }
  }
  standard.metalness = 0
  standard.roughness = 0.82
  if (standard.emissive) standard.emissive.set('#000000')
  standard.emissiveIntensity = 0
}

const ROCKS: readonly {
  pos: [number, number, number]
  scale: [number, number, number]
  rot: [number, number, number]
  color: string
  radius: number
}[] = [
  { pos: [-0.36, SAND_TOP_Y + 0.04, 0.14], scale: [1.3, 0.72, 1.0], rot: [0.2, 0.5, 0.1], color: '#7b6350', radius: 0.08 },
  { pos: [0.34, SAND_TOP_Y + 0.045, 0.18], scale: [1.15, 0.78, 1.2], rot: [0.1, 1.2, 0.25], color: '#8d7560', radius: 0.075 },
  { pos: [0.05, SAND_TOP_Y + 0.035, -0.26], scale: [1.4, 0.65, 0.9], rot: [0.3, 2.1, 0.05], color: '#685242', radius: 0.07 },
  { pos: [-1.14, SAND_TOP_Y + 0.035, 0.2], scale: [1.1, 0.7, 1.1], rot: [0.15, 0.8, 0.3], color: '#947c67', radius: 0.065 },
]

const PLANTS: readonly {
  x: number
  z: number
  stemH: number
  topKind: 'cone' | 'sphere'
  topSize: number
  color: string
}[] = [
  { x: -1.18, z: -0.28, stemH: 0.22, topKind: 'cone', topSize: 0.09, color: '#2ea85a' },
  { x: -0.52, z: -0.34, stemH: 0.26, topKind: 'sphere', topSize: 0.075, color: '#3ec46d' },
  { x: 0.48, z: -0.32, stemH: 0.24, topKind: 'cone', topSize: 0.085, color: '#28964e' },
  { x: 1.15, z: -0.26, stemH: 0.2, topKind: 'sphere', topSize: 0.07, color: '#3bc069' },
]

function useSandGrain() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 128
    canvas.height = 128
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.fillStyle = '#e7c98a'
    ctx.fillRect(0, 0, 128, 128)
    for (let i = 0; i < 900; i++) {
      const x = (i * 47) % 128
      const y = (i * 91) % 128
      const dark = i % 3 === 0
      ctx.fillStyle = dark ? '#8d6436' : '#fff1c4'
      const size = 2 + (i % 3)
      ctx.fillRect(x, y, size, size)
    }
    const tex = new CanvasTexture(canvas)
    tex.wrapS = RepeatWrapping
    tex.wrapT = RepeatWrapping
    tex.repeat.set(6, 3)
    tex.colorSpace = SRGBColorSpace
    tex.needsUpdate = true
    return tex
  }, [])

  useEffect(() => {
    return () => {
      texture?.dispose()
    }
  }, [texture])

  return texture
}

function WaterSurface({ color }: { color: string }) {
  const geom = useMemo(() => new PlaneGeometry(2.8, 1.02, 32, 12), [])
  const base = useMemo(() => new Float32Array(geom.attributes.position.array), [geom])

  useEffect(() => {
    return () => {
      geom.dispose()
    }
  }, [geom])

  useFrame(({ clock }) => {
    const pos = geom.attributes.position
    const timeSec = clock.elapsedTime
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3] ?? 0
      const y = base[i * 3 + 1] ?? 0
      pos.setZ(i, waterSurfaceOffset(x, y, timeSec))
    }
    pos.needsUpdate = true
  })

  return (
    <mesh geometry={geom} position={[0, 1.32, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <meshPhysicalMaterial
        color="#f4fbff"
        attenuationColor={color}
        attenuationDistance={0.45}
        roughness={0.06}
        metalness={0}
        transmission={0.55}
        thickness={0.15}
        transparent
        opacity={0.85}
        side={DoubleSide}
        depthWrite={false}
      />
    </mesh>
  )
}

export function TankSet({ tint }: { tint: WaterTint | null }) {
  const waterColor = tint ? TINT_COLORS[tint] : DEFAULT_TINT_COLOR
  const sandMap = useSandGrain()

  return (
    <group>
      <color attach="background" args={[SKY_BG]} />
      <TankEnvironment />

      <ambientLight intensity={0.32} />
      <hemisphereLight args={['#eef9ff', '#e7d3ae', 0.8]} />
      <spotLight
        position={[0, 2.55, 0.05]}
        angle={0.58}
        penumbra={0.6}
        intensity={48}
        decay={2}
        distance={8}
        color="#fff1cc"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
      />

      {/* Sand bed */}
      <mesh position={[0, SAND_TOP_Y - 0.05, 0]} receiveShadow>
        <boxGeometry args={[2.92, 0.1, 1.14]} />
        <meshStandardMaterial color="#ffffff" map={sandMap ?? undefined} roughness={0.92} />
      </mesh>

      {/* Coral */}
      <CoralPair />

      {/* Rocks */}
      {ROCKS.map((rock, idx) => (
        <mesh
          key={`rock-${idx}`}
          position={rock.pos}
          scale={rock.scale}
          rotation={rock.rot}
          castShadow
          receiveShadow
        >
          <icosahedronGeometry args={[rock.radius, 0]} />
          <meshStandardMaterial color={rock.color} roughness={0.92} />
        </mesh>
      ))}

      {/* Plants */}
      {PLANTS.map((plant, idx) => (
        <group key={`plant-${idx}`} position={[plant.x, SAND_TOP_Y, plant.z]}>
          <mesh position={[0, plant.stemH * 0.5, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.016, 0.022, plant.stemH, 8]} />
            <meshStandardMaterial color="#237d42" roughness={0.8} />
          </mesh>
          {plant.topKind === 'cone' ? (
            <mesh position={[0, plant.stemH + plant.topSize * 0.55, 0]} castShadow receiveShadow>
              <coneGeometry args={[plant.topSize * 0.72, plant.topSize * 1.5, 8]} />
              <meshStandardMaterial color={plant.color} roughness={0.72} />
            </mesh>
          ) : (
            <mesh position={[0, plant.stemH + plant.topSize * 0.75, 0]} castShadow receiveShadow>
              <sphereGeometry args={[plant.topSize, 10, 10]} />
              <meshStandardMaterial color={plant.color} roughness={0.72} />
            </mesh>
          )}
        </group>
      ))}

      {/* Water volume */}
      <mesh position={[0, 0.74, 0]}>
        <boxGeometry args={[2.92, 1.2, 1.14]} />
        <meshPhysicalMaterial
          color={waterColor}
          attenuationColor={waterColor}
          attenuationDistance={1.65}
          transmission={0.72}
          roughness={0.04}
          thickness={0.8}
          ior={1.33}
          metalness={0}
          depthWrite={false}
        />
      </mesh>

      <WaterSurface color={waterColor} />

      {/* Outer glass */}
      <mesh position={[0, GLASS_CENTER_Y, GLASS_CENTER_Z]}>
        <boxGeometry args={[GLASS_WIDTH, GLASS_HEIGHT, GLASS_DEPTH]} />
        <meshPhysicalMaterial
          color="#e7f6ff"
          transmission={1}
          roughness={0.08}
          thickness={0.22}
          ior={1.5}
          metalness={0}
          side={DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
