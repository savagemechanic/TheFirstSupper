import type { SupperProgress } from './progression'

type DinnerTableProps = {
  progress: SupperProgress
}

export function DinnerTable({ progress }: DinnerTableProps) {
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, 0.88, 0]}>
        <boxGeometry args={[9.6, 0.24, 2.05]} />
        <meshStandardMaterial
          color={progress.isFinale ? '#6e3f25' : '#3c241b'}
          roughness={0.42}
          metalness={0.03}
        />
      </mesh>
      <mesh receiveShadow position={[0, 1.025, 0]}>
        <boxGeometry args={[9.35, 0.035, 0.34]} />
        <meshStandardMaterial
          color={progress.isFinale ? '#c87a48' : '#7a3d31'}
          emissive="#8d3f2e"
          emissiveIntensity={0.06 + progress.completion * 0.2}
          roughness={0.68}
        />
      </mesh>
      {[-4.35, 4.35].map((x) =>
        [-0.74, 0.74].map((z) => (
          <mesh key={`${x}-${z}`} castShadow receiveShadow position={[x, 0.44, z]}>
            <boxGeometry args={[0.2, 0.88, 0.2]} />
            <meshStandardMaterial color="#251712" roughness={0.55} />
          </mesh>
        )),
      )}
      {Array.from({ length: 10 }).map((_, index) => {
        const x = -4 + (index % 5) * 2
        const z = index < 5 ? -1.56 : 1.56

        return (
          <mesh key={index} castShadow receiveShadow position={[x, 0.44, z]}>
            <boxGeometry args={[0.78, 0.88, 0.18]} />
            <meshStandardMaterial color="#1f1b18" roughness={0.62} />
          </mesh>
        )
      })}
      <mesh castShadow receiveShadow position={[0, 0.44, 2.28]}>
        <boxGeometry args={[0.88, 0.88, 0.18]} />
        <meshStandardMaterial color="#241c17" roughness={0.62} />
      </mesh>
    </group>
  )
}
