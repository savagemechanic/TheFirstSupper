import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import type { SequelGirlAction, SequelGirlPose, SequelRoomKind } from '../../data/sequel'

type SequelGirlProps = {
  pose: SequelGirlPose
  roomKind: SequelRoomKind
  action?: SequelGirlAction
}

export function SequelGirl({ pose, roomKind, action }: SequelGirlProps) {
  if (pose === 'absent') {
    return null
  }

  if (action === 'meditation-stillness') {
    return <MeditatingGirl />
  }

  if (action === 'sleeping-peacefully' || (pose === 'sleeping-peacefully' && !action)) {
    return <SleepingGirl />
  }

  const transform = getGirlTransform(action, pose)
  const color = roomKind === 'white-room-and-parlour' ? '#d7d2c8' : '#61586a'

  return (
    <StandingGirl
      pose={pose === 'restless' ? 'restless' : 'searching'}
      action={action}
      position={transform.position}
      rotationY={transform.rotationY}
      dressColor={color}
    />
  )
}

function getGirlTransform(
  action: SequelGirlAction | undefined,
  pose: SequelGirlPose,
): { position: [number, number, number]; rotationY: number } {
  switch (action) {
    case 'restless-bed-loop':
      return { position: [-2.38, 0.04, 1.24], rotationY: 0.36 }
    case 'rejects-food':
      return { position: [-0.28, 0.04, 1.62], rotationY: -2.6 }
    case 'turns-to-school-visions':
      return { position: [-2.65, 0.04, -1.52], rotationY: -0.12 }
    case 'calls-for-clarity':
      return { position: [-0.58, 0.04, 1.02], rotationY: -2.8 }
    case 'checks-unfamiliar-lagos-window':
      return { position: [1.58, 0.04, -1.82], rotationY: 2.98 }
    case 'scatters-desk-search':
      return { position: [2.35, 0.04, -0.68], rotationY: -2.74 }
    case 'phone-call-boss':
      return { position: [-0.56, 0.04, 1], rotationY: -2.72 }
    case 'family-pressure-stillness':
      return { position: [0.82, 0.04, 1.34], rotationY: -0.44 }
    case 'gym-discipline':
      return { position: [-2.95, 0.04, 2.02], rotationY: -0.75 }
    case 'ownership-recognition':
      return { position: [0.72, 0.04, 1.12], rotationY: -2.45 }
    case 'book-focus':
      return { position: [2.3, 0.04, -0.8], rotationY: -2.82 }
    case 'hallucination-contained':
      return { position: [0.42, 0.04, 0.88], rotationY: -0.24 }
    default:
      return pose === 'searching'
        ? { position: [0.78, 0.04, 1.34], rotationY: -0.44 }
        : { position: [-2.38, 0.04, 1.28], rotationY: 0.36 }
  }
}

function StandingGirl({
  pose,
  action,
  position,
  rotationY,
  dressColor,
}: {
  pose: 'restless' | 'searching'
  action?: SequelGirlAction
  position: [number, number, number]
  rotationY: number
  dressColor: string
}) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (!groupRef.current) {
      return
    }

    const t = clock.getElapsedTime()
    const restless = pose === 'restless'
    const chaos =
      action === 'restless-bed-loop' ||
      action === 'rejects-food' ||
      action === 'turns-to-school-visions' ||
      action === 'scatters-desk-search'
    const phone = action === 'calls-for-clarity' || action === 'phone-call-boss'
    groupRef.current.rotation.y =
      rotationY + Math.sin(t * (chaos ? 2.2 : restless ? 1.4 : 0.55)) * (chaos ? 0.18 : restless ? 0.08 : 0.025)
    groupRef.current.position.x =
      position[0] + Math.sin(t * 1.5) * (chaos ? 0.055 : phone ? 0.018 : 0.006)
    groupRef.current.position.y = position[1] + Math.sin(t * (chaos ? 2.8 : 0.8)) * (chaos ? 0.024 : 0.006)
  })

  return (
    <group ref={groupRef} position={position} rotation={[0, rotationY, 0]}>
      <mesh castShadow position={[0, 0.66, 0]}>
        <capsuleGeometry args={[0.18, 0.64, 8, 18]} />
        <meshStandardMaterial color={dressColor} roughness={0.74} />
      </mesh>
      <mesh castShadow position={[0, 1.18, 0.02]}>
        <sphereGeometry args={[0.18, 28, 18]} />
        <meshStandardMaterial color="#8c604b" roughness={0.62} />
      </mesh>
      <mesh castShadow position={[0, 1.24, -0.04]}>
        <sphereGeometry args={[0.205, 22, 14]} />
        <meshStandardMaterial color="#17100d" roughness={0.82} />
      </mesh>
      <mesh position={[-0.06, 1.2, 0.18]}>
        <sphereGeometry args={[0.018, 8, 8]} />
        <meshBasicMaterial color="#130d0a" />
      </mesh>
      <mesh position={[0.06, 1.2, 0.18]}>
        <sphereGeometry args={[0.018, 8, 8]} />
        <meshBasicMaterial color="#130d0a" />
      </mesh>
      <mesh position={[0, 1.12, 0.19]} rotation={[Math.PI / 2, 0, 0]}>
        <boxGeometry args={[0.08, 0.012, 0.014]} />
        <meshBasicMaterial color="#24130e" />
      </mesh>
      <Arm side={-1} restless={pose === 'restless'} action={action} />
      <Arm side={1} restless={pose === 'restless'} action={action} />
      <Leg side={-1} />
      <Leg side={1} />
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.38, 0.01, 8, 36]} />
        <meshBasicMaterial color="#f1c37f" transparent opacity={pose === 'searching' ? 0.22 : 0.1} />
      </mesh>
    </group>
  )
}

