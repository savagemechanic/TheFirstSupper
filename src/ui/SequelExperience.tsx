import { useEffect, useMemo, useState } from 'react'
import { sequelEpisodes } from '../data/sequel'
import { SequelWorld } from '../world/sequel/SequelWorld'

type SequelExperienceProps = {
  active: boolean
  onReset: () => void
}

export function SequelExperience({ active, onReset }: SequelExperienceProps) {
  const [episodeIndex, setEpisodeIndex] = useState(0)
  const [beatIndex, setBeatIndex] = useState(0)
  const episode = sequelEpisodes[episodeIndex]
  const activeBeat = episode.beats[beatIndex] ?? episode.beats[0]
  const canGoBack = episodeIndex > 0
  const canGoForward = episodeIndex < sequelEpisodes.length - 1
  const isAutoplay = episode.playback === 'auto-chaos' || episode.playback === 'auto-clarity'
  const isInteractive = episode.playback === 'interactive'
  const isMissingEpisode = episode.playback === 'missing'
  const showCue = !isMissingEpisode
  const activeHoldMs = activeBeat.holdMs ?? getDefaultHoldMs(episode.playback)
  const objectControls = useMemo(
    () => (isInteractive ? episode.room.objects.filter((object) => object.beatId) : []),
    [episode, isInteractive],
  )

  useEffect(() => {
    if (!active || !isAutoplay || episode.beats.length < 2) {
      return
    }

    const timeoutId = window.setTimeout(() => {
      setBeatIndex((currentIndex) => (currentIndex + 1) % episode.beats.length)
    }, activeHoldMs)

    return () => window.clearTimeout(timeoutId)
  }, [active, activeHoldMs, episode.beats.length, episode.id, isAutoplay])

  if (!active) {
    return null
  }

  function goToEpisode(nextIndex: number) {
    setEpisodeIndex(nextIndex)
    setBeatIndex(0)
  }

  function goToNextEpisode() {
    if (canGoForward) {
      goToEpisode(episodeIndex + 1)
    }
  }

  function selectBeat(beatId: string) {
    const nextIndex = episode.beats.findIndex((beat) => beat.id === beatId)

    if (nextIndex >= 0) {
      setBeatIndex(nextIndex)
    }
  }

  return (
    <section
      className={`sequel-experience sequel-experience--${episode.mode}`}
      aria-label="After The Light"
    >
      <SequelWorld
        activeEpisodeId={episode.id}
        activeBeatId={activeBeat.id}
        onBeatSelect={selectBeat}
      />

      <div className="sequel-overlay">
        <div className="sequel-heading">
          <p>After The Light</p>
          <h2>{episode.label}</h2>
          <h3>{episode.title}</h3>
        </div>

        <div className="sequel-status">
          <p>{episode.setting}</p>
          <p>{episode.theme}</p>
        </div>

        {showCue && (
          <p className="sequel-cue" aria-live="polite">
            {activeBeat.line}
          </p>
        )}

        {activeBeat.call && (
          <div className="sequel-call" aria-live="polite">
            <p>{activeBeat.call.speaker}</p>
            <p>{activeBeat.call.line}</p>
          </div>
        )}

        {isInteractive && (
          <div className="sequel-artifacts" aria-label={`${episode.title} objects`}>
            {objectControls.map((object) => (
              <button
                key={object.id}
                type="button"
                className={
                  object.beatId === activeBeat.id
                    ? 'sequel-artifact sequel-artifact--active'
                    : 'sequel-artifact'
                }
                onClick={() => object.beatId && selectBeat(object.beatId)}
              >
                {object.label}
              </button>
            ))}
          </div>
        )}

        {isMissingEpisode && (
          <div className="sequel-missing" role="note">
            <span aria-hidden="true" />
            <p>{episode.finalLine}</p>
          </div>
        )}

        <div className="sequel-controls">
          <button type="button" onClick={onReset}>
            Return to supper
          </button>
          <button type="button" onClick={() => goToEpisode(episodeIndex - 1)} disabled={!canGoBack}>
            Previous episode
          </button>
          <button type="button" onClick={goToNextEpisode} disabled={!canGoForward}>
            Next episode
          </button>
        </div>
      </div>
    </section>
  )
}

function getDefaultHoldMs(playback: string) {
  if (playback === 'auto-chaos') {
    return 3000
  }

  if (playback === 'auto-clarity') {
    return 4400
  }

  return 3600
}
