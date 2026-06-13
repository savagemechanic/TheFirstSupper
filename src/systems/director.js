import * as THREE from 'three';
import { REALIZATION } from '../data/script.js';

// The director owns the camera. It performs the opening dolly, frames the
// single exchange like a shot/reverse-shot, and conducts the recognition.

const HOME_TARGET = new THREE.Vector3(0, 1.05, 0);

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export function createDirector({ stage, figures, transform, atmosphere, audio }) {
  const { camera, controls } = stage;
  let tween = null;
  const curLook = new THREE.Vector3().copy(HOME_TARGET);

  function flyTo(pos, look, dur = 2.6) {
    controls.enabled = false;
    return new Promise((resolve) => {
      tween = {
        fromPos: camera.position.clone(),
        toPos: pos.clone(),
        fromLook: curLook.clone(),
        toLook: look.clone(),
        start: performance.now(), // wall-clock so throttled tabs can't stall the ritual
        dur,
        resolve,
      };
    });
  }

  function updateCamera(dt) {
    if (tween) {
      tween.t = (performance.now() - tween.start) / 1000;
      const k = easeInOut(Math.min(tween.t / tween.dur, 1));
      camera.position.lerpVectors(tween.fromPos, tween.toPos, k);
      curLook.lerpVectors(tween.fromLook, tween.toLook, k);
      camera.lookAt(curLook);
      if (tween.t >= tween.dur) {
        const done = tween.resolve;
        tween = null;
        done();
      }
    } else if (controls.enabled) {
      controls.update();
      curLook.copy(controls.target);
    }
  }

  // ---------- opening: the slow walk to the table ----------
  async function intro() {
    camera.position.set(0.6, 1.62, 10.5);
    curLook.set(0, 1.3, 0);
    camera.lookAt(curLook);
    await flyTo(new THREE.Vector3(2.2, 1.9, 6.4), new THREE.Vector3(0, 1.1, 0.4), 5.0);
    await flyTo(new THREE.Vector3(0, 2.15, 5.6), HOME_TARGET, 3.4);
    controls.target.copy(HOME_TARGET);
    controls.enabled = true;
    controls.autoRotate = true;
  }

  // ---------- shot / reverse-shot for each question ----------
  const headOf = (fig) => {
    const v = new THREE.Vector3();
    fig.headPivot.getWorldPosition(v);
    return v;
  };

  async function frameAsker(fig, dur = 2.8) {
    const head = headOf(fig);
    // stand across the table from the asker, slightly above eye line
    const out = head.clone().setY(0).normalize();
    const pos = head.clone().addScaledVector(out, -2.6);
    pos.y = head.y + 0.42;
    // figures near the center: swing the camera off-axis so the shot has an angle
    if (out.lengthSq() < 0.2 || Math.abs(head.x) < 0.4) {
      pos.set(head.x + 1.7, head.y + 0.5, head.z > 0 ? head.z - 2.3 : head.z + 2.3);
    }
    await flyTo(pos, head, dur);
  }

  async function frameGirl(dur = 2.4) {
    const head = headOf(figures.girl);
    const pos = new THREE.Vector3(head.x - 1.45, head.y + 0.32, head.z - 1.9);
    await flyTo(pos, head, dur);
  }

  // the questioner's recoil — a quick jerk back, then a slow settle
  function shock(fig) {
    animateNumber((v) => (fig.shock = v), 0.45);
  }
  function unshock(fig) {
    animateNumber((v) => (fig.shock = 1 - v), 1.3);
  }

  function setGirlGaze(vec) {
    figures.girl.gazeTarget = vec.clone();
  }

  // ---------- the finale: recognition without the word ----------
  const ceremonyEl = document.getElementById('ceremony-text');
  const showLine = (text, hold = 5200) =>
    new Promise((resolve) => {
      ceremonyEl.textContent = '';
      for (const part of text.split('\n')) {
        const span = document.createElement('span');
        span.textContent = part;
        ceremonyEl.appendChild(span);
        ceremonyEl.appendChild(document.createElement('br'));
      }
      ceremonyEl.classList.add('show');
      setTimeout(() => {
        ceremonyEl.classList.remove('show');
        setTimeout(resolve, 1600);
      }, hold);
    });

  async function recognition() {
    document.getElementById('move-hint').classList.add('hidden');
    controls.enabled = false;
    audio?.swell?.();

    // the table turns to her — everyone registers it; Olive most fully
    for (const w of figures.witnesses) {
      animateNumber((v) => { w.gazeWeight = v; w.sashMat.emissiveIntensity = 0.3 + v * 0.5; }, 2.8);
    }
    animateNumber((v) => {
      figures.questioner.gazeWeight = v;
      figures.questioner.sashMat.emissiveIntensity = 0.3 + v * 0.5;
    }, 2.4);
    animateNumber((v) => {
      figures.olive.gazeWeight = v;
      figures.olive.sashMat.emissiveIntensity = 0.3 + v * 1.4; // Olive's vow burns brightest
    }, 1.7);

    transform.set({ warmth: 0.5, ambient: 0.4, flameSteady: 0.6 });

    // a view that holds the girl (foreground) and the table's edge, where Olive sits
    await flyTo(new THREE.Vector3(-3.0, 2.05, 3.6), new THREE.Vector3(0.8, 1.15, -0.2), 3.6);

    // the girl looks around the table, then settles on Olive
    figures.girl.gazeWeight = 0.9;
    const byX = [...figures.witnesses].sort((a, b) => a.group.position.x - b.group.position.x);
    const sweep = [figures.questioner, byX[0], byX[byX.length - 1], figures.olive];
    for (const fig of sweep) {
      setGirlGaze(headOf(fig));
      await wait(1150);
    }
    setGirlGaze(headOf(figures.olive));
    await wait(1500);

    // recognition shines as light — from Olive, growing until it covers everything
    const flash = document.getElementById('flash');
    const sp = headOf(figures.olive).project(camera);
    flash.style.transformOrigin = `${(sp.x * 0.5 + 0.5) * 100}% ${(-sp.y * 0.5 + 0.5) * 100}%`;
    animateNumber((v) => (figures.olive.light.intensity = v * 55), 3.6);
    transform.set({ warmth: 1, ambient: 0.75, girlLight: 1, wallVeil: 0.7, dawn: 0.35 });
    animateNumber((v) => {
      flash.style.opacity = Math.min(v * 1.15, 1);
      flash.style.transform = `scale(${0.04 + v * 3.4})`;
    }, 5);

    // a slow push toward her as the light takes the frame
    const flyIn = flyTo(new THREE.Vector3(-1.4, 1.72, 2.7), new THREE.Vector3(0.35, 1.2, 0.2), 6.5);
    await showLine(REALIZATION, 7200);
    await flyIn;

    // the end card, over the light
    const endCard = document.getElementById('end-card');
    endCard.classList.remove('hidden');
    endCard.classList.add('show');
    document.getElementById('again-btn').onclick = () => window.location.reload();
  }

  // small helpers
  const animators = [];
  function animateNumber(apply, dur) {
    animators.push({ start: performance.now(), dur, apply });
  }
  function wait(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }
  function updateAnimators() {
    for (let i = animators.length - 1; i >= 0; i--) {
      const a = animators[i];
      const t = (performance.now() - a.start) / 1000;
      a.apply(easeInOut(Math.min(t / a.dur, 1)));
      if (t >= a.dur) animators.splice(i, 1);
    }
  }

  return {
    intro,
    frameAsker,
    frameGirl,
    shock,
    unshock,
    recognition,
    update(dt) {
      updateCamera(dt);
      updateAnimators();
    },
  };
}
