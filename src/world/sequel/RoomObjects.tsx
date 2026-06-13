import { Float } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef, useState } from 'react'
import * as THREE from 'three'
import type { SequelEpisode, SequelRoomObject } from '../../data/sequel'

type RoomObjectsProps = {
  episode: SequelEpisode
  activeBeatId: string
  onBeatSelect: (beatId: string) => void
  interactive: boolean
}

export function RoomObjects({
  episode,
  activeBeatId,
  onBeatSelect,
  interactive,
}: RoomObjectsProps) {
  return (
    <group>
      {episode.room.objects.map((object) => (
        <InteractiveRoomObject
          key={object.id}
          object={object}
          active={object.beatId === activeBeatId}
          onBeatSelect={onBeatSelect}
          interactive={interactive}
        />
      ))}
    </group>
  )
}

function InteractiveRoomObject({
  object,
  active,
  onBeatSelect,
  interactive,
}: {
  object: SequelRoomObject
  active: boolean
  onBeatSelect: (beatId: string) => void
  interactive: boolean
}) {
  const [hovered, setHovered] = useState(false)
  const clickable = interactive && Boolean(object.beatId)
  const glow = active || hovered

  return (
    <group
      position={object.position}
      rotation={[0, object.rotationY ?? 0, 0]}
      scale={object.scale ?? [1, 1, 1]}
      onClick={(event) => {
        if (!clickable || !object.beatId) {
          return
        }

        event.stopPropagation()
        onBeatSelect(object.beatId)
      }}
      onPointerOver={(event) => {
        if (!clickable) {
          return
        }

        event.stopPropagation()
        setHovered(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setHovered(false)
        document.body.style.cursor = 'auto'
      }}
    >
      {clickable && (
        <mesh position={[0, 0.42, 0]}>
          <boxGeometry args={[1.5, 1.1, 1.5]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
      {glow && (
        <pointLight
          position={[0, 0.72, 0.12]}
          color={object.accent ?? '#ffd08a'}
          intensity={0.75}
          distance={2.4}
        />
      )}
      <ObjectMesh object={object} active={active} />
    </group>
  )
}

function ObjectMesh({
  object,
  active,
}: {
  object: SequelRoomObject
  active: boolean
}) {
  switch (object.kind) {
    case 'actual-bed':
      return <Bed active={active} />
    case 'center-table':
      return <CenterTable />
    case 'tv':
      return <Television active={active} />
    case 'off-tv':
      return <Television active={false} off />
    case 'work-desk':
      return <WorkDesk />
    case 'lagos-window':
      return <WindowFrame />
    case 'curtains':
      return <Curtains />
    case 'blinds':
      return <Blinds />
    case 'untouched-food':
      return <UntouchedFood active={active} />
    case 'phone':
      return <Phone active={active} />
    case 'hospital-light':
      return <HospitalLight active={active} />
    case 'medication':
      return <Medication active={active} />
    case 'mirror':
      return <Mirror active={active} />
    case 'empty-chair':
      return <Chair active={active} />
    case 'family-ledger':
      return <Ledger active={active} />
    case 'sealed-door':
      return <SealedDoor />
    case 'house-keys':
      return <Keys active={active} />
    case 'gym-shoes':
      return <GymShoes active={active} />
    case 'meditation-mat':
      return <MeditationMat active={active} />
    case 'book':
      return <Book active={active} accent={object.accent ?? '#d9b47a'} />
    case 'white-door':
      return <WhiteDoor active={active} />
    case 'parlour-sofa':
      return <ParlourSofa active={active} />
  }
}

function Bed({ active }: { active: boolean }) {
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, 0.18, 0]}>
        <boxGeometry args={[1.55, 0.36, 2.15]} />
        <meshStandardMaterial color="#2c211b" roughness={0.72} />
      </mesh>
      <mesh castShadow position={[0, 0.44, 0]}>
        <boxGeometry args={[1.45, 0.2, 2.02]} />
        <meshStandardMaterial color={active ? '#d9d3c8' : '#b9b1a4'} roughness={0.64} />
      </mesh>
      <mesh castShadow position={[-0.32, 0.62, -0.72]} rotation={[0.1, 0.12, 0.03]}>
        <boxGeometry args={[0.52, 0.15, 0.48]} />
        <meshStandardMaterial color="#eee5d4" roughness={0.82} />
      </mesh>
      <mesh castShadow position={[0.32, 0.62, -0.72]} rotation={[0.06, -0.12, -0.04]}>
        <boxGeometry args={[0.52, 0.15, 0.48]} />
        <meshStandardMaterial color="#e4dac7" roughness={0.82} />
      </mesh>
      <mesh castShadow position={[0.16, 0.67, 0.22]} rotation={[0.1, 0.18, 0.08]}>
        <boxGeometry args={[1.1, 0.05, 1.2]} />
        <meshStandardMaterial color="#f1e7d7" roughness={0.9} />
      </mesh>
    </group>
  )
}

function CenterTable() {
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, 0.34, 0]}>
        <boxGeometry args={[1.9, 0.16, 1.1]} />
        <meshStandardMaterial color="#5a3524" roughness={0.5} />
      </mesh>
      {[-0.78, 0.78].map((x) =>
        [-0.4, 0.4].map((z) => (
          <mesh key={`${x}-${z}`} castShadow position={[x, 0.05, z]}>
            <boxGeometry args={[0.08, 0.54, 0.08]} />
            <meshStandardMaterial color="#2b1912" roughness={0.66} />
          </mesh>
        )),
      )}
    </group>
  )
}

