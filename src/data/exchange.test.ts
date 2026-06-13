import { describe, expect, it } from 'vitest'
import { exchange, nextPhase, phaseOrder } from './exchange'

const oldArchetypeNames = [
  ['Do', 'ubt'].join(''),
  ['Mem', 'ory'].join(''),
  ['Discip', 'line'].join(''),
  ['Beau', 'ty'].join(''),
  ['Ra', 'ge'].join(''),
  ['Tender', 'ness'].join(''),
  ['Ambi', 'tion'].join(''),
  ['Fe', 'ar'].join(''),
  ['Wit', 'ness'].join(''),
  ['Future', 'Self'].join(' '),
] as const

describe('focused First Supper exchange', () => {
  it('uses exactly one question and the requested answer text', () => {
    expect(exchange.question).toBe(
      'If your father is so rich, why didn’t you take all his money and just listen to what he says?',
    )
    expect(exchange.answer).toBe('He doesn’t have enough money to bitch me around.')
  })

  it('keeps the continuation line exact', () => {
    expect(exchange.continuation).toBe(
      'If my dad is a genius, which everybody says he is, and I’m his child, which makes me version 2 of a software, then that means technically, technically, I’m smarter than him.',
    )
  })

  it('names Olive as the recognition figure and ends in recognition', () => {
    expect(exchange.olive.name).toBe('Olive')
    expect(phaseOrder).toEqual([
      'idle',
      'question',
      'answer',
      'shock',
      'continuation',
      'recognition-sweep',
      'olive-reveal',
      'olive-light',
      'recognition-settled',
    ])
    expect(phaseOrder.at(-1)).toBe('recognition-settled')
  })

  it('advances through the linear phase sequence', () => {
    expect(nextPhase('idle')).toBe('question')
    expect(nextPhase('question')).toBe('answer')
    expect(nextPhase('answer')).toBe('shock')
    expect(nextPhase('shock')).toBe('continuation')
    expect(nextPhase('continuation')).toBe('recognition-sweep')
    expect(nextPhase('recognition-sweep')).toBe('olive-reveal')
    expect(nextPhase('olive-reveal')).toBe('olive-light')
    expect(nextPhase('olive-light')).toBe('recognition-settled')
    expect(nextPhase('recognition-settled')).toBe('recognition-settled')
  })

  it('does not keep old archetype names in the exchange model', () => {
    const serializedExchange = JSON.stringify(exchange).toLowerCase()

    for (const oldName of oldArchetypeNames) {
      expect(serializedExchange).not.toContain(oldName.toLowerCase())
    }
  })
})
