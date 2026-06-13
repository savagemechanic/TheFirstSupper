# The First Supper

![The First Supper title screen](docs/screens/title2.jpeg)

**The First Supper** is an interactive Three.js ritual set inside a candlelit
dining room at the edge of a young girl's self-recognition.

It is not a puzzle, a gallery, or a conventional game. It is a short cinematic
web experience where the visitor enters a long, quiet room, approaches a table
of silent witnesses, and triggers a single question that changes the emotional
physics of the space.

One woman asks why the girl did not simply take her father's money and obey.
The girl answers. The room listens. Olive, seated at the table's edge, becomes
the point of recognition. By the end, the table has turned toward the girl, the
room has warmed, and the final verdict is delivered without anyone needing to
name it.

> Nobody said the word. The light said it for her.

## Screens

![The room](docs/screens/room.jpeg)

![Mid-scene dialogue](docs/screens/mid.jpeg)

![Finale recognition](docs/screens/finale2.jpeg)

![End card](docs/screens/end-final.jpeg)

## What It Is

The project is built around a single dramatic exchange rather than a branching
dialogue tree. The visitor begins on a title card, enters the room, and is then
free to orbit the table until they click the woman watching from across it.

From there, the experience becomes a composed shot/reverse-shot sequence:

- The woman across the table asks the question.
- The camera moves to the girl.
- The girl answers once, then lets the silence land.
- The woman recoils.
- The girl finishes the thought.
- The room stops being neutral.

The final movement is not an explanation. It is recognition staged as light.
The witnesses turn toward her, Olive's presence burns brightest, and the camera
pushes into a white-gold flood as the girl understands only enough to know where
to begin.

## Emotional Design

The tone sits somewhere between memory, confrontation, initiation, and
coronation. The visual language is candlelit interior painting filtered through
restrained magical realism: warm shadows, black windows, heavy fabric, slow
camera motion, and a room that responds only after something true has been said.

The surrealism is deliberately quiet. Nothing snaps into place. The scene warms
over time. Flames steady. Fog loosens. The table gathers attention. Light
becomes the emotional state of the room.

The figures are abstracted into cloaked presences rather than realistic people.
That keeps the focus on gesture, gaze, silhouette, and ritual instead of facial
simulation. The girl is not rendered as a portrait. She is the point around
which the room reorganizes.

## Interaction

- Click **be seated** to enter.
- Drag to orbit the room.
- Scroll to draw nearer to the table.
- Click the woman across the table when the scene invites you to.
- Click through the dialogue beats when prompted.
- Use the sound toggle if needed.

The experience includes synthesized audio and one line of direct language in
the dialogue.

## Technical Shape

The First Supper is a Vite app using Three.js directly. There are no binary
scene assets, models, textures, or samples. The room, figures, table objects,
atmosphere, lighting, postprocessing, and audio are generated in code.

Core systems:

- `src/core/stage.js` sets up the WebGL renderer, camera, OrbitControls,
  ACES tone mapping, bloom, vignette, film grain, and warm grade pass.
- `src/world/room.js` builds the architectural space, windows, curtains,
  sky plane, chandelier, and lighting.
- `src/world/table.js` builds the table and symbolic objects.
- `src/world/figures.js` places the girl, the questioner, Olive, and the
  witnesses.
- `src/world/atmosphere.js` handles dust, flame motion, and environmental
  motion.
- `src/systems/director.js` owns camera choreography, the opening dolly,
  shot/reverse-shot framing, and the recognition finale.
- `src/systems/dialogue.js` manages raycast interaction and the typewritten
  exchange.
- `src/systems/transform.js` is the room's emotional state machine, easing
  light, fog, warmth, dawn, wall veil, and glow values toward their targets.
- `src/systems/audio.js` synthesizes the room tone and ritual sound cues with
  WebAudio.

Algorithmically, the runtime is intentionally simple:

- Per-frame updates are linear in the number of active scene objects that need
  animation, so the dominant loop is `O(n)` over figures, lights, motes, and
  small material groups.
- Interaction raycasting is scoped to the single clickable questioner, keeping
  pointer checks small and predictable.
- The emotional state machine stores a fixed set of scalar targets, so mood
  updates are `O(1)` with respect to narrative length.
- All generated textures are created once up front and reused by materials.

## Local Development

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually:

```text
http://localhost:5173
```

## Production Build

```bash
npm run build
npm run preview
```

The production output is written to `dist/`.

## Stack

- Three.js
- Vite
- WebGL postprocessing with EffectComposer and UnrealBloomPass
- Procedural canvas textures
- WebAudio synthesis
- Google Fonts: IM Fell English and Cormorant Garamond
