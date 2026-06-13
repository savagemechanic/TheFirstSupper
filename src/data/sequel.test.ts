import { describe, expect, it } from 'vitest'
import { sequelEpisodes, sequelOrder } from './sequel'

describe('After the Light sequel model', () => {
  it('keeps the intended episode order with a missing third episode', () => {
    expect(sequelOrder).toEqual([
      'episode-one',
      'episode-two',
      'missing-episode',
      'episode-four',
    ])
    expect(sequelEpisodes.map((episode) => episode.title)).toEqual([
      'The Serviced Apartment',
      'The Savior Script',
      'The Missing Episode',
      'The House She Bought',
    ])
  })

  it('maps episode one to confusion, no sleep, no food, school visions, denial, hospital, and bipolar medication', () => {
    const episode = sequelEpisodes[0]
    const text = JSON.stringify(episode).toLowerCase()

    expect(episode.setting).toBe('A serviced apartment in Lagos')
    expect(episode.theme).toBe('complete confusion')
    expect(text).toContain('sleep')
    expect(text).toContain('food')
    expect(text).toContain('school')
    expect(text).toContain('lying')
    expect(text).toContain('bipolar')
    expect(text).toContain('medication')
  })

  it('gives episode one a cinematic serviced-apartment room with the girl and real objects', () => {
    const episode = sequelEpisodes[0]
    const objectIds = episode.room.objects.map((object) => object.id)

    expect(episode.room.kind).toBe('serviced-apartment')
    expect(episode.room.girlPose).toBe('restless')
    expect(objectIds).toEqual(expect.arrayContaining([
      'actual-bed',
      'center-table',
      'tv',
      'work-desk',
      'lagos-window',
      'curtains',
      'blinds',
      'untouched-food',
      'phone',
    ]))
    expect(episode.room.effects).toEqual(expect.arrayContaining([
      'insomnia-drift',
      'school-memory-bleed',
      'phone-denial-pulses',
    ]))
    expect(episode.room.cameraBeats.length).toBeGreaterThanOrEqual(4)
  })

  it('loops episode one automatically through chaotic girl actions in the room', () => {
    const episode = sequelEpisodes[0]
    const beatActions = Object.fromEntries(
      episode.beats.map((beat) => [beat.id, beat.girlAction]),
    )
    const sequencedObjectIds = episode.room.objects
      .filter((object) => object.beatId)
      .map((object) => object.id)

    expect(episode.playback).toBe('auto-chaos')
    expect(episode.playable).toBe(false)
    expect(episode.beats.every((beat) => typeof beat.holdMs === 'number')).toBe(true)
    expect(beatActions).toMatchObject({
      bed: 'restless-bed-loop',
      plate: 'rejects-food',
      school: 'turns-to-school-visions',
      phone: 'calls-for-clarity',
      window: 'checks-unfamiliar-lagos-window',
      desk: 'scatters-desk-search',
    })
    expect(sequencedObjectIds).toEqual(expect.arrayContaining([
      'actual-bed',
      'untouched-food',
      'tv',
      'phone',
      'lagos-window',
      'curtains',
      'blinds',
      'work-desk',
    ]))
    expect(episode.room.effects).toEqual(expect.arrayContaining([
      'room-object-echoes',
      'curtain-jitter',
      'desk-paper-scatter',
    ]))
  })

  it('maps episode two to the family savior script, deja vu, schizoaffective diagnosis, antipsychotics, and clarity', () => {
    const text = JSON.stringify(sequelEpisodes[1]).toLowerCase()

    expect(text).toContain('savior of her family')
    expect(text).toContain('poverty')
    expect(text).toContain('déjà vu')
    expect(text).toContain('schizoaffective')
    expect(text).toContain('antipsychotics')
    expect(text).toContain('clear')
  })

  it('loops episode two automatically through the deja vu phone call with Boss', () => {
    const episode = sequelEpisodes[1]
    const dejaVuBeat = episode.beats.find((beat) => beat.id === 'deja-vu')
    const phone = episode.room.objects.find((object) => object.id === 'phone')

    expect(episode.playback).toBe('auto-clarity')
    expect(episode.playable).toBe(false)
    expect(episode.beats.every((beat) => typeof beat.holdMs === 'number')).toBe(true)
    expect(dejaVuBeat?.girlAction).toBe('phone-call-boss')
    expect(dejaVuBeat?.call).toEqual({
      speaker: 'Boss',
      line: 'Stay with it. What repeated?',
    })
    expect(phone?.label).toBe('Phone to Boss')
    expect(phone?.beatId).toBe('deja-vu')
    expect(episode.room.effects).toEqual(expect.arrayContaining(['boss-call-ring-repeat']))
  })

  it('marks episode three as deliberately missing instead of treating it as revelation', () => {
    const missing = sequelEpisodes[2]

    expect(missing.id).toBe('missing-episode')
    expect(missing.playable).toBe(false)
    expect(missing.room.kind).toBe('sealed-hallway')
    expect(missing.finalLine).toContain('not every break belongs')
  })

  it('maps episode four to a white one-bedroom room-and-parlour flat with discipline, peaceful sleep, hallucination, and survival', () => {
    const episode = sequelEpisodes[3]
    const text = JSON.stringify(episode).toLowerCase()
    const objectIds = episode.room.objects.map((object) => object.id)

    expect(episode.playback).toBe('interactive')
    expect(episode.playable).toBe(true)
    expect(episode.setting).toContain('room and parlour')
    expect(text).toContain('house she bought')
    expect(text).toContain('gym five days a week')
    expect(text).toContain('the power of now')
    expect(text).toContain('tao te ching')
    expect(text).toContain('new testament')
    expect(text).toContain('slept peacefully')
    expect(text).toContain('two weeks')
    expect(text).toContain('survived')
    expect(episode.room.kind).toBe('white-room-and-parlour')
    expect(episode.room.palette).toBe('white-walls-white-doors')
    expect(episode.room.girlPose).toBe('sleeping-peacefully')
    expect(objectIds).toEqual(expect.arrayContaining([
      'house-keys',
      'gym-shoes',
      'meditation-mat',
      'power-of-now',
      'tao-te-ching',
      'new-testament',
      'off-tv',
      'actual-bed',
      'work-desk',
      'lagos-window',
      'curtains',
      'blinds',
      'white-bedroom-door',
      'white-parlour-door',
      'parlour-sofa',
    ]))
    expect(episode.room.effects).toEqual(expect.arrayContaining([
      'six-month-light-cycle',
      'white-flat-stability',
      'two-week-hallucination',
      'peaceful-sleep',
    ]))
  })
})
