import { Float, Sparkles } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import type { SequelEpisode, SequelEffectId } from '../../data/sequel'

type EpisodeEffectsProps = {
  episode: SequelEpisode
  activeBeatId: string
}

export function EpisodeEffects({ episode, activeBeatId }: EpisodeEffectsProps) {
  return (
    <group>
      {episode.room.effects.map((effect) => (
        <Effect key={effect} effect={effect} activeBeatId={activeBeatId} />
      ))}
    </group>
  )
}

function Effect({
  effect,
  activeBeatId,
}: {
  effect: SequelEffectId
  activeBeatId: string
}) {
  switch (effect) {
    case 'insomnia-drift':
      return <InsomniaDrift active={activeBeatId === 'bed'} />
    case 'school-memory-bleed':
      return <SchoolMemoryBleed active={activeBeatId === 'school'} />
    case 'phone-denial-pulses':
      return <PhoneDenialPulses active={activeBeatId === 'phone'} />
    case 'room-object-echoes':
      return <RoomObjectEchoes active={activeBeatId === 'school' || activeBeatId === 'window'} />
    case 'curtain-jitter':
      return <CurtainJitter active={activeBeatId === 'window'} />
    case 'desk-paper-scatter':
      return <DeskPaperScatter active={activeBeatId === 'desk'} />
    case 'deja-vu-echoes':
      return <DejaVuEchoes active={activeBeatId === 'deja-vu'} />
    case 'boss-call-ring-repeat':
      return <BossCallRingRepeat active={activeBeatId === 'deja-vu'} />
    case 'family-shadow-table':
      return <FamilyShadowTable active={activeBeatId === 'family-table'} />
    case 'hospital-clarity':
      return <HospitalClarity active={activeBeatId === 'second-hospital' || activeBeatId === 'quiet-brain'} />
    case 'sealed-refusal':
      return <SealedRefusal />
    case 'six-month-light-cycle':
      return <SixMonthLightCycle active={activeBeatId === 'gym'} />
    case 'white-flat-stability':
      return <WhiteFlatStability />
    case 'two-week-hallucination':
      return <TwoWeekHallucination active={activeBeatId === 'two-weeks'} />
    case 'peaceful-sleep':
      return <PeacefulSleep active={activeBeatId === 'sleep'} />
  }
}

function InsomniaDrift({ active }: { active: boolean }) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (!groupRef.current) {
      return
    }

    groupRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 0.5) * 0.025
  })

  return (
    <group ref={groupRef}>
      {Array.from({ length: 4 }).map((_, index) => (
        <mesh key={index} position={[-2.4 + index * 0.28, 1.1 + index * 0.08, 0.72 - index * 0.04]}>
          <boxGeometry args={[1.35, 0.02, 1.65]} />
          <meshBasicMaterial color="#f5ead8" transparent opacity={(active ? 0.12 : 0.045) - index * 0.014} />
        </mesh>
      ))}
    </group>
  )
}

function SchoolMemoryBleed({ active }: { active: boolean }) {
  const opacity = active ? 0.28 : 0.09

  return (
    <group position={[-2.65, 1.5, -2.74]}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Float key={index} speed={0.35 + index * 0.08} floatIntensity={0.035} rotationIntensity={0.02}>
          <mesh position={[index * 0.22 - 0.42, index * 0.08 - 0.2, 0.12 + index * 0.02]}>
            <boxGeometry args={[0.1, 0.72, 0.025]} />
            <meshBasicMaterial color="#cddcff" transparent opacity={opacity} />
          </mesh>
        </Float>
      ))}
      <mesh position={[0, -0.34, 0.14]}>
        <boxGeometry args={[1.34, 0.035, 0.025]} />
        <meshBasicMaterial color="#f5d59b" transparent opacity={active ? 0.34 : 0.12} />
      </mesh>
    </group>
  )
}

