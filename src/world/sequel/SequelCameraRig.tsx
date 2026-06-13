import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import type { SequelEpisode } from '../../data/sequel'

type SequelCameraRigProps = {
  episode: SequelEpisode
  activeBeatId: string
}

type CameraMove = {
  fromPosition: THREE.Vector3
  fromTarget: THREE.Vector3
  toPosition: THREE.Vector3
  toTarget: THREE.Vector3
  durationMs: number
  startMs: number | null
}

export function SequelCameraRig({ episode, activeBeatId }: SequelCameraRigProps) {
  const { camera } = useThree()
  const targetRef = useRef(new THREE.Vector3(0, 1.1, 0))
  const moveRef = useRef<CameraMove | null>(null)

  useEffect(() => {
    const shot =
      episode.room.cameraBeats.find((candidate) => candidate.id === activeBeatId) ??
      episode.room.cameraBeats[0]

    moveRef.current = {
      fromPosition: camera.position.clone(),
      fromTarget: targetRef.current.clone(),
      toPosition: new THREE.Vector3(...shot.position),
      toTarget: new THREE.Vector3(...shot.target),
      durationMs: shot.durationMs,
      startMs: null,
    }
  }, [activeBeatId, camera, episode])

  useFrame(({ clock }) => {
    const move = moveRef.current

    if (!move) {
      return
    }

    const nowMs = clock.getElapsedTime() * 1000

    if (move.startMs === null) {
      move.startMs = nowMs
    }

    const rawT = Math.min(1, (nowMs - move.startMs) / move.durationMs)
    const eased = easeInOutCubic(rawT)
    const position = new THREE.Vector3().lerpVectors(move.fromPosition, move.toPosition, eased)
    const target = new THREE.Vector3().lerpVectors(move.fromTarget, move.toTarget, eased)
    const handheldDrift = Math.sin(nowMs * 0.0016) * 0.018

    position.x += handheldDrift
    position.y += Math.sin(eased * Math.PI) * 0.18
    camera.position.copy(position)
    camera.lookAt(target)
    targetRef.current.copy(target)

    if (rawT >= 1) {
      moveRef.current = null
    }
  })

  return null
}

function easeInOutCubic(value: number): number {
  return value < 0.5
    ? 4 * value * value * value
    : 1 - Math.pow(-2 * value + 2, 3) / 2
}