function Television({ active, off = false }: { active: boolean; off?: boolean }) {
  const materialRef = useRef<THREE.MeshStandardMaterial>(null)

  useFrame(({ clock }) => {
    if (!materialRef.current || off) {
      return
    }

    materialRef.current.emissiveIntensity = 0.25 + Math.sin(clock.getElapsedTime() * 8.4) * 0.08 + (active ? 0.3 : 0)
  })

  return (
    <group>
      <mesh castShadow>
        <boxGeometry args={[1.7, 0.9, 0.08]} />
        <meshStandardMaterial color="#0b0f14" roughness={0.32} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0, 0.046]}>
        <boxGeometry args={[1.5, 0.72, 0.02]} />
        <meshStandardMaterial
          ref={materialRef}
          color={off ? '#050505' : '#1a2a3c'}
          emissive={off ? '#000000' : '#8bbaff'}
          emissiveIntensity={off ? 0 : 0.28}
          roughness={0.18}
        />
      </mesh>
      {!off && (
        <>
          <mesh position={[-0.24, 0.08, 0.062]}>
            <boxGeometry args={[0.78, 0.025, 0.01]} />
            <meshBasicMaterial color="#d3e4ff" transparent opacity={0.34} />
          </mesh>
          <mesh position={[0.3, -0.18, 0.062]}>
            <boxGeometry args={[0.55, 0.025, 0.01]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.22} />
          </mesh>
        </>
      )}
    </group>
  )
}

function WorkDesk() {
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, 0.34, 0]}>
        <boxGeometry args={[1.55, 0.14, 0.72]} />
        <meshStandardMaterial color="#4c3324" roughness={0.56} />
      </mesh>
      <mesh castShadow position={[-0.28, 0.5, 0]}>
        <boxGeometry args={[0.46, 0.04, 0.34]} />
        <meshStandardMaterial color="#d7d2c8" roughness={0.72} />
      </mesh>
      <mesh castShadow position={[0.34, 0.54, -0.02]} rotation={[-0.54, 0, 0]}>
        <boxGeometry args={[0.48, 0.36, 0.035]} />
        <meshStandardMaterial color="#161a1f" emissive="#6d92b8" emissiveIntensity={0.12} roughness={0.42} />
      </mesh>
      <mesh position={[0.34, 0.72, -0.16]}>
        <boxGeometry args={[0.34, 0.015, 0.015]} />
        <meshBasicMaterial color="#dbe8ff" />
      </mesh>
    </group>
  )
}

function WindowFrame() {
  return (
    <group>
      <mesh>
        <boxGeometry args={[2.95, 1.48, 0.06]} />
        <meshStandardMaterial color="#101926" roughness={0.28} metalness={0.18} />
      </mesh>
      <mesh position={[0, 0, 0.04]}>
        <boxGeometry args={[2.66, 1.2, 0.025]} />
        <meshStandardMaterial color="#07101d" transparent opacity={0.46} roughness={0.08} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0, 0.08]}>
        <boxGeometry args={[0.03, 1.25, 0.03]} />
        <meshStandardMaterial color="#2a3850" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.08]}>
        <boxGeometry args={[2.7, 0.03, 0.03]} />
        <meshStandardMaterial color="#2a3850" roughness={0.4} />
      </mesh>
    </group>
  )
}

function Curtains() {
  return (
    <group>
      <mesh castShadow position={[-1.6, 0, 0.06]}>
        <boxGeometry args={[0.34, 1.7, 0.05]} />
        <meshStandardMaterial color="#5e2831" roughness={0.86} />
      </mesh>
      <mesh castShadow position={[1.6, 0, 0.06]}>
        <boxGeometry args={[0.34, 1.7, 0.05]} />
        <meshStandardMaterial color="#5e2831" roughness={0.86} />
      </mesh>
    </group>
  )
}

