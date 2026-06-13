import { describe, expect, it } from 'vitest'
import { getSceneProgress } from './progression'

describe('scene progression', () => {
  it('maps exchange phases to shock and recognition intensity', () => {
    expect(getSceneProgress('idle')).toMatchObject({
      completion: 0,
      isFinale: false,
      shock: 0,
      recognition: 0,
    })

    expect(getSceneProgress('shock')).toMatchObject({
      isFinale: false,
      shock: 1,
      recognition: 0.34,
    })

    expect(getSceneProgress('recognition-sweep')).toMatchObject({
      isFinale: false,
      shock: 0,
      recognition: 0.78,
      oliveLight: 0,
    })

    expect(getSceneProgress('olive-reveal')).toMatchObject({
      isFinale: false,
      shock: 0,
      recognition: 0.88,
      oliveLight: 0,
    })

    expect(getSceneProgress('olive-light')).toMatchObject({
      isFinale: true,
      shock: 0,
      recognition: 1,
      oliveLight: 1,
    })

    expect(getSceneProgress('recognition-settled')).toMatchObject({
      completion: 1,
      isFinale: true,
      shock: 0,
      recognition: 1,
      oliveLight: 1,
    })
  })
})
