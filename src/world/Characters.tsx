import { Float } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef, useState } from 'react'
import * as THREE from 'three'
import { exchange, type ExchangePhase } from '../data/exchange'

type CharactersProps = {
  phase: ExchangePhase
  onQuestionerClick: () => void
}

type FigureProps = {
  name: string
  position: [number, number, number]
  rotationY: number
  color: string
  accent: string
  recognition: number
  shock?: boolean
  clickable?: boolean
  gaze?: 'forward' | 'girl' | 'olive'
  emitRecognitionLight?: boolean
  onClick?: () => void
}

const silentWitnesses = [
  { name: 'Left Witness One', position: [-4.2, 0.42, -1.78] as [number, number, number], rotationY: 0, color: '#6c7288', accent: '#b6c1e1' },
  { name: 'Left Witness Two', position: [2.1, 0.42, -1.78] as [number, number, number], rotationY: 0, color: '#546b61', accent: '#a5c9b7' },
  { name: 'Right Witness One', position: [-3.05, 0.42, 1.78] as [number, number, number], rotationY: Math.PI, color: '#7a6558', accent: '#d8b38e' },
  { name: 'Right Witness Two', position: [2.3, 0.42, 1.78] as [number, number, number], rotationY: Math.PI, color: '#69709b', accent: '#b9c2ff' },
]

export function Characters({ phase, onQuestionerClick }: CharactersProps) {
  const recognition = getRecognitionAmount(phase)
  const tableRecognizes = isRecognitionPhase(phase)
  const oliveLight = phase === 'olive-light' || phase === 'recognition-settled'

  return (
    <group>
      <CentralGirl phase={phase} recognition={recognition} />
      <Figure
        name={exchange.questioner.name}
        position={[-1.05, 0.42, -1.78]}
        rotationY={0}
        color={exchange.questioner.color}
        accent={exchange.questioner.accent}
        recognition={recognition * 0.58}
        shock={phase === 'shock'}
        clickable={phase === 'idle'}
        gaze={phase === 'shock' ? 'girl' : 'forward'}
        onClick={onQuestionerClick}
      />
      <Figure
        name={exchange.olive.name}
        position={[4.75, 0.42, 0.05]}
        rotationY={-Math.PI / 2}
        color={exchange.olive.color}
        accent={exchange.olive.accent}
        recognition={phase === 'olive-reveal' || oliveLight ? 1 : recognition * 0.72}
        gaze="girl"
        emitRecognitionLight={oliveLight}
      />
      {silentWitnesses.map((witness, index) => (
        <Figure
          key={witness.name}
          name={witness.name}
          position={witness.position}
          rotationY={witness.rotationY}
          color={witness.color}
          accent={witness.accent}
          recognition={tableRecognizes ? 0.72 : recognition * 0.36}
          shock={phase === 'shock' && index % 2 === 0}
          gaze={phase === 'shock' || tableRecognizes ? 'girl' : 'forward'}
          emitRecognitionLight={phase === 'olive-light' || phase === 'recognition-settled'}
        />
      ))}
    </group>
  )
}

function getRecognitionAmount(phase: ExchangePhase) {
  switch (phase) {
    case 'idle':
      return 0
    case 'question':
      return 0.08
    case 'answer':
      return 0.18
    case 'shock':
      return 0.34
    case 'continuation':
      return 0.62
    case 'recognition-sweep':
      return 0.78
    case 'olive-reveal':
      return 0.88
    case 'olive-light':
    case 'recognition-settled':
      return 1
  }
}

function isRecognitionPhase(phase: ExchangePhase) {
  return (
    phase === 'recognition-sweep' ||
    phase === 'olive-reveal' ||
    phase === 'olive-light' ||
    phase === 'recognition-settled'
  )
}

