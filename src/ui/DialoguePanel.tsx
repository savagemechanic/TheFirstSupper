import { useEffect, useMemo, type CSSProperties } from 'react'
import type { ExchangePhase, FirstSupperExchange } from '../data/exchange'

type DialoguePanelProps = {
  phase: ExchangePhase | null
  isTransitioning: boolean
  exchange: FirstSupperExchange
  onContinue: () => void
  typingIntervalMs?: number
}

type SpokenLine = {
  line: string
  anchor: 'questioner' | 'girl'
}

const spokenPhases = new Set<ExchangePhase>(['question', 'answer', 'continuation'])

export function DialoguePanel({
  phase,
  isTransitioning,
  exchange,
  onContinue,
  typingIntervalMs = 24,
}: DialoguePanelProps) {
  const spokenLine = useMemo(
    () => getSpokenLine(phase, exchange),
    [exchange, phase],
  )

  if (isTransitioning || spokenLine === null || phase === null) {
    return null
  }

  return (
    <TypedSpokenLine
      key={`${phase}-${spokenLine.line}`}
      phase={phase}
      spokenLine={spokenLine}
      typingIntervalMs={typingIntervalMs}
      onContinue={onContinue}
    />
  )
}

function TypedSpokenLine({
  phase,
  spokenLine,
  typingIntervalMs,
  onContinue,
}: {
  phase: ExchangePhase
  spokenLine: SpokenLine
  typingIntervalMs: number
  onContinue: () => void
}) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Enter' && event.key !== ' ') {
        return
      }

      event.preventDefault()
      onContinue()
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onContinue])

  const typingDurationMs = spokenLine.line.length * typingIntervalMs

  return (
    <div
      className={`diegetic-line diegetic-line--${spokenLine.anchor} diegetic-line--${phase}`}
      data-testid="diegetic-line"
      aria-live="polite"
      style={{
        '--typing-speed': `${typingIntervalMs}ms`,
        '--typing-duration': `${typingDurationMs}ms`,
      } as CSSProperties}
    >
      <p className="diegetic-line__text">
        {Array.from(spokenLine.line).map((character, index) => (
          <span
            // The line is static data, so index keys preserve character order without churn.
            key={`${character}-${index}`}
            className="diegetic-line__char"
            style={{ '--char-index': index } as CSSProperties}
          >
            {character}
          </span>
        ))}
        <span className="diegetic-line__cursor" aria-hidden="true" />
      </p>
      <button
        type="button"
        className="diegetic-line__continue"
        onClick={onContinue}
      >
        Continue
      </button>
    </div>
  )
}

function getSpokenLine(
  phase: ExchangePhase | null,
  currentExchange: FirstSupperExchange,
): SpokenLine | null {
  if (phase === null || !spokenPhases.has(phase)) {
    return null
  }

  if (phase === 'question') {
    return {
      line: currentExchange.question,
      anchor: 'questioner',
    }
  }

  return {
    line: phase === 'answer' ? currentExchange.answer : currentExchange.continuation,
    anchor: 'girl',
  }
}
