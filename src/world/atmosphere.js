import * as THREE from 'three';
import { moteSprite } from '../core/textures.js';

// Dust drifting in the candle light, flame flicker, and — at the end —
// a slow spiral of light motes that gathers above the girl.

export function buildAtmosphere(scene) {
  const sprite = moteSprite();

  // ---- dust ----
  const DUST = 360;
  const dustGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(DUST * 3);
  const seeds = new Float32Array(DUST);
  for (let i = 0; i < DUST; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 9;
    pos[i * 3 + 1] = 0.6 + Math.random() * 3.4;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 7;
    seeds[i] = Math.random() * 100;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dustMat = new THREE.PointsMaterial({
    map: sprite,
    color: 0xcabfa8,
    size: 0.035,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  // ---- crown motes (hidden until the finale) ----
  const CROWN = 90;
  const crownGeo = new THREE.BufferGeometry();
  const cpos = new Float32Array(CROWN * 3);
  crownGeo.setAttribute('position', new THREE.BufferAttribute(cpos, 3));
  const crownMat = new THREE.PointsMaterial({
    map: sprite,
    color: 0xffe1a3,
    size: 0.05,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const crown = new THREE.Points(crownGeo, crownMat);
  crown.position.set(0, 0, 1.21); // above the girl's seat (scaled by 0.88)
  scene.add(crown);

  let crownRise = 0; // 0 → 1 over the finale

  function update(t, dt, flames, candleLights, chandleFlames, keyLight, flameSteady) {
    // dust drift — slow convection
    const arr = dustGeo.attributes.position.array;
    for (let i = 0; i < DUST; i++) {
      const s = seeds[i];
      arr[i * 3] += Math.sin(t * 0.12 + s) * 0.0006;
      arr[i * 3 + 1] += 0.0011 + Math.sin(t * 0.2 + s * 2.0) * 0.0004;
      arr[i * 3 + 2] += Math.cos(t * 0.1 + s) * 0.0005;
      if (arr[i * 3 + 1] > 4.2) arr[i * 3 + 1] = 0.6;
    }
    dustGeo.attributes.position.needsUpdate = true;

    // flame flicker — jitter shrinks as the room grows certain of her
    const jitter = 1 - flameSteady * 0.72;
    const flick = (seed) =>
      1 +
      (Math.sin(t * 11 + seed) * 0.18 + Math.sin(t * 23 + seed * 2.7) * 0.1 + Math.sin(t * 5.2 + seed * 0.9) * 0.12) * jitter;

    for (const f of [...flames, ...chandleFlames]) {
      const k = flick(f.userData.seed);
      f.scale.set(k * 0.9 + 0.1, k, k * 0.9 + 0.1);
      f.rotation.z = Math.sin(t * 9 + f.userData.seed) * 0.06 * jitter;
    }
    candleLights.forEach((l, i) => {
      l.intensity = l.userData.base * flick(i * 13.7);
    });
    keyLight.intensity = keyLight.userData.base * (0.92 + 0.08 * flick(3.3));

    // crown of motes — spiral above her head once risen
    if (crownRise > 0.001) {
      const ca = crownGeo.attributes.position.array;
      for (let i = 0; i < CROWN; i++) {
        const a = (i / CROWN) * Math.PI * 2 * 3 + t * 0.35;
        const r = 0.16 + 0.1 * Math.sin(i * 1.7 + t * 0.5);
        const h = 1.32 + (i / CROWN) * 0.55 + Math.sin(t * 0.8 + i) * 0.03;
        ca[i * 3] = Math.cos(a) * r;
        ca[i * 3 + 1] = h * crownRise + (1 - crownRise) * 0.9;
        ca[i * 3 + 2] = Math.sin(a) * r;
      }
      crownGeo.attributes.position.needsUpdate = true;
      crownMat.opacity = Math.min(crownRise, 1) * 0.85;
    }
  }

  return {
    dustMat,
    update,
    setCrownRise(v) { crownRise = v; },
    getCrownRise() { return crownRise; },
  };
}