function Blinds() {
  return (
    <group>
      {Array.from({ length: 7 }).map((_, index) => (
        <mesh key={index} position={[0, 0.48 - index * 0.15, 0.09]}>
          <boxGeometry args={[2.48, 0.018, 0.025]} />
          <meshStandardMaterial color="#ddd1bd" roughness={0.62} />
        </mesh>
      ))}
    </group>
  )
}

function UntouchedFood({ active }: { active: boolean }) {
  return (
    <group>
      <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.28, 0.3, 0.04, 36]} />
        <meshStandardMaterial color="#f2eadc" roughness={0.52} />
      </mesh>
      <mesh castShadow position={[-0.04, 0.04, 0.03]}>
        <sphereGeometry args={[0.09, 16, 12]} />
        <meshStandardMaterial color={active ? '#c88956' : '#876047'} roughness={0.84} />
      </mesh>
      <mesh castShadow position={[0.09, 0.04, -0.03]}>
        <sphereGeometry args={[0.07, 16, 12]} />
        <meshStandardMaterial color="#d0b16f" roughness={0.84} />
      </mesh>
    </group>
  )
}

function Phone({ active }: { active: boolean }) {
  return (
    <Float speed={active ? 1.8 : 0.6} floatIntensity={active ? 0.035 : 0.006} rotationIntensity={0.01}>
      <mesh castShadow rotation={[0, 0.15, 0]}>
        <boxGeometry args={[0.22, 0.035, 0.42]} />
        <meshStandardMaterial
          color="#111111"
          emissive={active ? '#ffd08a' : '#2f2620'}
          emissiveIntensity={active ? 1.1 : 0.2}
          roughness={0.28}
        />
      </mesh>
      {active && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.36, 0.006, 8, 48]} />
          <meshBasicMaterial color="#ffd08a" transparent opacity={0.42} />
        </mesh>
      )}
    </Float>
  )
}

function HospitalLight({ active }: { active: boolean }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[5.8, 0.035, 0.12]} />
        <meshStandardMaterial
          color="#eaffff"
          emissive="#dfffff"
          emissiveIntensity={active ? 1.6 : 0.55}
          roughness={0.2}
        />
      </mesh>
      <pointLight position={[0, -0.15, 0]} color="#eaffff" intensity={active ? 1.4 : 0.45} distance={6} />
    </group>
  )
}

function Medication({ active }: { active: boolean }) {
  return (
    <group>
      <mesh castShadow position={[0, 0.07, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.18, 18]} />
        <meshStandardMaterial color="#edf2ff" roughness={0.45} transparent opacity={0.78} />
      </mesh>
      <mesh castShadow position={[0.16, 0.03, 0.08]} rotation={[0.2, 0.3, 1.4]}>
        <cylinderGeometry args={[0.035, 0.035, 0.12, 12]} />
        <meshStandardMaterial color={active ? '#c7d7ff' : '#aab6cc'} roughness={0.35} />
      </mesh>
      <mesh castShadow position={[-0.13, 0.025, -0.02]} rotation={[0.1, -0.2, 1.2]}>
        <cylinderGeometry args={[0.03, 0.03, 0.1, 12]} />
        <meshStandardMaterial color="#f2f5ff" roughness={0.35} />
      </mesh>
    </group>
  )
}

function Mirror({ active }: { active: boolean }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.08, 1.35, 0.88]} />
        <meshStandardMaterial color="#384350" metalness={0.7} roughness={0.14} />
      </mesh>
      {active && (
        <mesh position={[0.05, 0, 0]}>
          <boxGeometry args={[0.02, 1.2, 0.72]} />
          <meshBasicMaterial color="#d7f1ff" transparent opacity={0.26} />
        </mesh>
      )}
    </group>
  )
}

function Chair({ active }: { active: boolean }) {
  return (
    <group>
      <mesh castShadow position={[0, 0.32, 0]}>
        <boxGeometry args={[0.52, 0.12, 0.52]} />
        <meshStandardMaterial color={active ? '#2a1d17' : '#3c2c24'} roughness={0.72} />
      </mesh>
      <mesh castShadow position={[0, 0.76, -0.22]}>
        <boxGeometry args={[0.52, 0.74, 0.08]} />
        <meshStandardMaterial color="#2d201a" roughness={0.78} />
      </mesh>
    </group>
  )
}

function Ledger({ active }: { active: boolean }) {
  return (
    <group>
      <mesh castShadow>
        <boxGeometry args={[0.56, 0.05, 0.38]} />
        <meshStandardMaterial color={active ? '#d0b17a' : '#887053'} roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.031, 0]}>
        <boxGeometry args={[0.5, 0.01, 0.02]} />
        <meshBasicMaterial color="#2e2118" transparent opacity={0.52} />
      </mesh>
    </group>
  )
}

