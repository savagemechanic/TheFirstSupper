import { useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { SupperProgress } from './progression'

type RooftopRestaurantProps = {
  progress: SupperProgress
}

type Building = {
  x: number
  y: number
  z: number
  width: number
  height: number
  depth: number
}

export function RooftopRestaurant({ progress }: RooftopRestaurantProps) {
  return (
    <group>
      <Terrace progress={progress} />
      <GlassRailings progress={progress} />
      <CitySkyline progress={progress} />
      <Lagoon progress={progress} />
      <TrafficBelow progress={progress} />
      <RestaurantDetails progress={progress} />
    </group>
  )
}

function Terrace({ progress }: RooftopRestaurantProps) {
  return (
    <group>
      <mesh receiveShadow position={[0, -0.04, 0]}>
        <boxGeometry args={[14, 0.08, 10]} />
        <meshStandardMaterial color="#3b332d" roughness={0.92} metalness={0.02} />
      </mesh>
      {Array.from({ length: 11 }).map((_, index) => (
        <mesh key={`tile-x-${index}`} position={[-6.5 + index * 1.3, 0.01, 0]} receiveShadow>
          <boxGeometry args={[0.018, 0.015, 10]} />
          <meshStandardMaterial color="#756453" roughness={0.85} />
        </mesh>
      ))}
      {Array.from({ length: 9 }).map((_, index) => (
        <mesh key={`tile-z-${index}`} position={[0, 0.012, -4.5 + index * 1.15]} receiveShadow>
          <boxGeometry args={[14, 0.014, 0.018]} />
          <meshStandardMaterial color="#756453" roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[0, 0.06, -4.88]} receiveShadow>
        <boxGeometry args={[14.2, 0.12, 0.16]} />
        <meshStandardMaterial color="#211f1d" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.06, 4.88]} receiveShadow>
        <boxGeometry args={[14.2, 0.12, 0.16]} />
        <meshStandardMaterial color="#211f1d" roughness={0.8} />
      </mesh>
      <mesh position={[-6.9, 0.06, 0]} receiveShadow>
        <boxGeometry args={[0.16, 0.12, 10]} />
        <meshStandardMaterial color="#211f1d" roughness={0.8} />
      </mesh>
      <mesh position={[6.9, 0.06, 0]} receiveShadow>
        <boxGeometry args={[0.16, 0.12, 10]} />
        <meshStandardMaterial color="#211f1d" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.02, -4.35]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[13.2, 1.0, 1, 1]} />
        <meshBasicMaterial
          color={progress.isFinale ? '#ffc879' : '#5d6f80'}
          transparent
          opacity={0.08 + progress.dawn * 0.1}
        />
      </mesh>
    </group>
  )
}

function GlassRailings({ progress }: RooftopRestaurantProps) {
  const materialProps = {
    color: progress.isFinale ? '#ffd49b' : '#a7d6ff',
    transparent: true,
    opacity: 0.18 + progress.completion * 0.08,
    roughness: 0.08,
    metalness: 0.05,
  }

  return (
    <group>
      <mesh position={[0, 1.05, -4.8]} receiveShadow>
        <boxGeometry args={[13.6, 1.65, 0.055]} />
        <meshPhysicalMaterial {...materialProps} transmission={0.4} thickness={0.08} />
      </mesh>
      <mesh position={[-6.8, 1.05, 0]} receiveShadow>
        <boxGeometry args={[0.055, 1.65, 9.5]} />
        <meshPhysicalMaterial {...materialProps} transmission={0.4} thickness={0.08} />
      </mesh>
      <mesh position={[6.8, 1.05, 0]} receiveShadow>
        <boxGeometry args={[0.055, 1.65, 9.5]} />
        <meshPhysicalMaterial {...materialProps} transmission={0.4} thickness={0.08} />
      </mesh>
      {[-6.8, -3.4, 0, 3.4, 6.8].map((x) => (
        <mesh key={x} position={[x, 1.9, -4.8]}>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshStandardMaterial
            color="#ffe1a3"
            emissive="#ffb95f"
            emissiveIntensity={0.45 + progress.completion * 0.4}
          />
        </mesh>
      ))}
    </group>
  )
}

function CitySkyline({ progress }: RooftopRestaurantProps) {
  const buildings = useMemo<Building[]>(
    () =>
      Array.from({ length: 42 }, (_, index) => {
        const normalized = index / 41
        const wave = Math.sin(index * 1.7) * 0.5 + Math.cos(index * 0.8) * 0.35

        return {
          x: -16 + normalized * 32,
          y: -1.6,
          z: -17 - (index % 5) * 0.65,
          width: 0.42 + (index % 4) * 0.16,
          height: 2.1 + ((index * 7) % 9) * 0.55 + wave,
          depth: 0.55 + (index % 3) * 0.18,
        }
      }),
    [],
  )

  return (
    <group>
      {buildings.map((building, index) => {
        const isWitnessLit = index % 4 <= progress.cityWitnessCount % 4 || progress.isFinale

        return (
          <group key={`${building.x}-${index}`} position={[building.x, building.y, building.z]}>
            <mesh position={[0, building.height / 2, 0]} receiveShadow>
              <boxGeometry args={[building.width, building.height, building.depth]} />
              <meshStandardMaterial
                color={progress.isFinale ? '#3f3029' : '#171c25'}
                roughness={0.78}
                emissive={isWitnessLit ? '#e5a55e' : '#101722'}
                emissiveIntensity={(isWitnessLit ? 0.16 : 0.03) + progress.dawn * 0.2}
              />
            </mesh>
            {Array.from({ length: Math.min(8, Math.floor(building.height * 1.3)) }).map((_, lightIndex) => (
              <mesh
                key={lightIndex}
                position={[
                  0,
                  0.65 + lightIndex * 0.48,
                  building.depth / 2 + 0.006,
                ]}
              >
                <boxGeometry args={[building.width * 0.56, 0.045, 0.012]} />
                <meshBasicMaterial
                  color={isWitnessLit || lightIndex < progress.cityWitnessCount ? '#ffd38a' : '#243044'}
                  transparent
                  opacity={isWitnessLit || lightIndex < progress.cityWitnessCount ? 0.72 : 0.2}
                />
              </mesh>
            ))}
          </group>
        )
      })}
    </group>
  )
}

