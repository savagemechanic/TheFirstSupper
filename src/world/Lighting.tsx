import type { SupperProgress } from './progression'

type LightingProps = {
  progress: SupperProgress
}

export function Lighting({ progress }: LightingProps) {
  const warmth = progress.warmth

  return (
    <>
      <ambientLight intensity={0.18 + progress.completion * 0.22} color="#b8d4ff" />
      <hemisphereLight
        args={['#476b8b', '#3d2619', 1.2 + progress.completion * 0.7]}
      />
      <directionalLight
        castShadow
        position={[-5, 8, 6]}
        intensity={1.25 + progress.dawn * 1.1}
        color={progress.isFinale ? '#ffd09b' : '#8fb5ff'}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
      />
      <pointLight position={[0, 3.3, 0]} intensity={2.2 + warmth} color="#ffc36e" distance={11} />
      <pointLight position={[-5.5, 2.6, -2.7]} intensity={0.9} color="#f5a36d" distance={8} />
      <pointLight position={[5.5, 2.6, -2.7]} intensity={0.9} color="#f5a36d" distance={8} />
    </>
  )
}
