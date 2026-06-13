import type { SequelRoom } from '../../data/sequel'

type RoomShellProps = {
  room: SequelRoom
}

const cityLightPositions = [
  [-1.2, 0.22, -0.03],
  [-0.72, 0.46, -0.03],
  [-0.25, 0.3, -0.03],
  [0.18, 0.62, -0.03],
  [0.52, 0.2, -0.03],
  [0.88, 0.5, -0.03],
] as const

export function RoomShell({ room }: RoomShellProps) {
  if (room.kind === 'sealed-hallway') {
    return <SealedHallway />
  }

  if (room.kind === 'white-room-and-parlour') {
    return <WhiteRoomAndParlour />
  }

  const wallColor = room.kind === 'savior-room' ? '#1c292c' : '#202631'
  const floorColor = '#221b18'
  const ceilingColor = '#171b20'

  return (
    <group>
      <mesh receiveShadow position={[0, -0.04, 0]}>
        <boxGeometry args={[8.8, 0.08, 6.6]} />
        <meshStandardMaterial color={floorColor} roughness={0.72} />
      </mesh>
      <mesh receiveShadow position={[0, 1.62, -3.32]}>
        <boxGeometry args={[8.8, 3.24, 0.08]} />
        <meshStandardMaterial color={wallColor} roughness={0.78} />
      </mesh>
      <mesh receiveShadow position={[-4.42, 1.62, 0]}>
        <boxGeometry args={[0.08, 3.24, 6.6]} />
        <meshStandardMaterial color={wallColor} roughness={0.8} />
      </mesh>
      <mesh receiveShadow position={[4.42, 1.62, 0]}>
        <boxGeometry args={[0.08, 3.24, 6.6]} />
        <meshStandardMaterial color={wallColor} roughness={0.8} />
      </mesh>
      <mesh position={[0, 3.23, 0]}>
        <boxGeometry args={[8.8, 0.06, 6.6]} />
        <meshStandardMaterial color={ceilingColor} roughness={0.86} />
      </mesh>
      <mesh receiveShadow position={[0, 0.02, 0]}>
        <boxGeometry args={[8.9, 0.025, 0.025]} />
        <meshStandardMaterial color="#332921" roughness={0.58} />
      </mesh>
      <LagosOutside warm={false} />
    </group>
  )
}

function WhiteRoomAndParlour() {
  return (
    <group>
      <mesh receiveShadow position={[0, -0.04, 0]}>
        <boxGeometry args={[8.8, 0.08, 6.6]} />
        <meshStandardMaterial color="#e9e5dc" roughness={0.62} />
      </mesh>
      <mesh receiveShadow position={[0, 1.62, -3.32]}>
        <boxGeometry args={[8.8, 3.24, 0.08]} />
        <meshStandardMaterial color="#f7f4ec" roughness={0.72} />
      </mesh>
      <mesh receiveShadow position={[-4.42, 1.62, 0]}>
        <boxGeometry args={[0.08, 3.24, 6.6]} />
        <meshStandardMaterial color="#f4f1ea" roughness={0.74} />
      </mesh>
      <mesh receiveShadow position={[4.42, 1.62, 0]}>
        <boxGeometry args={[0.08, 3.24, 6.6]} />
        <meshStandardMaterial color="#f4f1ea" roughness={0.74} />
      </mesh>
      <mesh receiveShadow position={[3.12, 1.62, 1.5]}>
        <boxGeometry args={[0.08, 3.1, 3.4]} />
        <meshStandardMaterial color="#fbfaf6" roughness={0.72} />
      </mesh>
      <mesh position={[0, 3.23, 0]}>
        <boxGeometry args={[8.8, 0.06, 6.6]} />
        <meshStandardMaterial color="#ffffff" roughness={0.82} />
      </mesh>
      <mesh receiveShadow position={[0, 0.025, 0]}>
        <boxGeometry args={[8.8, 0.012, 6.6]} />
        <meshStandardMaterial color="#d8d2c8" roughness={0.54} />
      </mesh>
      {Array.from({ length: 7 }).map((_, index) => (
        <mesh key={`tile-x-${index}`} position={[-3.6 + index * 1.2, 0.04, 0]}>
          <boxGeometry args={[0.01, 0.01, 6.55]} />
          <meshBasicMaterial color="#c5beb2" transparent opacity={0.38} />
        </mesh>
      ))}
      {Array.from({ length: 5 }).map((_, index) => (
        <mesh key={`tile-z-${index}`} position={[0, 0.041, -2.6 + index * 1.3]}>
          <boxGeometry args={[8.75, 0.01, 0.01]} />
          <meshBasicMaterial color="#c5beb2" transparent opacity={0.38} />
        </mesh>
      ))}
      <LagosOutside warm />
      <pointLight position={[2.2, 2.7, -2.4]} color="#fff4dd" intensity={0.78} distance={7} />
    </group>
  )
}

function LagosOutside({ warm }: { warm: boolean }) {
  return (
    <group position={[1.26, 1.72, -3.42]}>
      <mesh>
        <boxGeometry args={[2.95, 1.45, 0.03]} />
        <meshBasicMaterial color={warm ? '#251915' : '#081220'} />
      </mesh>
      {cityLightPositions.map(([x, y, z], index) => (
        <mesh key={`${x}-${y}`} position={[x, y - 0.58, z]}>
          <boxGeometry args={[0.08 + (index % 2) * 0.08, 0.04, 0.02]} />
          <meshBasicMaterial color={warm ? '#ffc46c' : '#7fb3ff'} />
        </mesh>
      ))}
      <mesh position={[0.86, -0.38, 0]}>
        <boxGeometry args={[0.22, 0.78, 0.02]} />
        <meshBasicMaterial color={warm ? '#3f2d21' : '#101c2b'} />
      </mesh>
      <mesh position={[-0.68, -0.32, 0]}>
        <boxGeometry args={[0.28, 0.9, 0.02]} />
        <meshBasicMaterial color={warm ? '#32291f' : '#121a25'} />
      </mesh>
    </group>
  )
}

function SealedHallway() {
  return (
    <group>
      <mesh receiveShadow position={[0, -0.04, 0]}>
        <boxGeometry args={[3.4, 0.08, 7.4]} />
        <meshStandardMaterial color="#0d0d0d" roughness={0.9} />
      </mesh>
      <mesh receiveShadow position={[0, 1.62, -3.32]}>
        <boxGeometry args={[3.4, 3.24, 0.08]} />
        <meshStandardMaterial color="#080808" roughness={0.9} />
      </mesh>
      <mesh receiveShadow position={[-1.72, 1.62, 0]}>
        <boxGeometry args={[0.08, 3.24, 7.4]} />
        <meshStandardMaterial color="#050505" roughness={0.92} />
      </mesh>
      <mesh receiveShadow position={[1.72, 1.62, 0]}>
        <boxGeometry args={[0.08, 3.24, 7.4]} />
        <meshStandardMaterial color="#050505" roughness={0.92} />
      </mesh>
      <mesh position={[0, 3.23, 0]}>
        <boxGeometry args={[3.4, 0.06, 7.4]} />
        <meshStandardMaterial color="#030303" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.6, -3.14]}>
        <boxGeometry args={[1.26, 2.42, 0.12]} />
        <meshStandardMaterial color="#111111" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.6, -3.05]}>
        <boxGeometry args={[0.02, 2.2, 0.03]} />
        <meshBasicMaterial color="#e8e1d4" />
      </mesh>
      <pointLight position={[0, 2.2, -2.1]} color="#ffffff" intensity={0.9} distance={3.2} />
    </group>
  )
}
