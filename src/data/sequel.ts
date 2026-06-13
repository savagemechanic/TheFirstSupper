export const sequelOrder = [
  'episode-one',
  'episode-two',
  'missing-episode',
  'episode-four',
] as const

export type SequelEpisodeId = (typeof sequelOrder)[number]

export type SequelRoomKind =
  | 'serviced-apartment'
  | 'savior-room'
  | 'sealed-hallway'
  | 'white-room-and-parlour'

export type SequelGirlPose =
  | 'restless'
  | 'searching'
  | 'absent'
  | 'sleeping-peacefully'

export type SequelEffectId =
  | 'insomnia-drift'
  | 'school-memory-bleed'
  | 'phone-denial-pulses'
  | 'room-object-echoes'
  | 'curtain-jitter'
  | 'desk-paper-scatter'
  | 'deja-vu-echoes'
  | 'boss-call-ring-repeat'
  | 'family-shadow-table'
  | 'hospital-clarity'
  | 'sealed-refusal'
  | 'six-month-light-cycle'
  | 'white-flat-stability'
  | 'two-week-hallucination'
  | 'peaceful-sleep'

export type SequelObjectKind =
  | 'actual-bed'
  | 'center-table'
  | 'tv'
  | 'off-tv'
  | 'work-desk'
  | 'lagos-window'
  | 'curtains'
  | 'blinds'
  | 'untouched-food'
  | 'phone'
  | 'hospital-light'
  | 'medication'
  | 'mirror'
  | 'empty-chair'
  | 'family-ledger'
  | 'sealed-door'
  | 'house-keys'
  | 'gym-shoes'
  | 'meditation-mat'
  | 'book'
  | 'white-door'
  | 'parlour-sofa'

export type SequelGirlAction =
  | 'restless-bed-loop'
  | 'rejects-food'
  | 'turns-to-school-visions'
  | 'calls-for-clarity'
  | 'checks-unfamiliar-lagos-window'
  | 'scatters-desk-search'
  | 'phone-call-boss'
  | 'medicine-drift'
  | 'family-pressure-stillness'
  | 'hospital-stillness'
  | 'gym-discipline'
  | 'ownership-recognition'
  | 'meditation-stillness'
  | 'book-focus'
  | 'sleeping-peacefully'
  | 'hallucination-contained'

export type SequelCall = {
  speaker: string
  line: string
}

export type SequelPlaybackMode = 'auto-chaos' | 'auto-clarity' | 'missing' | 'interactive'

export type SequelRoomObject = {
  id: string
  label: string
  kind: SequelObjectKind
  position: [number, number, number]
  scale?: [number, number, number]
  rotationY?: number
  beatId?: string
  accent?: string
}

export type SequelCameraBeat = {
  id: string
  position: [number, number, number]
  target: [number, number, number]
  durationMs: number
}

export type SequelRoom = {
  kind: SequelRoomKind
  palette?: 'white-walls-white-doors'
  girlPose: SequelGirlPose
  objects: SequelRoomObject[]
  effects: SequelEffectId[]
  cameraBeats: SequelCameraBeat[]
}

export type SequelBeat = {
  id: string
  object: string
  line: string
  holdMs?: number
  girlAction?: SequelGirlAction
  call?: SequelCall
}

export type SequelEpisode = {
  id: SequelEpisodeId
  label: string
  title: string
  setting: string
  theme: string
  mode: 'apartment' | 'savior' | 'missing' | 'house'
  playback: SequelPlaybackMode
  playable: boolean
  room: SequelRoom
  beats: SequelBeat[]
  finalLine: string
}