function Lagoon({ progress }: RooftopRestaurantProps) {
  const lagoonRef = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    if (!lagoonRef.current) {
      return
    }

    lagoonRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 0.18) * 0.01
  })

  return (
    <group position={[0, -1.45, -24]}>
      <mesh ref={lagoonRef} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[34, 8, 32, 8]} />
        <meshStandardMaterial
          color={progress.isFinale ? '#f1b67b' : '#1d4252'}
          emissive={progress.isFinale ? '#ffb66b' : '#123041'}
          emissiveIntensity={0.22 + progress.dawn * 0.34}
          roughness={0.18}
          metalness={0.24}
          transparent
          opacity={0.58}
        />
      </mesh>
    </group>
  )
}

function TrafficBelow({ progress }: RooftopRestaurantProps) {
  const trafficRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (!trafficRef.current) {
      return
    }

    trafficRef.current.position.x = Math.sin(clock.getElapsedTime() * 0.34) * 0.24
  })

  return (
    <group ref={trafficRef} position={[0, -0.85, -8.8]}>
      {Array.from({ length: 24 }).map((_, index) => {
        const x = -10 + index * 0.86
        const color = index % 3 === 0 ? '#f7c64a' : index % 3 === 1 ? '#ff6c4a' : '#f5f2dc'

        return (
          <mesh key={index} position={[x, -0.1 + (index % 2) * 0.08, -0.16 * (index % 4)]}>
            <boxGeometry args={[0.38, 0.035, 0.035]} />
            <meshBasicMaterial color={color} transparent opacity={0.34 + progress.completion * 0.22} />
          </mesh>
        )
      })}
    </group>
  )
}

function RestaurantDetails({ progress }: RooftopRestaurantProps) {
  return (
    <group>
      {[-5.7, -2.85, 0, 2.85, 5.7].map((x) => (
        <PendantLight key={x} x={x} progress={progress} />
      ))}
      <Palm position={[-6.05, 0, 3.35]} progress={progress} />
      <Palm position={[6.05, 0, 3.2]} progress={progress} mirrored />
      <Palm position={[-6.1, 0, -3.25]} progress={progress} />
      <Float speed={1.2} floatIntensity={0.18} rotationIntensity={0.06}>
        <mesh position={[4.9, 1.2, 4.3]} rotation={[0, 0, -0.16]}>
          <boxGeometry args={[1.35, 1.95, 0.045]} />
          <meshStandardMaterial
            color="#221b18"
            emissive={progress.isFinale ? '#a95531' : '#2a1714'}
            emissiveIntensity={0.14 + progress.dawn * 0.26}
            roughness={0.7}
          />
        </mesh>
      </Float>
    </group>
  )
}

function PendantLight({ x, progress }: { x: number; progress: SupperProgress }) {
  const lightRef = useRef<THREE.PointLight>(null)

  useFrame(({ clock }) => {
    if (!lightRef.current) {
      return
    }

    lightRef.current.intensity = 0.52 + progress.completion * 0.28 + Math.sin(clock.getElapsedTime() * 2.5 + x) * 0.04
  })

  return (
    <group position={[x, 3.55, -0.25]}>
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.78, 10]} />
        <meshStandardMaterial color="#15110d" roughness={0.7} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.18, 24, 16]} />
        <meshStandardMaterial
          color="#f5c173"
          emissive="#ffb45e"
          emissiveIntensity={0.8 + progress.completion * 0.5}
          roughness={0.25}
        />
      </mesh>
      <pointLight ref={lightRef} color="#ffbe71" distance={5.8} />
    </group>
  )
}

function Palm({
  position,
  progress,
  mirrored = false,
}: {
  position: [number, number, number]
  progress: SupperProgress
  mirrored?: boolean
}) {
  return (
    <group position={position} rotation={[0, mirrored ? Math.PI : 0, 0]}>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.18, 0.24, 0.8, 18]} />
        <meshStandardMaterial color="#33251e" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.02, 0]}>
        <cylinderGeometry args={[0.055, 0.085, 1.4, 12]} />
        <meshStandardMaterial color="#6b4b31" roughness={0.82} />
      </mesh>
      {Array.from({ length: 7 }).map((_, index) => (
        <mesh
          key={index}
          position={[0, 1.78, 0]}
          rotation={[
            0.38 + (index % 2) * 0.12,
            (index / 7) * Math.PI * 2,
            mirrored ? -0.22 : 0.22,
          ]}
        >
          <coneGeometry args={[0.14, 1.15, 4]} />
          <meshStandardMaterial
            color={progress.isFinale ? '#6b7f47' : '#324d3b'}
            emissive="#2e6244"
            emissiveIntensity={0.04 + progress.completion * 0.08}
            roughness={0.9}
          />
        </mesh>
      ))}
    </group>
  )
}
