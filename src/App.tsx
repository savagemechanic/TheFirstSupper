import { useEffect, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import './App.css'
import { exchange, type ExchangePhase, nextPhase } from './data/exchange'
import { DialoguePanel } from './ui/DialoguePanel'
import { SequelExperience } from './ui/SequelExperience'
import { FirstSupperScene } from './world/FirstSupperScene'
import { getCameraShot, isManualOrbitPhase } from './world/cameraShots'

function App() {
  const [phase, setPhase] = useState<ExchangePhase>('idle')
  const [dialoguePhase, setDialoguePhase] = useState<ExchangePhase | null>(null)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [isSequelActive, setIsSequelActive] = useState(false)
  const autoPhaseTimer = useRef<number | null>(null)
  const shotSettleTimer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (autoPhaseTimer.current !== null) {
        window.clearTimeout(autoPhaseTimer.current)
        autoPhaseTimer.current = null
      }

      if (shotSettleTimer.current !== null) {
        window.clearTimeout(shotSettleTimer.current)
        shotSettleTimer.current = null
      }
    }
  }, [])

  function beginPhase(nextExchangePhase: ExchangePhase) {
    clearAutoPhaseTimer()
    clearShotSettleTimer()

    setPhase(nextExchangePhase)

    if (isManualOrbitPhase(nextExchangePhase)) {
      setDialoguePhase(null)
      setIsTransitioning(false)
      return
    }

    setDialoguePhase(null)
    setIsTransitioning(true)
    scheduleShotSettledFallback(nextExchangePhase)
  }

  function handleQuestionerClick() {
    if (phase !== 'idle') {
      return
    }

    beginPhase('question')
  }

  function handleContinue() {
    if (isTransitioning || dialoguePhase === null || !isSpokenPhase(dialoguePhase)) {
      return
    }

    beginPhase(nextPhase(dialoguePhase))
  }

  function handleReset() {
    setIsSequelActive(false)
    beginPhase('idle')
  }

  function handleShotSettled(settledPhase: ExchangePhase) {
    clearShotSettleTimer()
    settlePhase(settledPhase)
  }

  function settlePhase(settledPhase: ExchangePhase) {
    setPhase(settledPhase)
    setIsTransitioning(false)
    setDialoguePhase(isSpokenPhase(settledPhase) ? settledPhase : null)

    if (settledPhase === 'shock') {
      schedulePhase('continuation', 1450)
    }

    if (settledPhase === 'recognition-sweep') {
      schedulePhase('olive-reveal', 950)
    }

    if (settledPhase === 'olive-reveal') {
      schedulePhase('olive-light', 420)
    }

    if (settledPhase === 'olive-light') {
      schedulePhase('recognition-settled', 2600)
    }
  }

  function schedulePhase(nextExchangePhase: ExchangePhase, delayMs: number) {
    clearAutoPhaseTimer()

    autoPhaseTimer.current = window.setTimeout(() => {
      autoPhaseTimer.current = null
      beginPhase(nextExchangePhase)
    }, delayMs)
  }

  function clearAutoPhaseTimer() {
    if (autoPhaseTimer.current === null) {
      return
    }

    window.clearTimeout(autoPhaseTimer.current)
    autoPhaseTimer.current = null
  }

  function scheduleShotSettledFallback(settledPhase: ExchangePhase) {
    const shot = getCameraShot(settledPhase)

    shotSettleTimer.current = window.setTimeout(() => {
      shotSettleTimer.current = null
      settlePhase(settledPhase)
    }, shot.durationMs + 180)
  }

  function clearShotSettleTimer() {
    if (shotSettleTimer.current === null) {
      return
    }

    window.clearTimeout(shotSettleTimer.current)
    shotSettleTimer.current = null
  }

  return (
    <main
      className={`experience phase-${phase}${isSequelActive ? ' experience--sequel' : ''}`}
      aria-label="The First Supper"
    >
      <FirstSupperScene
        phase={phase}
        isTransitioning={isTransitioning}
        onShotSettled={handleShotSettled}
        onQuestionerClick={handleQuestionerClick}
      />

      <div className="surface-vignette" aria-hidden="true" />

      <div className="experience-ui">
        {phase === 'idle' && (
          <button
            type="button"
            className="questioner-screen-target"
            aria-label={`Click ${exchange.questioner.name}`}
            onClick={handleQuestionerClick}
          >
            <span className="sr-only">Click {exchange.questioner.name}</span>
          </button>
        )}

        {phase === 'idle' && (
          <div className="idle-prompt" role="note">
            <p>Move around the characters.</p>
            <p>Drag to rotate the camera. Scroll or pinch to move closer. Click the questioner to ask the question.</p>
          </div>
        )}

        {phase === 'idle' && (
          <header className="scene-title">
            <p>Atmosphere Lounge, Lagos</p>
            <h1>The First Supper</h1>
          </header>
        )}

        <DialoguePanel
          phase={dialoguePhase}
          isTransitioning={isTransitioning}
          exchange={exchange}
          onContinue={handleContinue}
        />

        {phase === 'recognition-settled' && !isSequelActive && (
          <button
            type="button"
            className="after-light-button"
            onClick={() => setIsSequelActive(true)}
          >
            Enter after the light
          </button>
        )}

        <button type="button" className="reset-button" onClick={handleReset}>
          <RotateCcw aria-hidden="true" size={16} />
          Reset
        </button>
      </div>

      <SequelExperience active={isSequelActive} onReset={handleReset} />
    </main>
  )
}

function isSpokenPhase(phase: ExchangePhase) {
  return phase === 'question' || phase === 'answer' || phase === 'continuation'
}

export default App
