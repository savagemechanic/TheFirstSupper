export const phaseOrder = [
  'idle',
  'question',
  'answer',
  'shock',
  'continuation',
  'recognition-sweep',
  'olive-reveal',
  'olive-light',
  'recognition-settled',
] as const

export type ExchangePhase = (typeof phaseOrder)[number]

export type ExchangeFigure = {
  name: string
  role: string
  color: string
  accent: string
}

export type FirstSupperExchange = {
  questioner: ExchangeFigure
  olive: ExchangeFigure
  question: string
  answer: string
  continuation: string
  recognitionHint: string
}

export const exchange: FirstSupperExchange = {
  questioner: {
    name: 'The Questioner',
    role: 'the person who says the thing out loud',
    color: '#8f6f64',
    accent: '#f0b783',
  },
  olive: {
    name: 'Olive',
    role: 'the quiet recognition point at the table edge',
    color: '#66724e',
    accent: '#f6d58a',
  },
  question:
    'If your father is so rich, why didn’t you take all his money and just listen to what he says?',
  answer: 'He doesn’t have enough money to bitch me around.',
  continuation:
    'If my dad is a genius, which everybody says he is, and I’m his child, which makes me version 2 of a software, then that means technically, technically, I’m smarter than him.',
  recognitionHint: 'Recognition arrives as a starting point, not a conclusion.',
}

export function nextPhase(phase: ExchangePhase): ExchangePhase {
  const index = phaseOrder.indexOf(phase)
  return phaseOrder[Math.min(index + 1, phaseOrder.length - 1)]
}