function PhoneDenialPulses({ active }: { active: boolean }) {
  const ringRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (!ringRef.current) {
      return
    }

    const scale = 1 + (Math.sin(clock.getElapsedTime() * 4) + 1) * (active ? 0.28 : 0.08)
    ringRef.current.scale.setScalar(scale)
  })

  return (
    <group ref={ringRef} position={[-0.55, 0.95, 0.62]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh>
        <torusGeometry args={[0.48, 0.008, 8, 56]} />
        <meshBasicMaterial color="#ffd08a" transparent opacity={active ? 0.44 : 0.1} />
      </mesh>
    </group>
  )
}

function RoomObjectEchoes({ active }: { active: boolean }) {
  return (
    <group>
      {Array.from({ length: 3 }).map((_, index) => (
        <mesh
          key={index}
          position={[-0.2 + index * 0.24, 0.72 + index * 0.08, 0.82 - index * 0.14]}
          rotation={[0, index * 0.2, 0]}
        >
          <boxGeometry args={[1.9, 0.05, 1.08]} />
          <meshBasicMaterial color="#ffd08a" transparent opacity={active ? 0.07 - index * 0.015 : 0.025} />
        </mesh>
      ))}
    </group>
  )
}

function CurtainJitter({ active }: { active: boolean }) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (!groupRef.current) {
      return
    }

    groupRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 5.2) * (active ? 0.018 : 0.004)
  })

  return (
    <group ref={groupRef} position={[1.26, 1.68, -2.96]}>
      <mesh position={[-1.42, 0, 0.08]}>
        <boxGeometry args={[0.18, 1.78, 0.035]} />
        <meshBasicMaterial color="#bb6570" transparent opacity={active ? 0.22 : 0.08} />
      </mesh>
      <mesh position={[1.42, 0, 0.08]}>
        <boxGeometry args={[0.18, 1.78, 0.035]} />
        <meshBasicMaterial color="#bb6570" transparent opacity={active ? 0.22 : 0.08} />
      </mesh>
    </group>
  )
}

function DeskPaperScatter({ active }: { active: boolean }) {
  return (
    <group position={[2.62, 0.9, -1.15]}>
      {Array.from({ length: 5 }).map((_, index) => (
        <mesh
          key={index}
          position={[index * 0.16 - 0.32, active ? 0.05 + index * 0.025 : 0, index * 0.07 - 0.12]}
          rotation={[0.05, index * 0.26, active ? 0.18 - index * 0.08 : 0.02]}
        >
          <boxGeometry args={[0.36, 0.012, 0.24]} />
          <meshBasicMaterial color="#f3ebde" transparent opacity={active ? 0.62 : 0.22} />
        </mesh>
      ))}
    </group>
  )
}

function DejaVuEchoes({ active }: { active: boolean }) {
  return (
    <group>
      {Array.from({ length: 3 }).map((_, index) => (
        <mesh key={index} position={[-0.52 + index * 0.18, 0.96 + index * 0.05, 0.58 - index * 0.05]}>
          <boxGeometry args={[0.22, 0.02, 0.42]} />
          <meshBasicMaterial color="#d7f1ff" transparent opacity={active ? 0.18 - index * 0.04 : 0.045} />
        </mesh>
      ))}
      {Array.from({ length: 3 }).map((_, index) => (
        <mesh key={`cup-${index}`} position={[0.3 + index * 0.16, 0.96, 0.9 - index * 0.08]}>
          <cylinderGeometry args={[0.06, 0.06, 0.18, 18]} />
          <meshBasicMaterial color="#f4ebdc" transparent opacity={active ? 0.18 - index * 0.035 : 0.04} />
        </mesh>
      ))}
    </group>
  )
}

function BossCallRingRepeat({ active }: { active: boolean }) {
  return (
    <group position={[-0.55, 0.96, 0.62]} rotation={[Math.PI / 2, 0, 0]}>
      {[0.28, 0.46, 0.64].map((radius, index) => (
        <mesh key={radius} position={[index * 0.02, index * 0.02, 0]}>
          <torusGeometry args={[radius, 0.006, 8, 52]} />
          <meshBasicMaterial color="#ffd08a" transparent opacity={active ? 0.32 - index * 0.08 : 0.06} />
        </mesh>
      ))}
    </group>
  )
}

