import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import type { ExchangePhase } from '../data/exchange'
import { getCameraShot, isManualOrbitPhase } from './cameraShots'
import type { SupperProgress } from './progression'

type CameraRigProps = {
  progress: SupperProgress
  isTransitioning: boolean
  onShotSettled: (phase: ExchangePhase) => void
}

type ActiveTransition = {
  phase: ExchangePhase
  fromPosition: THREE.Vector3
  fromTarget: THREE.Vector3
  toPosition: THREE.Vector3
  toTarget: THREE.Vector3
  durationMs: number
  startMs: number | null
  notified: boolean
}

const defaultTarget = new THREE.Vector3(0, 1.25, 0)

export function CameraRig({
  progress,
  isTransitioning,
  onShotSettled,
}: CameraRigProps) {
  const { camera } = useThree()
  const lookTargetRef = useRef(defaultTarget.clone())
  const transitionRef = useRef<ActiveTransition | null>(null)

  useEffect(() => {
    const shot = getCameraShot(progress.phase)
    const toTarget = new THREE.Vector3(...shot.target)

    if (isManualOrbitPhase(progress.phase)) {
      lookTargetRef.current.copy(toTarget)
      transitionRef.current = null
      return
    }

    transitionRef.current = {
      phase: progress.phase,
      fromPosition: camera.position.clone(),
      fromTarget: lookTargetRef.current.clone(),
      toPosition: new THREE.Vector3(...shot.position),
      toTarget,
      durationMs: shot.durationMs,
      startMs: null,
      notified: false,
    }
  }, [camera, progress.phase])

  useFrame(({ clock }) => {
    if (isManualOrbitPhase(progress.phase)) {
      return
    }

    const transition = transitionRef.current
    if (!transition || transition.phase !== progress.phase) {
      return
    }

    const nowMs = clock.getElapsedTime() * 1000
    if (transition.startMs === null) {
      transition.startMs = nowMs
    }

    const rawT = Math.min(1, (nowMs - transition.startMs) / transition.durationMs)
    const easedT = easeInOutCubic(rawT)
    const position = new THREE.Vector3().lerpVectors(
      transition.fromPosition,
      transition.toPosition,
      easedT,
    )
    const target = new THREE.Vector3().lerpVectors(
      transition.fromTarget,
      transition.toTarget,
      easedT,
    )

    const arcStrength = progress.phase === 'recognition-sweep' ? 0.78 : 0.32
    const sweepStrength =
      progress.phase === 'recognition-sweep'
        ? -0.78
        : progress.phase === 'olive-reveal'
          ? -0.34
          : 0.18
    const arcLift = Math.sin(easedT * Math.PI) * arcStrength
    const lateralSweep = Math.sin(easedT * Math.PI) * sweepStrength
    position.y += arcLift
    position.x += lateralSweep

    camera.position.copy(position)
    lookTargetRef.current.copy(target)
    camera.lookAt(target)

    if (rawT >= 1 && !transition.notified && isTransitioning) {
      transition.notified = true
      onShotSettled(progress.phase)
    }
  })

  return null
}

function easeInOutCubic(value: number): number {
  return value < 0.5
    ? 4 * value * value * value
    : 1 - Math.pow(-2 * value + 2, 3) / 2
}
