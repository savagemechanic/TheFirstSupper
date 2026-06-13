import * as THREE from 'three';
import { ANSWER } from '../data/script.js';

// One woman is clickable. Clicking her runs the whole exchange:
// her question → the girl's first line → a held silence as the woman
// reels → the girl's turn that lands → recognition.

export function createDialogue({ stage, figures, director, transform, audio, onComplete }) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const dlg = document.getElementById('dialogue');
  const dlgName = document.getElementById('dlg-name');
  const dlgText = document.getElementById('dlg-text');
  const dlgHint = document.getElementById('dlg-hint');

  const questioner = figures.questioner;
  let state = 'locked'; // locked | idle | busy
  let hovering = false;
  let downAt = null;

  function unlock() {
    state = 'idle';
    document.body.classList.add('can-click-figures');
    document.getElementById('move-hint').classList.remove('hidden');
  }

  function overQuestioner(e) {
    pointer.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    raycaster.setFromCamera(pointer, stage.camera);
    return raycaster.intersectObject(questioner.group, true).length > 0;
  }

  window.addEventListener('pointermove', (e) => {
    if (state !== 'idle') return;
    const over = overQuestioner(e);
    if (over !== hovering) {
      hovering = over;
      questioner.sashMat.emissiveIntensity = over ? 1.2 : 0.3;
      document.body.classList.toggle('figure-hover', over);
    }
  });

  window.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
  window.addEventListener('pointerup', async (e) => {
    if (!downAt) return;
    const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]);
    downAt = null;
    if (moved > 6 || state !== 'idle') return; // drag, or not our moment
    if (!overQuestioner(e)) return;
    await runExchange();
  });

  // typewriter that resolves when fully revealed
  let typeToken = 0;
  function typeOut(el, text, speed = 34) {
    const token = ++typeToken;
    el.textContent = '';
    return new Promise((resolve) => {
      let i = 0;
      const tick = () => {
        if (token !== typeToken) return resolve();
        el.textContent = text.slice(0, ++i);
        if (i < text.length) setTimeout(tick, speed);
        else resolve();
      };
      tick();
    });
  }

  const waitClick = () =>
    new Promise((resolve) => {
      dlgHint.classList.add('show');
      let armed = false;
      const down = () => (armed = true);
      const up = () => {
        if (!armed) return;
        window.removeEventListener('pointerdown', down);
        window.removeEventListener('pointerup', up);
        dlgHint.classList.remove('show');
        resolve();
      };
      setTimeout(() => {
        window.addEventListener('pointerdown', down);
        window.addEventListener('pointerup', up);
      }, 400);
    });

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  async function runExchange() {
    state = 'busy';
    document.body.classList.remove('figure-hover');
    document.body.classList.add('cinema');
    document.getElementById('move-hint').classList.add('hidden');

    const qAccent = '#' + questioner.spec.accent.toString(16).padStart(6, '0');

    // 1 — the question
    questioner.gazeWeight = 0; // she looks at the girl on her own
    await director.frameAsker(questioner);
    dlg.style.setProperty('--accent', qAccent);
    dlg.classList.remove('hidden');
    dlgName.textContent = questioner.spec.name;
    dlgText.classList.remove('answer');
    audio?.voice('questioner', 'ask');
    await typeOut(dlgText, questioner.spec.question);
    await waitClick();

    // 2 — the girl's first line
    await director.frameGirl();
    dlgName.textContent = 'the girl';
    dlg.style.setProperty('--accent', '#f6ecd9');
    dlgText.classList.add('answer');
    audio?.voice('girl', 'answer');
    await typeOut(dlgText, ANSWER.partOne, 42);
    await wait(1200);

    // 3 — the held silence: the woman reels
    await director.frameAsker(questioner, 1.5);
    director.shock(questioner);
    dlg.style.setProperty('--accent', qAccent);
    dlgName.textContent = questioner.spec.name;
    dlgText.classList.remove('answer');
    audio?.voice('questioner', 'ask');
    await typeOut(dlgText, ANSWER.beat, 70);
    await wait(1900);

    // 4 — the girl continues; the turn that lands
    await director.frameGirl(1.8);
    director.unshock(questioner);
    dlgName.textContent = 'the girl';
    dlg.style.setProperty('--accent', '#f6ecd9');
    dlgText.classList.add('answer');
    audio?.voice('girl', 'answer');
    await typeOut(dlgText, ANSWER.partTwo, 40);
    await waitClick();

    // 5 — recognition, and the light
    dlg.classList.add('hidden');
    document.body.classList.remove('cinema');
    state = 'locked';
    onComplete();
  }

  return { unlock, questioner, get busy() { return state !== 'idle'; } };
}