function Figure({
  position,
  rotationY,
  color,
  accent,
  recognition,
  shock = false,
  clickable = false,
  gaze = 'forward',
  emitRecognitionLight = true,
  onClick,
}: FigureProps) {
  const groupRef = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)
  const glow = hovered ? 0.54 : recognition
  const gazeTurn = gaze === 'girl' ? 0.18 : gaze === 'olive' ? -0.28 : 0

  useFrame(({ clock }) => {
    if (!groupRef.current) {
      return
    }

    const breath = Math.sin(clock.getElapsedTime() * (shock ? 0.35 : 1.05) + position[0]) * 0.014
    groupRef.current.scale.y = 1 + breath
    groupRef.current.rotation.y = rotationY + gazeTurn + (shock ? Math.sin(clock.getElapsedTime() * 1.7) * 0.035 : 0)
  })

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(event) => {
        if (!clickable || !onClick) {
          return
        }

        event.stopPropagation()
        onClick()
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
        <mesh position={[0, 0.84, 0.02]}>
          <boxGeometry args={[1.9, 2.25, 1.7]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
      <mesh position={[0, 0.08, -0.12]} castShadow>
        <boxGeometry args={[0.62, 0.12, 0.5]} />
        <meshStandardMaterial color="#221b18" roughness={0.7} />
      </mesh>
      <Float speed={shock ? 0.2 : 0.78} floatIntensity={shock ? 0.008 : 0.03} rotationIntensity={0.012}>
        <mesh position={[0, 0.75, 0]} castShadow>
          <capsuleGeometry args={[0.2, 0.58, 8, 18]} />
          <meshStandardMaterial
            color={color}
            emissive={accent}
            emissiveIntensity={0.08 + glow * 0.68}
            roughness={0.68}
          />
        </mesh>
        <mesh position={[0, 1.28 + (shock ? 0.025 : 0), 0.03]} castShadow>
          <sphereGeometry args={[shock ? 0.19 : 0.18, 24, 18]} />
          <meshStandardMaterial
            color="#8d624d"
            emissive={accent}
            emissiveIntensity={0.04 + glow * 0.32}
            roughness={0.58}
          />
        </mesh>
        <mesh position={[-0.06, 1.31, 0.18]} scale={[shock ? 1.4 : 1, shock ? 1.4 : 1, 1]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshBasicMaterial color="#14100e" />
        </mesh>
        <mesh position={[0.06, 1.31, 0.18]} scale={[shock ? 1.4 : 1, shock ? 1.4 : 1, 1]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshBasicMaterial color="#14100e" />
        </mesh>
        <mesh position={[0, 1.22, 0.19]} rotation={[Math.PI / 2, 0, 0]}>
          {shock ? <torusGeometry args={[0.046, 0.008, 8, 20]} /> : <boxGeometry args={[0.08, 0.008, 0.01]} />}
          <meshBasicMaterial color={shock ? '#f5d0a0' : '#231410'} />
        </mesh>
        <mesh position={[0, 0.99, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.25, 0.012, 8, 34]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={0.12 + glow * 0.76}
          />
        </mesh>
      </Float>
      <mesh position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.46, 0.014, 8, 42]} />
        <meshBasicMaterial color={accent} transparent opacity={0.12 + glow * 0.34} />
      </mesh>
      {clickable && (
        <pointLight position={[0, 1.35, 0.35]} color={accent} intensity={0.55} distance={3.2} />
      )}
      {recognition > 0.6 && emitRecognitionLight && (
        <pointLight position={[0, 1.32, 0.28]} color={accent} intensity={recognition * 0.55} distance={3.8} />
      )}
    </group>
  )
}

function CentralGirl({
  phase,
  recognition,
}: {
  phase: ExchangePhase
  recognition: number
}) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (!groupRef.current) {
      return
    }

    const searching =
      phase === 'continuation' || phase === 'recognition-sweep'
        ? Math.sin(clock.getElapsedTime() * 0.9) * 0.16
        : 0
    const towardOlive =
      phase === 'olive-reveal' || phase === 'olive-light' || phase === 'recognition-settled'
        ? -0.46
        : 0
    groupRef.current.rotation.y = Math.PI + searching + towardOlive
  })

  return (
    <group ref={groupRef} position={[0, 0.42, 2.62]} rotation={[0, Math.PI, 0]}>
      <mesh position={[0, 0.08, -0.1]} castShadow>
        <boxGeometry args={[0.72, 0.14, 0.54]} />
        <meshStandardMaterial color="#211913" roughness={0.74} />
      </mesh>
      <Float speed={0.58} floatIntensity={0.022} rotationIntensity={0.01}>
        <mesh castShadow position={[0, 0.76, 0]}>
          <capsuleGeometry args={[0.18, 0.5, 8, 18]} />
          <meshStandardMaterial
            color="#f2c18f"
            emissive="#ffd28c"
            emissiveIntensity={0.08 + recognition * 0.62}
            roughness={0.54}
          />
        </mesh>
        <mesh castShadow position={[0, 1.25, 0.02]}>
          <sphereGeometry args={[0.17, 24, 18]} />
          <meshStandardMaterial
            color="#8a5d47"
            emissive="#ffcc88"
            emissiveIntensity={0.04 + recognition * 0.42}
            roughness={0.56}
          />
        </mesh>
        <mesh position={[-0.05, 1.27, 0.17]}>
          <sphereGeometry args={[0.017, 8, 8]} />
          <meshBasicMaterial color="#14100e" />
        </mesh>
        <mesh position={[0.05, 1.27, 0.17]}>
          <sphereGeometry args={[0.017, 8, 8]} />
          <meshBasicMaterial color="#14100e" />
        </mesh>
      </Float>
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.52, 0.018, 8, 48]} />
        <meshBasicMaterial color="#ffd28c" transparent opacity={0.12 + recognition * 0.5} />
      </mesh>
      <pointLight position={[0, 1.2, 0.4]} color="#ffd08b" intensity={0.2 + recognition * 1.4} distance={4.4} />
    </group>
  )
}
