import * as THREE from 'three';

// The room's emotional state machine. Every answered question pushes
// target values; this system eases the world toward them, slowly,
// the way a room actually warms. Nothing snaps. Everything remembers.

const DEFAULTS = {
  warmth: 0,        // global candle confidence
  flameSteady: 0,   // flames stop trembling as doubt is answered
  dustGold: 0,      // dust motes turn to gold leaf
  bookGlow: 0,      // Memory: the books admit they were read
  inkGlow: 0,       // Discipline: the ink remembers every morning
  flowersBloom: 0,  // Beauty: the buds open
  glassGlint: 0,    // glassware catches more light
  mirrorGold: 0,    // Rage: the cracks seam with gold (kintsugi)
  curtainBreath: 0, // Tenderness: the room starts breathing
  stars: 0,         // Ambition: the sky fills
  wallVeil: 0,      // Fear: the walls thin to veil
  ambient: 0,       // shadows loosen their grip
  roomExpand: 0,    // Witness: the room makes space
  runnerGlow: 0,    // the runner becomes a stripe of dawn
  girlLight: 0,     // her reserved light
  dawn: 0,          // finale: the sky turns over
};

export function createTransform({ stage, room, table, atmosphere, figures }) {
  const current = { ...DEFAULTS };
  const target = { ...DEFAULTS };

  // remember base light values for flicker math
  room.keyLight.userData.base = room.keyLight.intensity;
  table.candleLights.forEach((l) => (l.userData.base = l.intensity));

  const warmKey = new THREE.Color(0xffb066);
  const warmerKey = new THREE.Color(0xffc890);
  const moonNight = new THREE.Color(0x7688b0);
  const moonDawn = new THREE.Color(0xffc9a0);
  const dustGrey = new THREE.Color(0xcabfa8);
  const dustGold = new THREE.Color(0xffd98a);
  const bgNight = new THREE.Color(0x050407);
  const bgDawn = new THREE.Color(0x171019);

  function set(patch) {
    for (const k in patch) {
      if (k in target) target[k] = Math.max(target[k], patch[k]);
    }
  }

  function update(dt) {
    const ease = Math.min(dt * 0.55, 1);
    for (const k in current) current[k] += (target[k] - current[k]) * ease;
    const c = current;

    // -- light --
    room.keyLight.userData.base = 60 * (1 + c.warmth * 0.45);
    room.keyLight.color.copy(warmKey).lerp(warmerKey, c.warmth);
    room.hemi.intensity = 0.62 + c.ambient * 0.9 + c.warmth * 0.35 + c.dawn * 0.45;
    room.moon.intensity = 0.55 + c.dawn * 1.4;
    room.moon.color.copy(moonNight).lerp(moonDawn, c.dawn);
    room.girlLight.intensity = c.girlLight * 16 + c.dawn * 10;
    table.candleLights.forEach((l) => (l.userData.base = 2.4 * (1 + c.warmth * 0.35)));

    // -- post + air --
    stage.grade.uniforms.uWarmth.value = c.warmth * 0.85;
    stage.bloom.strength = 0.32 + c.warmth * 0.18 + c.dawn * 0.22;
    stage.scene.fog.density = 0.03 * (1 - c.warmth * 0.45 - c.dawn * 0.3);
    stage.scene.background.copy(bgNight).lerp(bgDawn, c.dawn);

    // -- sky --
    room.skyUniforms.uStars.value = Math.max(c.stars, c.dawn * 0.15);
    room.skyUniforms.uDawn.value = c.dawn;

    // -- matter --
    atmosphere.dustMat.color.copy(dustGrey).lerp(dustGold, c.dustGold);
    atmosphere.dustMat.opacity = 0.34 + c.dustGold * 0.3;

    table.glowables.books.traverse((o) => {
      if (o.material && 'emissiveIntensity' in o.material) o.material.emissiveIntensity = c.bookGlow * 0.35;
    });
    table.glowables.ink.traverse((o) => {
      if (o.material && 'emissiveIntensity' in o.material) o.material.emissiveIntensity = c.inkGlow * 0.4;
    });
    table.glowables.mirror.material.emissiveIntensity = c.mirrorGold * 1.6;
    table.glowables.glass.emissiveIntensity = c.glassGlint * 0.18;
    table.runnerMat.emissiveIntensity = c.runnerGlow * 0.5 + c.dawn * 0.4;
    for (const head of table.glowables.flowerHeads) {
      const s = 0.55 + c.flowersBloom * 0.6;
      head.scale.setScalar(s);
      head.material.emissiveIntensity = 0.04 + c.flowersBloom * 0.3;
    }

    // -- architecture --
    room.wallMat.opacity = 1 - c.wallVeil * 0.22;
    const expand = 1 + c.roomExpand * 0.1;
    room.group.scale.set(expand, 1, expand);
    room.curtainBreath.value = 0.35 + c.curtainBreath * 0.85;

    return c;
  }

  return { set, update, current, target };
}