function Arm({
  side,
  restless,
  action,
}: {
  side: -1 | 1
  restless: boolean
  action?: SequelGirlAction
}) {
  const phone = action === 'calls-for-clarity' || action === 'phone-call-boss'
  const reaching = action === 'rejects-food' || action === 'scatters-desk-search'
  const raised = phone && side === 1

  return (
    <mesh
      castShadow
      position={[side * 0.22, raised ? 0.95 : 0.76, raised ? 0.12 : restless ? 0.04 : 0.02]}
      rotation={[
        raised ? -0.95 : reaching ? 0.86 : restless ? 0.55 : 0.2,
        0,
        side * (raised ? 1.15 : reaching ? 0.76 : restless ? 0.58 : 0.32),
      ]}
    >
      <capsuleGeometry args={[0.045, 0.48, 6, 12]} />
      <meshStandardMaterial color="#8c604b" roughness={0.68} />
    </mesh>
  )
}

function Leg({ side }: { side: -1 | 1 }) {
  return (
    <mesh castShadow position={[side * 0.09, 0.24, 0]} rotation={[0.12, 0, side * 0.08]}>
      <capsuleGeometry args={[0.055, 0.46, 6, 12]} />
      <meshStandardMaterial color="#262226" roughness={0.74} />
    </mesh>
  )
}

function SleepingGirl() {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (!groupRef.current) {
      return
    }

    groupRef.current.position.y = 0.74 + Math.sin(clock.getElapsedTime() * 0.9) * 0.006
  })

  return (
    <group ref={groupRef} position={[-2.32, 0.74, 0.76]} rotation={[0, Math.PI / 2, 0]}>
      <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.17, 0.74, 8, 18]} />
        <meshStandardMaterial color="#75614d" roughness={0.78} />
      </mesh>
      <mesh castShadow position={[-0.52, 0.03, 0.02]}>
        <sphereGeometry args={[0.17, 26, 18]} />
        <meshStandardMaterial color="#8c604b" roughness={0.62} />
      </mesh>
      <mesh castShadow position={[-0.55, 0.08, -0.02]}>
        <sphereGeometry args={[0.19, 22, 14]} />
        <meshStandardMaterial color="#17100d" roughness={0.82} />
      </mesh>
      <mesh castShadow position={[0.14, 0.12, 0.02]} rotation={[0.04, 0.14, 0.02]}>
        <boxGeometry args={[0.9, 0.055, 0.42]} />
        <meshStandardMaterial color="#f1e7d7" roughness={0.9} transparent opacity={0.82} />
      </mesh>
      <pointLight position={[-0.45, 0.56, 0.26]} color="#ffd195" intensity={0.45} distance={2.4} />
    </group>
  )
}

function MeditatingGirl() {
  return (
    <group position={[1.18, 0.12, 1.92]} rotation={[0, -0.3, 0]}>
      <mesh castShadow position={[0, 0.32, 0]}>
        <sphereGeometry args={[0.22, 24, 16]} />
        <meshStandardMaterial color="#d7d2c8" roughness={0.78} />
      </mesh>
      <mesh castShadow position={[0, 0.76, 0.02]}>
        <sphereGeometry args={[0.17, 24, 16]} />
        <meshStandardMaterial color="#8c604b" roughness={0.62} />
      </mesh>
      <mesh castShadow position={[0, 0.82, -0.04]}>
        <sphereGeometry args={[0.19, 20, 14]} />
        <meshStandardMaterial color="#17100d" roughness={0.82} />
      </mesh>
      <mesh castShadow position={[-0.16, 0.18, 0.18]} rotation={[0.2, 0, 1.1]}>
        <capsuleGeometry args={[0.06, 0.38, 6, 12]} />
        <meshStandardMaterial color="#262226" roughness={0.74} />
      </mesh>
      <mesh castShadow position={[0.16, 0.18, 0.18]} rotation={[0.2, 0, -1.1]}>
        <capsuleGeometry args={[0.06, 0.38, 6, 12]} />
        <meshStandardMaterial color="#262226" roughness={0.74} />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.42, 0.01, 8, 40]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.26} />
      </mesh>
    </group>
  )
}
