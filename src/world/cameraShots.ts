import type { ExchangePhase } from '../data/exchange'

export type CameraSubject = 'table' | 'questioner' | 'girl' | 'olive'
export type CameraMood =
  | 'explore'
  | 'question'
  | 'answer'
  | 'shock'
  | 'resolve'
  | 'recognition-sweep'
  | 'olive-reveal'
  | 'olive-light'

export type CameraShot = {
  phase: ExchangePhase
  subject: CameraSubject
  mood: CameraMood
  position: [number, number, number]
  target: [number, number, number]
  durationMs: number
  dialogueDelayMs: number
}

export const cameraShots: Record<ExchangePhase, CameraShot> = {
  idle: {
    phase: 'idle',
    subject: 'table',
    mood: 'explore',
    position: [0, 4.25, 9.2],
    target: [0, 1.25, 0],
    durationMs: 0,
    dialogueDelayMs: 0,
  },
  question: {
    phase: 'question',
    subject: 'questioner',
    mood: 'question',
    position: [-1.1, 1.72, 0.42],
    target: [-1.05, 1.22, -1.72],
    durationMs: 1700,
    dialogueDelayMs: 1450,
  },
  answer: {
    phase: 'answer',
    subject: 'girl',
    mood: 'answer',
    position: [0.1, 1.62, 0.92],
    target: [0, 1.2, 2.56],
    durationMs: 1600,
    dialogueDelayMs: 1400,
  },
  shock: {
    phase: 'shock',
    subject: 'questioner',
    mood: 'shock',
    position: [-1.24, 1.54, 0.12],
    target: [-1.05, 1.31, -1.76],
    durationMs: 1200,
    dialogueDelayMs: 950,
  },
  continuation: {
    phase: 'continuation',
    subject: 'girl',
    mood: 'resolve',
    position: [0.35, 1.5, 0.44],
    target: [0, 1.22, 2.58],
    durationMs: 1550,
    dialogueDelayMs: 1300,
  },
  'recognition-sweep': {
    phase: 'recognition-sweep',
    subject: 'table',
    mood: 'recognition-sweep',
    position: [-2.7, 2.08, 3.18],
    target: [0.58, 1.18, -0.06],
    durationMs: 2400,
    dialogueDelayMs: 0,
  },
  'olive-reveal': {
    phase: 'olive-reveal',
    subject: 'olive',
    mood: 'olive-reveal',
    position: [1.48, 1.72, 1.42],
    target: [4.72, 1.2, 0.08],
    durationMs: 2300,
    dialogueDelayMs: 0,
  },
  'olive-light': {
    phase: 'olive-light',
    subject: 'olive',
    mood: 'olive-light',
    position: [2.2, 1.75, 1.78],
    target: [4.72, 1.2, 0.08],
    durationMs: 950,
    dialogueDelayMs: 0,
  },
  'recognition-settled': {
    phase: 'recognition-settled',
    subject: 'olive',
    mood: 'olive-light',
    position: [2.2, 1.75, 1.78],
    target: [4.72, 1.2, 0.08],
    durationMs: 0,
    dialogueDelayMs: 0,
  },
}

export function getCameraShot(phase: ExchangePhase): CameraShot {
  return cameraShots[phase]
}

export function isManualOrbitPhase(phase: ExchangePhase): boolean {
  return phase === 'idle' || phase === 'recognition-settled'
}