const apartmentObjects: SequelRoomObject[] = [
  {
    id: 'actual-bed',
    label: 'Actual bed',
    kind: 'actual-bed',
    position: [-2.55, 0.38, 0.72],
    scale: [1.18, 1, 1],
    rotationY: Math.PI / 2,
    beatId: 'bed',
  },
  {
    id: 'center-table',
    label: 'Center table',
    kind: 'center-table',
    position: [0.08, 0.42, 0.82],
    scale: [1.08, 1, 0.92],
  },
  {
    id: 'tv',
    label: 'TV',
    kind: 'tv',
    position: [-2.65, 1.52, -2.82],
    scale: [1, 1, 1],
    beatId: 'school',
  },
  {
    id: 'work-desk',
    label: 'Work desk',
    kind: 'work-desk',
    position: [2.62, 0.46, -1.15],
    scale: [1, 1, 1],
    beatId: 'desk',
  },
  {
    id: 'lagos-window',
    label: 'Lagos window',
    kind: 'lagos-window',
    position: [1.26, 1.72, -3.06],
    scale: [1.28, 1, 1],
    beatId: 'window',
  },
  {
    id: 'curtains',
    label: 'Curtains',
    kind: 'curtains',
    position: [1.26, 1.68, -3.02],
    scale: [1.18, 1, 1],
    beatId: 'window',
  },
  {
    id: 'blinds',
    label: 'Blinds',
    kind: 'blinds',
    position: [1.26, 1.76, -3],
    scale: [1.18, 1, 1],
    beatId: 'window',
  },
  {
    id: 'untouched-food',
    label: 'Untouched food',
    kind: 'untouched-food',
    position: [0.08, 0.88, 0.82],
    scale: [1, 1, 1],
    beatId: 'plate',
  },
  {
    id: 'phone',
    label: 'Phone',
    kind: 'phone',
    position: [-0.55, 0.91, 0.62],
    beatId: 'phone',
    accent: '#ffd08a',
  },
  {
    id: 'hospital-light',
    label: 'Fluorescent corridor',
    kind: 'hospital-light',
    position: [0, 2.86, -0.1],
    scale: [1.2, 1, 1],
    beatId: 'hospital',
  },
]

const saviorObjects: SequelRoomObject[] = [
  ...apartmentObjects.map((object) => ({
    ...object,
    label: object.id === 'phone' ? 'Phone to Boss' : object.label,
    beatId:
      object.id === 'phone'
        ? 'deja-vu'
        : object.id === 'hospital-light'
          ? 'second-hospital'
          : object.id === 'work-desk'
            ? 'quiet-brain'
            : object.beatId,
  })),
  {
    id: 'medication',
    label: 'Open bottle',
    kind: 'medication',
    position: [-0.16, 0.96, 0.52],
    beatId: 'off-medication',
    accent: '#c9d7ff',
  },
  {
    id: 'empty-chair',
    label: 'Family chair',
    kind: 'empty-chair',
    position: [2.2, 0.5, 1.45],
    rotationY: -0.45,
    beatId: 'family-table',
  },
  {
    id: 'family-ledger',
    label: 'Family ledger',
    kind: 'family-ledger',
    position: [0.48, 0.94, 0.92],
    beatId: 'family-table',
  },
  {
    id: 'mirror',
    label: 'Repeating glass',
    kind: 'mirror',
    position: [-3.85, 1.6, -0.9],
    rotationY: Math.PI / 2,
    beatId: 'deja-vu',
  },
]

