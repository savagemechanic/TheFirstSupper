import type { ExchangePhase } from '../data/exchange'

export type SupperProgress = {
  phase: ExchangePhase
  completion: number
  isFinale: boolean
  cityWitnessCount: number
  warmth: number
  dawn: number
  shock: number
  recognition: number
  oliveLight: number
}

const phaseCompletion: Record<ExchangePhase, number> = {
  idle: 0,
  question: 0.16,
  answer: 0.28,
  shock: 0.42,
  continuation: 0.72,
  'recognition-sweep': 0.82,
  'olive-reveal': 0.9,
  'olive-light': 0.96,
  'recognition-settled': 1,
}

const phaseRecognition: Record<ExchangePhase, number> = {
  idle: 0,
  question: 0.08,
  answer: 0.18,
  shock: 0.34,
  continuation: 0.62,
  'recognition-sweep': 0.78,
  'olive-reveal': 0.88,
  'olive-light': 1,
  'recognition-settled': 1,
}

const phaseOliveLight: Record<ExchangePhase, number> = {
  idle: 0,
  question: 0,
  answer: 0,
  shock: 0,
  continuation: 0,
  'recognition-sweep': 0,
  'olive-reveal': 0,
  'olive-light': 1,
  'recognition-settled': 1,
}

export function getSceneProgress(phase: ExchangePhase): SupperProgress {
  const completion = phaseCompletion[phase]
  const recognition = phaseRecognition[phase]
  const oliveLight = phaseOliveLight[phase]

  return {
    phase,
    completion,
    isFinale: phase === 'olive-light' || phase === 'recognition-settled',
    cityWitnessCount: Math.round(recognition * 10),
    warmth: 0.35 + completion * 0.65,
    dawn: oliveLight,
    shock: phase === 'shock' ? 1 : 0,
    recognition,
    oliveLight,
  }
}
