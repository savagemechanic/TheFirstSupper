import { Float } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import type { SupperProgress } from './progression'

type TableObjectsProps = {
  progress: SupperProgress
}

export function TableObjects({ progress }: TableObjectsProps) {
  return (
    <group position={[0, 1.08, 0]}>
      <Candle position={[-4.2, 0, -0.35]} progress={progress} />
      <Candle position={[-2.2, 0, 0.36]} progress={progress} />
      <Candle position={[0, 0, -0.4]} progress={progress} />
      <Candle position={[2.2, 0, 0.36]} progress={progress} />
      <Candle position={[4.2, 0, -0.35]} progress={progress} />
      <Book progress={progress} />
      <InkAndPages progress={progress} />
      <FruitBowl progress={progress} />
      <CrackedMirror progress={progress} />
      <Flowers progress={progress} />
      {Array.from({ length: 10 }).map((_, index) => {
        const x = -4 + (index % 5) * 2
        const z = index < 5 ? -0.68 : 0.68

        return (
          <mesh key={index} position={[x, 0.035, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 0.03, 48]} />
            <meshStandardMaterial
              color="#e8d8bb"
              roughness={0.44}
              metalness={0.02}
              emissive={progress.isFinale ? '#f3c37a' : '#1b1110'}
              emissiveIntensity={progress.dawn * 0.14}
            />
          </mesh>
        )
      })}
    </group>
  )
}

function Candle({ position, progress }: { position: [number, number, number]; progress: SupperProgress }) {
  const lightRef = useRef<THREE.PointLight>(null)
  const flameRef = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    const flicker = Math.sin(clock.getElapsedTime() * 6 + position[0]) * 0.08

    if (lightRef.current) {
      lightRef.current.intensity = 0.62 + progress.completion * 0.38 + flicker
    }

    if (flameRef.current) {
      flameRef.current.scale.setScalar(1 + flicker * 0.35)
    }
  })

  return (
    <group position={position}>
      <mesh castShadow position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.08, 0.09, 0.25, 20]} />
        <meshStandardMaterial color="#ead9bc" roughness={0.48} />
      </mesh>
      <mesh ref={flameRef} position={[0, 0.28, 0]}>
        <sphereGeometry args={[0.045, 16, 12]} />
        <meshStandardMaterial
          color="#ffe2a8"
          emissive="#ff9d35"
          emissiveIntensity={1.5 + progress.completion}
        />
      </mesh>
      <pointLight ref={lightRef} color="#ffb25f" distance={2.8} />
    </group>
  )
}

function Book({ progress }: TableObjectsProps) {
  return (
    <group position={[-1.05, 0.055, 0.08]} rotation={[0, 0.16, 0]}>
      <mesh castShadow>
        <boxGeometry args={[0.9, 0.1, 0.56]} />
        <meshStandardMaterial
          color="#263735"
          emissive="#58796f"
          emissiveIntensity={0.04 + progress.completion * 0.12}
          roughness={0.72}
        />
      </mesh>
      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[0.82, 0.025, 0.5]} />
        <meshStandardMaterial color="#d9c6a6" roughness={0.7} />
      </mesh>
    </group>
  )
}

function InkAndPages({ progress }: TableObjectsProps) {
  return (
    <group position={[0.95, 0.042, -0.12]} rotation={[0, -0.12, 0]}>
      {Array.from({ length: 4 }).map((_, index) => (
        <Float key={index} speed={0.8 + index * 0.08} floatIntensity={progress.completion * 0.08}>
          <mesh position={[index * 0.12, index * 0.016, index * 0.03]}>
            <boxGeometry args={[0.52, 0.012, 0.36]} />
            <meshStandardMaterial color="#e6d8c0" roughness={0.78} />
          </mesh>
        </Float>
      ))}
      <mesh castShadow position={[-0.36, 0.09, 0.28]}>
        <cylinderGeometry args={[0.07, 0.08, 0.16, 18]} />
        <meshStandardMaterial color="#11161a" roughness={0.36} metalness={0.12} />
      </mesh>
    </group>
  )
}

function FruitBowl({ progress }: TableObjectsProps) {
  return (
    <group position={[2.95, 0.09, -0.08]}>
      <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.28, 0.045, 14, 44]} />
        <meshStandardMaterial color="#7b4a30" roughness={0.5} />
      </mesh>
      {[
        [-0.12, 0.08, 0.01, '#d18b2f'],
        [0.08, 0.11, 0.05, '#a54c3f'],
        [0.16, 0.08, -0.08, '#d8b944'],
      ].map(([x, y, z, color], index) => (
        <mesh key={index} castShadow position={[x as number, y as number, z as number]}>
          <sphereGeometry args={[0.11, 18, 14]} />
          <meshStandardMaterial
            color={color as string}
            emissive={color as string}
            emissiveIntensity={progress.isFinale ? 0.12 : 0.02}
            roughness={0.62}
          />
        </mesh>
      ))}
    </group>
  )
}

function CrackedMirror({ progress }: TableObjectsProps) {
  return (
    <group position={[-2.95, 0.06, 0.2]} rotation={[0, -0.48, 0]}>
      <mesh castShadow>
        <boxGeometry args={[0.7, 0.035, 0.38]} />
        <meshStandardMaterial
          color="#93a6ad"
          metalness={0.65}
          roughness={0.15}
          emissive="#f5d2a0"
          emissiveIntensity={progress.dawn * 0.18}
        />
      </mesh>
      {[-0.18, 0.04, 0.19].map((x, index) => (
        <mesh key={index} position={[x, 0.024, 0.01]} rotation={[0, 0.2 + index * 0.42, 0]}>
          <boxGeometry args={[0.015, 0.015, 0.35]} />
          <meshBasicMaterial color="#202a31" transparent opacity={0.72} />
        </mesh>
      ))}
    </group>
  )
}

function Flowers({ progress }: TableObjectsProps) {
  return (
    <group position={[0, 0.08, 0.45]}>
      <mesh castShadow position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.1, 0.12, 0.24, 16]} />
        <meshStandardMaterial color="#4b5a45" roughness={0.7} />
      </mesh>
      {Array.from({ length: 7 }).map((_, index) => (
        <group key={index} rotation={[0, (index / 7) * Math.PI * 2, 0]}>
          <mesh position={[0.14, 0.28 + (index % 2) * 0.04, 0]}>
            <cylinderGeometry args={[0.01, 0.012, 0.34, 8]} />
            <meshStandardMaterial color="#395740" roughness={0.82} />
          </mesh>
          <mesh position={[0.24, 0.46 + (index % 2) * 0.04, 0]}>
            <sphereGeometry args={[0.055, 12, 10]} />
            <meshStandardMaterial
              color={index % 2 ? '#e0a2a8' : '#f0cf7e'}
              emissive={index % 2 ? '#f5a5b4' : '#f5d47a'}
              emissiveIntensity={0.04 + progress.completion * 0.08}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}