const houseObjects: SequelRoomObject[] = [
  {
    id: 'actual-bed',
    label: 'Actual bed',
    kind: 'actual-bed',
    position: [-3.08, 0.38, 0.8],
    scale: [0.95, 1, 0.92],
    rotationY: Math.PI / 2,
    beatId: 'sleep',
  },
  {
    id: 'center-table',
    label: 'Center table',
    kind: 'center-table',
    position: [0.2, 0.42, 0.74],
  },
  {
    id: 'off-tv',
    label: 'Off TV',
    kind: 'off-tv',
    position: [-2.2, 1.36, -2.88],
  },
  {
    id: 'work-desk',
    label: 'Work desk',
    kind: 'work-desk',
    position: [2.72, 0.46, -1.34],
  },
  {
    id: 'lagos-window',
    label: 'Lagos window',
    kind: 'lagos-window',
    position: [1.26, 1.72, -3.06],
    scale: [1.32, 1, 1],
  },
  {
    id: 'curtains',
    label: 'Curtains',
    kind: 'curtains',
    position: [1.26, 1.68, -3.02],
    scale: [1.18, 1, 1],
  },
  {
    id: 'blinds',
    label: 'Blinds',
    kind: 'blinds',
    position: [1.26, 1.76, -3],
    scale: [1.18, 1, 1],
  },
  {
    id: 'house-keys',
    label: 'House keys',
    kind: 'house-keys',
    position: [0.42, 0.93, 0.72],
    beatId: 'keys',
    accent: '#ffd07f',
  },
  {
    id: 'gym-shoes',
    label: 'Gym shoes',
    kind: 'gym-shoes',
    position: [-3.35, 0.18, 2.38],
    beatId: 'gym',
  },
  {
    id: 'meditation-mat',
    label: 'Meditation mat',
    kind: 'meditation-mat',
    position: [1.18, 0.04, 1.92],
    beatId: 'rituals',
  },
  {
    id: 'power-of-now',
    label: 'The Power of Now',
    kind: 'book',
    position: [2.36, 0.91, -1.34],
    beatId: 'books',
    accent: '#d9b47a',
  },
  {
    id: 'tao-te-ching',
    label: 'Tao Te Ching',
    kind: 'book',
    position: [2.56, 0.94, -1.34],
    beatId: 'books',
    accent: '#9fbba3',
  },
  {
    id: 'new-testament',
    label: 'New Testament',
    kind: 'book',
    position: [2.76, 0.97, -1.34],
    beatId: 'books',
    accent: '#c9d4f1',
  },
  {
    id: 'white-bedroom-door',
    label: 'White bedroom door',
    kind: 'white-door',
    position: [3.1, 1.22, 0.08],
    rotationY: -Math.PI / 2,
  },
  {
    id: 'white-parlour-door',
    label: 'White parlour door',
    kind: 'white-door',
    position: [-4.03, 1.22, 2.24],
    rotationY: Math.PI / 2,
  },
  {
    id: 'parlour-sofa',
    label: 'Parlour sofa',
    kind: 'parlour-sofa',
    position: [-1.2, 0.38, 2.42],
  },
]