function FamilyShadowTable({ active }: { active: boolean }) {
  return (
    <group position={[0, 0, 1.12]}>
      {[-1.4, 0, 1.4].map((x, index) => (
        <mesh key={x} position={[x, 0.46, -0.85 + index * 0.18]} rotation={[0, index % 2 === 0 ? 0.16 : -0.16, 0]}>
          <boxGeometry args={[0.52, 0.92, 0.08]} />
          <meshBasicMaterial color="#050403" transparent opacity={active ? 0.28 : 0.1} />
        </mesh>
      ))}
      <mesh position={[0, 0.68, 0]}>
        <boxGeometry args={[2.5, 0.025, 0.95]} />
        <meshBasicMaterial color="#130e0a" transparent opacity={active ? 0.26 : 0.08} />
      </mesh>
    </group>
  )
}

function HospitalClarity({ active }: { active: boolean }) {
  return (
    <group>
      <mesh position={[0, 2.82, -0.08]}>
        <boxGeometry args={[6.2, 0.035, 0.16]} />
        <meshBasicMaterial color="#eaffff" transparent opacity={active ? 0.62 : 0.16} />
      </mesh>
      {active && <Sparkles count={18} speed={0.22} size={1.8} opacity={0.22} color="#eaffff" scale={[4, 1.6, 3]} />}
    </group>
  )
}

function SealedRefusal() {
  return (
    <group>
      <mesh position={[0, 1.55, -2.78]}>
        <boxGeometry args={[0.025, 2.45, 0.04]} />
        <meshBasicMaterial color="#f3eee6" transparent opacity={0.7} />
      </mesh>
      <mesh position={[0, 1.55, -2.72]}>
        <boxGeometry args={[1.7, 0.012, 0.04]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.12} />
      </mesh>
    </group>
  )
}

function SixMonthLightCycle({ active }: { active: boolean }) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (!groupRef.current) {
      return
    }

    groupRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.22) * 0.22
  })

  return (
    <group ref={groupRef} position={[0, 0.055, 0]}>
      {Array.from({ length: 6 }).map((_, index) => (
        <mesh key={index} position={[index * 0.5 - 1.25, 0, 0.36 + index * 0.18]} rotation={[-Math.PI / 2, 0, 0.12]}>
          <planeGeometry args={[0.18, 1.8]} />
          <meshBasicMaterial color="#ffd28a" transparent opacity={active ? 0.12 : 0.055} />
        </mesh>
      ))}
    </group>
  )
}

function WhiteFlatStability() {
  return (
    <group position={[0, 0.06, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.2, 0.008, 8, 92]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.18} />
      </mesh>
      <pointLight position={[2.6, 2.4, -2]} color="#fff2d8" intensity={0.7} distance={7} />
    </group>
  )
}

function TwoWeekHallucination({ active }: { active: boolean }) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (!groupRef.current) {
      return
    }

    groupRef.current.position.x = Math.sin(clock.getElapsedTime() * 0.7) * (active ? 0.1 : 0.02)
  })

  return (
    <group ref={groupRef}>
      {Array.from({ length: 4 }).map((_, index) => (
        <mesh key={index} position={[-1 + index * 0.75, 1.2, -0.4 + index * 0.18]} rotation={[0, index * 0.1, 0]}>
          <boxGeometry args={[0.9, 1.55, 0.025]} />
          <meshBasicMaterial color="#f0d1ff" transparent opacity={active ? 0.12 - index * 0.018 : 0.025} />
        </mesh>
      ))}
    </group>
  )
}

function PeacefulSleep({ active }: { active: boolean }) {
  return (
    <group>
      <mesh position={[1.35, 1.55, -3.02]}>
        <planeGeometry args={[3.1, 1.5]} />
        <meshBasicMaterial color="#ffc06f" transparent opacity={active ? 0.3 : 0.16} />
      </mesh>
      <pointLight position={[1.4, 2.3, -2.7]} color="#ffc06f" intensity={active ? 1.45 : 0.72} distance={6.5} />
    </group>
  )
}
