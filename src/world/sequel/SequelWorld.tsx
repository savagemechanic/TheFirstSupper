import { Suspense, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { ContactShadows, OrbitControls, PerspectiveCamera, Preload } from '@react-three/drei'
import { sequelEpisodes, type SequelEpisodeId } from '../../data/sequel'
import { EpisodeEffects } from './EpisodeEffects'
import { RoomObjects } from './RoomObjects'
import { RoomShell } from './RoomShell'
import { SequelCameraRig } from './SequelCameraRig'
import { SequelGirl } from './SequelGirl'

type SequelWorldProps = {
  activeEpisodeId: SequelEpisodeId
  activeBeatId: string
  onBeatSelect: (beatId: string) => void
}

export function SequelWorld({
  activeEpisodeId,
  activeBeatId,
  onBeatSelect,
}: SequelWorldProps) {
  const episode = useMemo(
    () => sequelEpisodes.find((candidate) => candidate.id === activeEpisodeId) ?? sequelEpisodes[0],
    [activeEpisodeId],
  )
  const activeShot =
    episode.room.cameraBeats.find((shot) => shot.id === activeBeatId) ??
    episode.room.cameraBeats[0]
  const activeBeat = episode.beats.find((beat) => beat.id === activeBeatId) ?? episode.beats[0]
  const palette = getWorldPalette(episode.mode)

  return (
    <div className="sequel-canvas-frame" aria-label="Cinematic sequel canvas">
      <Canvas
        className="sequel-canvas"
        shadows
        dpr={[1, 2]}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
        style={{ width: '100%', height: '100%' }}
      >
        <color attach="background" args={[palette.background]} />
        <fog attach="fog" args={[palette.fog, 8, 22]} />
        <Suspense fallback={null}>
          <PerspectiveCamera makeDefault position={activeShot.position} fov={42} />
          <SequelCameraRig episode={episode} activeBeatId={activeBeatId} />
          <ambientLight intensity={palette.ambient} color={palette.ambientColor} />
          <directionalLight
            castShadow
            position={palette.keyPosition}
            intensity={palette.keyIntensity}
            color={palette.keyColor}
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          <pointLight position={[1.6, 2.4, -2.2]} intensity={1.05} color={palette.practicalColor} distance={7} />
          <RoomShell room={episode.room} />
          <RoomObjects
            episode={episode}
            activeBeatId={activeBeatId}
            onBeatSelect={onBeatSelect}
            interactive={episode.playback === 'interactive'}
          />
          <SequelGirl
            pose={episode.room.girlPose}
            roomKind={episode.room.kind}
            action={activeBeat?.girlAction}
          />
          <EpisodeEffects episode={episode} activeBeatId={activeBeatId} />
          <ContactShadows
            opacity={0.36}
            scale={10}
            blur={2.5}
            far={7}
            resolution={1024}
            position={[0, 0.02, 0]}
          />
          <OrbitControls
            enablePan={false}
            enableDamping
            dampingFactor={0.07}
            minDistance={3.4}
            maxDistance={8.8}
            minPolarAngle={Math.PI / 4.6}
            maxPolarAngle={Math.PI / 2.05}
            target={activeShot.target}
          />
          <EffectComposer enableNormalPass={false}>
            <Bloom intensity={palette.bloom} luminanceThreshold={0.28} mipmapBlur />
            <Vignette eskil={false} offset={0.22} darkness={palette.vignette} />
          </EffectComposer>
          <Preload all />
        </Suspense>
      </Canvas>
    </div>
  )
}

function getWorldPalette(mode: string) {
  switch (mode) {
    case 'apartment':
      return {
        background: '#080b10',
        fog: '#101722',
        ambient: 0.34,
        ambientColor: '#b8c6df',
        keyPosition: [-2.6, 4.2, 3.8] as [number, number, number],
        keyIntensity: 1.45,
        keyColor: '#f1c27d',
        practicalColor: '#87a6d6',
        bloom: 0.45,
        vignette: 0.62,
      }
    case 'savior':
      return {
        background: '#0b1012',
        fog: '#172025',
        ambient: 0.42,
        ambientColor: '#d1d9da',
        keyPosition: [3.6, 4.4, 3.2] as [number, number, number],
        keyIntensity: 1.35,
        keyColor: '#d8f2ff',
        practicalColor: '#d7e4ff',
        bloom: 0.54,
        vignette: 0.52,
      }
    case 'missing':
      return {
        background: '#050505',
        fog: '#050505',
        ambient: 0.2,
        ambientColor: '#c4c4c4',
        keyPosition: [0, 4.4, 3] as [number, number, number],
        keyIntensity: 0.72,
        keyColor: '#f1f1e6',
        practicalColor: '#ffffff',
        bloom: 0.28,
        vignette: 0.82,
      }
    default:
      return {
        background: '#f2efe8',
        fog: '#f4f0e8',
        ambient: 0.68,
        ambientColor: '#fff9ef',
        keyPosition: [3.8, 4.8, 2.4] as [number, number, number],
        keyIntensity: 1.45,
        keyColor: '#fff2d8',
        practicalColor: '#ffd391',
        bloom: 0.38,
        vignette: 0.24,
      }
  }
}
