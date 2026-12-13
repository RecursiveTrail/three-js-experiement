import { useAnimations, useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import {
  LoopRepeat,
  Mesh,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
  type Group,
  type Material,
} from 'three'
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js'
import { assetUrl } from '../../shared/assetUrl'
import { GIANT_ASSETS, SWIM_CLIP_NAME } from './constants'
import { giantPose, type GiantKind } from './giant'

useGLTF.preload(assetUrl(GIANT_ASSETS.shark.url))
useGLTF.preload(assetUrl(GIANT_ASSETS.whale.url))

function GiantActor({
  kind,
  groupRef,
}: {
  kind: GiantKind
  groupRef: RefObject<Group | null>
}) {
  const asset = GIANT_ASSETS[kind]
  const { scene, animations } = useGLTF(assetUrl(asset.url))

  const clonedScene = useMemo(() => {
    const cloned = cloneSkeleton(scene)
    const mat = new MeshStandardMaterial({
      color: asset.color,
      roughness: 0.35,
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
  }, [scene, asset.color])

  useEffect(() => {
    const mat: Material = clonedScene.mat
    return () => {
      mat.dispose()
    }
  }, [clonedScene])

  // Both guests face +Z (shark Face is ahead of Tail; whale Head is ahead of Tail).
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
    action.play()
    return () => {
      action.stop()
    }
  }, [actions, names])

  return (
    <group ref={groupRef} visible={false}>
      <group ref={animGroupRef} quaternion={facingQuat} scale={asset.scale}>
        <primitive object={clonedScene.cloned} />
      </group>
    </group>
  )
}

export function Giants() {
  const elapsedRef = useRef(0)
  const sharkRef = useRef<Group>(null)
  const whaleRef = useRef<Group>(null)

  useFrame((_, delta) => {
    elapsedRef.current += Math.min(delta, 0.05) * 1000
    const pose = giantPose(elapsedRef.current)
    const shark = sharkRef.current
    const whale = whaleRef.current
    if (shark) shark.visible = pose?.kind === 'shark'
    if (whale) whale.visible = pose?.kind === 'whale'
    const active = pose?.kind === 'shark' ? shark : pose?.kind === 'whale' ? whale : null
    if (pose && active) {
      active.position.set(pose.x, pose.y, pose.z)
      active.rotation.y = pose.yaw
    }
  })

  return (
    <group>
      <GiantActor kind="shark" groupRef={sharkRef} />
      <GiantActor kind="whale" groupRef={whaleRef} />
    </group>
  )
}
