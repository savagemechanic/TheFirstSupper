import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { ContactShadows, OrbitControls, PerspectiveCamera, Preload } from '@react-three/drei'
import type { ExchangePhase } from '../data/exchange'
import { isManualOrbitPhase } from './cameraShots'
import { CameraRig } from './CameraRig'
import { Characters } from './Characters'
import { DinnerTable } from './DinnerTable'
import { Lighting } from './Lighting'
import { RooftopRestaurant } from './RooftopRestaurant'
import { TableObjects } from './TableObjects'
import { TransformationEffects } from './TransformationEffects'
import { getSceneProgress } from './progression'

type FirstSupperSceneProps = {
  phase: ExchangePhase
  isTransitioning: boolean
  onShotSettled: (phase: ExchangePhase) => void
  onQuestionerClick: () => void
}

export function FirstSupperScene({
  phase,
  isTransitioning,
  onShotSettled,
  onQuestionerClick,
}: FirstSupperSceneProps) {
  const progress = getSceneProgress(phase)
  const manualOrbit = isManualOrbitPhase(phase)

  return (
    <div className="scene-canvas-frame">
      <Canvas
        className="first-supper-canvas"
        shadows
        dpr={[1, 2]}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
        style={{ width: '100%', height: '100%' }}
      >
        <color attach="background" args={[progress.isFinale ? '#e6a55f' : '#0f121a']} />
        <fog attach="fog" args={[progress.isFinale ? '#c98755' : '#111821', 12, 34]} />
        <Suspense fallback={null}>
          <PerspectiveCamera makeDefault position={[0, 4.25, 9.2]} fov={43} />
          <CameraRig
            progress={progress}
            isTransitioning={isTransitioning}
            onShotSettled={onShotSettled}
          />
          <Lighting progress={progress} />
          <RooftopRestaurant progress={progress} />
          <DinnerTable progress={progress} />
          <TableObjects progress={progress} />
          <Characters
            phase={phase}
            onQuestionerClick={onQuestionerClick}
          />
          <TransformationEffects progress={progress} />
          <ContactShadows
            opacity={0.38}
            scale={14}
            blur={2.8}
            far={8}
            resolution={1024}
            position={[0, 0.02, 0]}
          />
          <OrbitControls
            enabled={manualOrbit}
            enablePan={false}
            enableDamping
            dampingFactor={0.06}
            minDistance={6.2}
            maxDistance={12.5}
            minPolarAngle={Math.PI / 4.1}
            maxPolarAngle={Math.PI / 2.12}
            target={[0, 1.25, 0]}
            autoRotate={false}
          />
          <EffectComposer enableNormalPass={false}>
            <Bloom intensity={0.42 + progress.completion * 0.75} luminanceThreshold={0.28} mipmapBlur />
            <Vignette eskil={false} offset={0.18} darkness={0.58 - progress.completion * 0.2} />
          </EffectComposer>
          <Preload all />
        </Suspense>
      </Canvas>
    </div>
  )
}