function SealedDoor() {
  return (
    <group>
      <mesh castShadow>
        <boxGeometry args={[1.24, 2.35, 0.16]} />
        <meshStandardMaterial color="#0e0e0e" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0, 0.09]}>
        <boxGeometry args={[0.02, 2.12, 0.04]} />
        <meshBasicMaterial color="#e7dfd2" />
      </mesh>
      <mesh position={[0.42, 0, 0.1]}>
        <sphereGeometry args={[0.04, 16, 12]} />
        <meshBasicMaterial color="#d8c08d" />
      </mesh>
    </group>
  )
}

function Keys({ active }: { active: boolean }) {
  return (
    <Float speed={active ? 1.2 : 0.4} floatIntensity={active ? 0.018 : 0.004}>
      <group>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.08, 0.012, 8, 24]} />
          <meshStandardMaterial color="#ffd186" metalness={0.72} roughness={0.22} />
        </mesh>
        <mesh position={[0.13, 0, 0]}>
          <boxGeometry args={[0.24, 0.018, 0.038]} />
          <meshStandardMaterial color="#ffd186" metalness={0.72} roughness={0.22} />
        </mesh>
      </group>
    </Float>
  )
}

function GymShoes({ active }: { active: boolean }) {
  return (
    <group>
      <mesh castShadow position={[-0.12, 0.06, 0]} rotation={[0, 0.14, 0]}>
        <boxGeometry args={[0.42, 0.12, 0.2]} />
        <meshStandardMaterial color={active ? '#dce6ff' : '#aeb8ce'} roughness={0.55} />
      </mesh>
      <mesh castShadow position={[0.18, 0.06, 0.1]} rotation={[0, -0.18, 0]}>
        <boxGeometry args={[0.42, 0.12, 0.2]} />
        <meshStandardMaterial color="#b6c5ea" roughness={0.55} />
      </mesh>
    </group>
  )
}

function MeditationMat({ active }: { active: boolean }) {
  return (
    <mesh receiveShadow rotation={[0, 0, 0]}>
      <boxGeometry args={[1.35, 0.025, 0.72]} />
      <meshStandardMaterial color={active ? '#8fa876' : '#657454'} roughness={0.8} />
    </mesh>
  )
}

function Book({ active, accent }: { active: boolean; accent: string }) {
  return (
    <mesh castShadow>
      <boxGeometry args={[0.34, 0.06, 0.48]} />
      <meshStandardMaterial
        color={accent}
        emissive={accent}
        emissiveIntensity={active ? 0.25 : 0.04}
        roughness={0.74}
      />
    </mesh>
  )
}

function WhiteDoor({ active }: { active: boolean }) {
  return (
    <group>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.92, 2.14, 0.08]} />
        <meshStandardMaterial
          color={active ? '#ffffff' : '#f6f4ef'}
          roughness={0.48}
          metalness={0.02}
        />
      </mesh>
      <mesh position={[0.34, 0, 0.055]}>
        <sphereGeometry args={[0.04, 16, 12]} />
        <meshStandardMaterial color="#d8c28c" metalness={0.58} roughness={0.26} />
      </mesh>
      <mesh position={[0, 0.7, 0.052]}>
        <boxGeometry args={[0.72, 0.018, 0.015]} />
        <meshBasicMaterial color="#ded9cf" />
      </mesh>
      <mesh position={[0, -0.2, 0.052]}>
        <boxGeometry args={[0.72, 0.018, 0.015]} />
        <meshBasicMaterial color="#ded9cf" />
      </mesh>
    </group>
  )
}

function ParlourSofa({ active }: { active: boolean }) {
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, 0.28, 0]}>
        <boxGeometry args={[1.65, 0.34, 0.66]} />
        <meshStandardMaterial color={active ? '#f1eee8' : '#d8d2c9'} roughness={0.78} />
      </mesh>
      <mesh castShadow position={[0, 0.68, -0.26]}>
        <boxGeometry args={[1.65, 0.72, 0.18]} />
        <meshStandardMaterial color="#e9e5dc" roughness={0.82} />
      </mesh>
      <mesh castShadow position={[-0.52, 0.55, 0.08]}>
        <boxGeometry args={[0.42, 0.16, 0.38]} />
        <meshStandardMaterial color="#ffffff" roughness={0.84} />
      </mesh>
      <mesh castShadow position={[0.52, 0.55, 0.08]}>
        <boxGeometry args={[0.42, 0.16, 0.38]} />
        <meshStandardMaterial color="#f4f1ea" roughness={0.84} />
      </mesh>
    </group>
  )
}