export const sequelEpisodes: SequelEpisode[] = [
  {
    id: 'episode-one',
    label: 'Episode One',
    title: 'The Serviced Apartment',
    setting: 'A serviced apartment in Lagos',
    theme: 'complete confusion',
    mode: 'apartment',
    playback: 'auto-chaos',
    playable: false,
    room: {
      kind: 'serviced-apartment',
      girlPose: 'restless',
      objects: apartmentObjects,
      effects: [
        'insomnia-drift',
        'school-memory-bleed',
        'phone-denial-pulses',
        'room-object-echoes',
        'curtain-jitter',
        'desk-paper-scatter',
      ],
      cameraBeats: [
        { id: 'bed', position: [-3.45, 2.08, 3.05], target: [-2.4, 0.75, 0.62], durationMs: 1800 },
        { id: 'plate', position: [1.1, 2.2, 4.1], target: [0.08, 0.85, 0.82], durationMs: 1500 },
        { id: 'school', position: [-3.8, 2.3, 2.3], target: [-2.4, 1.45, -2.75], durationMs: 1700 },
        { id: 'window', position: [2.85, 2.12, 2.75], target: [1.26, 1.7, -3.04], durationMs: 1600 },
        { id: 'desk', position: [3.7, 1.92, 2.45], target: [2.62, 0.78, -1.15], durationMs: 1500 },
        { id: 'phone', position: [-2.2, 2, 3.35], target: [-0.55, 0.92, 0.62], durationMs: 1400 },
        { id: 'hospital', position: [0.1, 2.6, 4.8], target: [0, 2.1, -0.1], durationMs: 1700 },
      ],
    },
    beats: [
      {
        id: 'bed',
        object: 'Actual bed',
        line: 'Sleep leaves first. The bed becomes proof that the night happened without her.',
        holdMs: 4000,
        girlAction: 'restless-bed-loop',
      },
      {
        id: 'plate',
        object: 'Untouched food',
        line: 'Food stays on the table until appetite becomes another language she cannot speak.',
        holdMs: 2400,
        girlAction: 'rejects-food',
      },
      {
        id: 'school',
        object: 'TV and school visions',
        line: 'Previous schools keep playing in her head. Every face feels like it knows her from somewhere.',
        holdMs: 3200,
        girlAction: 'turns-to-school-visions',
      },
      {
        id: 'window',
        object: 'Window, curtains, blinds',
        line: 'Lagos stays outside the glass, but her reflection keeps returning as someone from school.',
        holdMs: 2100,
        girlAction: 'checks-unfamiliar-lagos-window',
      },
      {
        id: 'desk',
        object: 'Work desk',
        line: 'The desk becomes a search field. Papers move. The laptop glow asks for an answer and gives none.',
        holdMs: 1900,
        girlAction: 'scatters-desk-search',
      },
      {
        id: 'phone',
        object: 'Phone',
        line: 'She calls everyone for clarity. Her mother says she is lying. Her father says she is lying.',
        holdMs: 2800,
        girlAction: 'calls-for-clarity',
      },
      {
        id: 'hospital',
        object: 'Fluorescent corridor',
        line: 'Someone takes her to a psychiatric hospital. The room becomes cold. They call it bipolar and hand her medication.',
        holdMs: 4200,
        girlAction: 'hospital-stillness',
      },
    ],
    finalLine: 'The phone goes silent. The room is not clearer, only quieter.',
  },
  {
    id: 'episode-two',
    label: 'Episode Two',
    title: 'The Savior Script',
    setting: 'A clearer room with family pressure bleeding through the walls',
    theme: 'partial clarity',
    mode: 'savior',
    playback: 'auto-clarity',
    playable: false,
    room: {
      kind: 'savior-room',
      girlPose: 'searching',
      objects: saviorObjects,
      effects: ['deja-vu-echoes', 'boss-call-ring-repeat', 'family-shadow-table', 'hospital-clarity'],
      cameraBeats: [
        { id: 'deja-vu', position: [-3.4, 2.05, 3.4], target: [-0.3, 1, 0.6], durationMs: 1600 },
        { id: 'off-medication', position: [0.8, 2.2, 3.7], target: [-0.16, 0.96, 0.52], durationMs: 1400 },
        { id: 'family-table', position: [3.2, 2.4, 3.3], target: [0.8, 0.9, 1.1], durationMs: 1800 },
        { id: 'second-hospital', position: [0.2, 2.7, 4.6], target: [0, 2.12, -0.1], durationMs: 1600 },
        { id: 'quiet-brain', position: [4.2, 2.15, 3.25], target: [0, 1.08, 0.55], durationMs: 1500 },
      ],
    },
    beats: [
      {
        id: 'deja-vu',
        object: 'Repeating glass',
        line: 'Do you get déjà vu? she asks, because the room has already happened and still refuses to explain itself.',
        holdMs: 4600,
        girlAction: 'phone-call-boss',
        call: {
          speaker: 'Boss',
          line: 'Stay with it. What repeated?',
        },
      },
      {
        id: 'off-medication',
        object: 'Open bottle',
        line: 'She goes off medication and the world sharpens in the wrong places.',
        holdMs: 3600,
        girlAction: 'medicine-drift',
      },
      {
        id: 'family-table',
        object: 'Family table',
        line: 'The sentence underneath everything appears: she was created to be the savior of her family, to save them from poverty.',
        holdMs: 4800,
        girlAction: 'family-pressure-stillness',
      },
      {
        id: 'second-hospital',
        object: 'Second hospital',
        line: 'She explains again. They call it schizoaffective and put her on antipsychotics.',
        holdMs: 4200,
        girlAction: 'hospital-stillness',
      },
      {
        id: 'quiet-brain',
        object: 'Quiet room',
        line: 'Immediately, her brain relaxes. The picture does not become easy, but it becomes clear.',
        holdMs: 5200,
        girlAction: 'hospital-stillness',
      },
    ],
    finalLine: 'The savior script remains visible, but now it is outside her body.',
  },
  {
    id: 'missing-episode',
    label: 'Missing Episode',
    title: 'The Missing Episode',
    setting: 'A sealed hallway where the third door refuses to open',
    theme: 'discernment',
    mode: 'missing',
    playback: 'missing',
    playable: false,
    room: {
      kind: 'sealed-hallway',
      girlPose: 'absent',
      objects: [
        {
          id: 'sealed-door',
          label: 'Sealed door',
          kind: 'sealed-door',
          position: [0, 1.34, -2.92],
          scale: [1, 1, 1],
        },
      ],
      effects: ['sealed-refusal'],
      cameraBeats: [
        { id: 'locked-door', position: [0, 1.75, 4.8], target: [0, 1.25, -2.7], durationMs: 1800 },
      ],
    },
    beats: [
      {
        id: 'locked-door',
        object: 'Locked door',
        line: 'This door is not a revelation. It is a refusal.',
      },
    ],
    finalLine: 'not every break belongs to the story.',
  },
  {
    id: 'episode-four',
    label: 'Episode Four',
    title: 'The House She Bought',
    setting: 'A room and parlour one-bedroom flat she bought for herself',
    theme: 'white walls, white doors, survival inside ownership',
    mode: 'house',
    playback: 'interactive',
    playable: true,
    room: {
      kind: 'white-room-and-parlour',
      palette: 'white-walls-white-doors',
      girlPose: 'sleeping-peacefully',
      objects: houseObjects,
      effects: [
        'six-month-light-cycle',
        'white-flat-stability',
        'two-week-hallucination',
        'peaceful-sleep',
      ],
      cameraBeats: [
        { id: 'gym', position: [1.35, 2.42, 4.72], target: [0, 0.88, 0.34], durationMs: 1500 },
        { id: 'keys', position: [1.8, 1.95, 3.8], target: [0.42, 0.93, 0.72], durationMs: 1450 },
        { id: 'rituals', position: [3.35, 2.1, 3.4], target: [1.1, 0.1, 1.9], durationMs: 1600 },
        { id: 'books', position: [3.55, 2.2, 1.8], target: [2.56, 0.94, -1.34], durationMs: 1600 },
        { id: 'sleep', position: [-3.55, 2.05, 2.5], target: [-2.35, 0.78, 0.74], durationMs: 1800 },
        { id: 'two-weeks', position: [0.2, 2.5, 5.1], target: [0, 1.2, 0.1], durationMs: 1700 },
      ],
    },
    beats: [
      {
        id: 'gym',
        object: 'Gym shoes',
        line: 'For six months, she goes to the gym five days a week and does not miss a day.',
        girlAction: 'gym-discipline',
      },
      {
        id: 'keys',
        object: 'House keys',
        line: 'This time the episode happens inside the house she bought for herself.',
        girlAction: 'ownership-recognition',
      },
      {
        id: 'rituals',
        object: 'Meditation mat',
        line: 'No TV. Meditation. Water. Breath. A body learning to hold the mind.',
        girlAction: 'meditation-stillness',
      },
      {
        id: 'books',
        object: 'Three books',
        line: 'The Power of Now. Tao Te Ching. The New Testament. The table becomes a spiritual engine.',
        girlAction: 'book-focus',
      },
      {
        id: 'sleep',
        object: 'Made bed',
        line: 'When the episode comes, she slept peacefully through it.',
        girlAction: 'sleeping-peacefully',
      },
      {
        id: 'two-weeks',
        object: 'Two-week room',
        line: 'For two weeks, hallucination fills the house. This time she is not breaking in someone else’s container.',
        girlAction: 'hallucination-contained',
      },
    ],
    finalLine: 'She survived it on ground she owned.',
  },
]
