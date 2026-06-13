// The dramatic spine of the experience.
//
// One woman across the table asks a single question. The girl answers in
// two beats — a defiant line, a held silence while the questioner reels,
// then the turn that lands. The whole table registers it. One of them,
// Olive, seated at the edge, registers it most. The girl looks around,
// finds Olive, and recognition shines as light until it covers everything
// she can see. She half-understands that this is the wake-up call she once
// asked for — not fully, only enough to know where to begin.

// The girl at the center of the south side, in undyed linen.
export const GIRL = {
  id: 'girl',
  name: 'The Girl',
  accent: 0xf6ecd9,
  cloak: 0xcbbfae,
  seat: 'south-center',
  role: 'girl',
};

// The single questioner — directly across the table from the girl.
export const QUESTIONER = {
  id: 'questioner',
  name: 'The Woman Across',
  accent: 0xc2a25a,
  cloak: 0x3a2d1d,
  seat: 'north-2',
  role: 'questioner',
  question: "If your father is so rich — why didn't you just take his money, and do what he says?",
};

// Olive — at the edge of the table (its head). The one the girl ends on.
export const OLIVE = {
  id: 'olive',
  name: 'Olive',
  accent: 0x9bbf6a,
  cloak: 0x3c4a2a,
  seat: 'east',
  role: 'olive',
};

// Silent presences that fill the rest of the table. Not clickable; they
// only breathe — until the end, when they turn to her.
export const WITNESSES = [
  { id: 'w-nl0', seat: 'north-0', accent: 0x8a93a0, cloak: 0x2a2d33, role: 'witness' },
  { id: 'w-nl1', seat: 'north-1', accent: 0xb08d57, cloak: 0x3a2d1d, role: 'witness' },
  { id: 'w-nr3', seat: 'north-3', accent: 0xc97f8e, cloak: 0x47262e, role: 'witness' },
  { id: 'w-nr4', seat: 'north-4', accent: 0xb4452c, cloak: 0x3d1812, role: 'witness' },
  { id: 'w-sl',  seat: 'south-left', accent: 0xe8b9a0, cloak: 0x5c4436, role: 'witness' },
  { id: 'w-sr',  seat: 'south-right', accent: 0xded7c3, cloak: 0x4d493e, role: 'witness' },
  { id: 'w-w',   seat: 'west', accent: 0x6f6486, cloak: 0x241f30, role: 'witness' },
  { id: 'w-win', seat: 'window', accent: 0xf2e3bd, cloak: 0x6e6048, role: 'witness' },
];

// The girl's answer, delivered in two beats with a silence between.
export const ANSWER = {
  partOne: "He doesn't have enough money to bitch me around.",
  beat: '...what?', // the questioner, reeling
  partTwo:
    "If my dad is a genius — which everybody says he is — and I'm his child, which makes me version two of the software... then technically — technically — I'm smarter than him.",
};

// Shown softly as the light takes the frame. Recognition, not a verdict.
export const REALIZATION =
  "Once, younger than tonight, she had asked for a sign.\nShe does not fully know this is it — only that it is a place to begin.";
