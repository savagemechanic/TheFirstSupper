import { Sparkles, Stars } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import type { ExchangePhase } from '../data/exchange'
import type { SupperProgress } from './progression'

type TransformationEffectsProps = {
  progress: SupperProgress
}

export function TransformationEffects({ progress }: TransformationEffectsProps) {
  const recognition = progress.recognition

  return (
    <group>
      <Stars
        radius={34}
        depth={18}
        count={progress.isFinale ? 860 : 340}
        factor={3.2}
        saturation={0.2}
        fade
        speed={0.25}
      />
      <Sparkles
        count={40 + progress.cityWitnessCount * 20}
        scale={[9, 2.8, 6]}
        position={[0, 1.55, 0]}
        size={progress.isFinale ? 3.4 : 1.25 + progress.shock * 0.35}
        speed={progress.phase === 'shock' ? 0.04 : 0.22}
        opacity={0.14 + recognition * 0.52}
        color={progress.oliveLight > 0 ? '#ffd29a' : '#b8d7ff'}
      />
      <mesh position={[0, 1.2 + progress.dawn * 1.8, -22]} rotation={[0, 0, 0]}>
        <sphereGeometry args={[1.4 + progress.dawn * 1.6, 48, 24]} />
        <meshBasicMaterial
          color={progress.isFinale ? '#ffd08a' : '#e18b4f'}
          transparent
          opacity={0.06 + progress.dawn * 0.34}
        />
      </mesh>
      <OliveRecognitionLight phase={progress.phase} />
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.2, 3.32 + recognition * 1.8, 96]} />
        <meshBasicMaterial
          color="#ffc36f"
          transparent
          opacity={0.06 + recognition * 0.2}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  )
}

function OliveRecognitionLight({ phase }: { phase: ExchangePhase }) {
  const pointRef = useRef<THREE.PointLight>(null)
  const orbRef = useRef<THREE.Mesh>(null)
  const orbMaterialRef = useRef<THREE.MeshBasicMaterial>(null)
  const rayRef = useRef<THREE.Mesh>(null)
  const rayMaterialRef = useRef<THREE.MeshBasicMaterial>(null)
  const fieldRef = useRef<THREE.Mesh>(null)
  const fieldMaterialRef = useRef<THREE.MeshBasicMaterial>(null)
  const startMs = useRef<number | null>(null)

  useEffect(() => {
    startMs.current = null
  }, [phase])

  useFrame(({ clock }) => {
    const nowMs = clock.getElapsedTime() * 1000
    const amount = getOliveLightAmount(phase, nowMs, startMs)

    if (pointRef.current) {
      pointRef.current.intensity = amount * 3.1
    }

    if (orbRef.current) {
      orbRef.current.scale.setScalar(1 + amount * 1.35)
    }

    if (orbMaterialRef.current) {
      orbMaterialRef.current.opacity = amount * 0.28
    }

    if (rayRef.current) {
      rayRef.current.scale.x = Math.max(0.05, amount)
      rayRef.current.scale.y = 0.8 + amount * 0.4
    }

    if (rayMaterialRef.current) {
      rayMaterialRef.current.opacity = amount * 0.32
    }

    if (fieldRef.current) {
      fieldRef.current.scale.setScalar(0.2 + amount * 0.8)
    }

    if (fieldMaterialRef.current) {
      fieldMaterialRef.current.opacity = amount * 0.13
    }
  })

  return (
    <group>
      <group position={[4.75, 1.18, 0.05]}>
        <pointLight ref={pointRef} color="#ffd88e" distance={8.5} />
        <mesh ref={orbRef}>
          <sphereGeometry args={[0.42, 48, 24]} />
          <meshBasicMaterial
            ref={orbMaterialRef}
            color="#ffd88e"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>
      <mesh ref={rayRef} position={[2.32, 1.22, 1.34]} rotation={[0, -0.86, 0]}>
        <boxGeometry args={[5.45, 0.68, 0.035]} />
        <meshBasicMaterial
          ref={rayMaterialRef}
          color="#ffd88e"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={fieldRef} position={[0, 1.7, 2.7]} rotation={[0, 0, 0]}>
        <sphereGeometry args={[4.6, 64, 32]} />
        <meshBasicMaterial
          ref={fieldMaterialRef}
          color="#ffdca0"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

function getOliveLightAmount(
  phase: ExchangePhase,
  nowMs: number,
  startMs: MutableRefObject<number | null>,
) {
  if (phase === 'recognition-settled') {
    return 1
  }

  if (phase !== 'olive-light') {
    return 0
  }

  if (startMs.current === null) {
    startMs.current = nowMs
  }

  const raw = Math.min(1, (nowMs - startMs.current) / 2600)
  return 1 - Math.pow(1 - raw, 3)
}
