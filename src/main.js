import * as THREE from 'three';
import { createStage } from './core/stage.js';
import { buildRoom } from './world/room.js';
import { buildTable } from './world/table.js';
import { buildFigures } from './world/figures.js';
import { buildAtmosphere } from './world/atmosphere.js';
import { createTransform } from './systems/transform.js';
import { createDirector } from './systems/director.js';
import { createDialogue } from './systems/dialogue.js';
import { createAudio } from './systems/audio.js';

const stage = createStage(document.getElementById('app'));
const room = buildRoom(stage.scene);
const table = buildTable(stage.scene);
const figures = buildFigures(stage.scene);
const atmosphere = buildAtmosphere(stage.scene);
const audio = createAudio();

const transform = createTransform({ stage, room, table, atmosphere, figures });
const director = createDirector({ stage, figures, transform, atmosphere, audio });
const dialogue = createDialogue({
  stage,
  figures,
  director,
  transform,
  audio,
  onComplete: () => director.recognition(),
});

// debug/testing handle (harmless in production)
window.__fs = { stage, figures, transform, dialogue, director, THREE };

// ---------- entry ----------
const titleScreen = document.getElementById('title-screen');
const fade = document.getElementById('fade');
const muteBtn = document.getElementById('mute-btn');

document.getElementById('enter-btn').addEventListener('click', async () => {
  audio.start();
  titleScreen.classList.add('leaving');
  fade.classList.add('clear');
  muteBtn.classList.remove('hidden');
  setTimeout(() => titleScreen.remove(), 2400);
  await director.intro();
  dialogue.unlock();
});

muteBtn.addEventListener('click', () => {
  muteBtn.textContent = audio.toggleMute() ? 'sound off' : 'sound on';
});

// ---------- loop ----------
const clock = new THREE.Clock();

function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  const mood = transform.update(dt);
  director.update(dt);
  figures.update(t, dt);
  atmosphere.update(t, dt, table.flames, table.candleLights, room.chandleFlames, room.keyLight, mood.flameSteady);

  room.curtainUniform.value = t;
  room.skyUniforms.uTime.value = t;
  stage.grade.uniforms.uTime.value = t;

  stage.composer.render();
}

loop();
