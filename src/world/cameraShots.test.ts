import { describe, expect, it } from 'vitest'
import { getCameraShot, isManualOrbitPhase } from './cameraShots'

describe('cinematic camera shots', () => {
  it('keeps manual orbit only for exploration and settled recognition', () => {
    expect(isManualOrbitPhase('idle')).toBe(true)
    expect(isManualOrbitPhase('question')).toBe(false)
    expect(isManualOrbitPhase('answer')).toBe(false)
    expect(isManualOrbitPhase('shock')).toBe(false)
    expect(isManualOrbitPhase('continuation')).toBe(false)
    expect(isManualOrbitPhase('recognition-sweep')).toBe(false)
    expect(isManualOrbitPhase('olive-reveal')).toBe(false)
    expect(isManualOrbitPhase('olive-light')).toBe(false)
    expect(isManualOrbitPhase('recognition-settled')).toBe(true)
  })

  it('maps story phases to speaker and recognition-focused shots', () => {
    expect(getCameraShot('question')).toMatchObject({
      subject: 'questioner',
      dialogueDelayMs: 1450,
    })
    expect(getCameraShot('answer')).toMatchObject({
      subject: 'girl',
      dialogueDelayMs: 1400,
    })
    expect(getCameraShot('shock')).toMatchObject({
      subject: 'questioner',
      mood: 'shock',
    })
    expect(getCameraShot('continuation')).toMatchObject({
      subject: 'girl',
      mood: 'resolve',
    })
    expect(getCameraShot('recognition-sweep')).toMatchObject({
      subject: 'table',
      mood: 'recognition-sweep',
    })
    expect(getCameraShot('olive-reveal')).toMatchObject({
      subject: 'olive',
      mood: 'olive-reveal',
    })
    expect(getCameraShot('olive-light')).toMatchObject({
      subject: 'olive',
      mood: 'olive-light',
    })
  })
})
