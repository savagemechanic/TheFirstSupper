import * as THREE from 'three';
import { GIRL, QUESTIONER, OLIVE, WITNESSES } from '../data/script.js';

// The presences around the table. Deliberately abstracted — smooth,
// featureless, cloaked — so they read as memory and archetype rather than
// mannequin. Each carries a thin emissive band at the collarbone, a vow.
//
// Only the questioner is ever clickable. Everyone else simply breathes,
// until the end, when they turn toward the girl in recognition.

const SEATS = {
  'north-0':      { pos: [-2.4, 0, -1.38], standing: false },
  'north-1':      { pos: [-1.2, 0, -1.38], standing: false },
  'north-2':      { pos: [0.0, 0, -1.38], standing: false },
  'north-3':      { pos: [1.2, 0, -1.38], standing: false },
  'north-4':      { pos: [2.4, 0, -1.38], standing: false },
  'south-left':   { pos: [-1.2, 0, 1.38], standing: false },
  'south-center': { pos: [0.0, 0, 1.38], standing: false },
  'south-right':  { pos: [1.2, 0, 1.38], standing: false },
  west:           { pos: [-4.15, 0, 0], standing: false },
  east:           { pos: [4.15, 0, 0], standing: false },
  window:         { pos: [2.9, 0, -4.9], standing: true },
};

const SKIN_TONES = [0x8a5a3c, 0x6f4630, 0xa3714d, 0xc08a62, 0x5c3a28, 0x96644a];

function cloakGeometry(standing) {
  const pts = standing
    ? [[0.3, 0], [0.29, 0.2], [0.23, 0.8], [0.2, 1.15], [0.14, 1.36], [0.1, 1.44]]
    : [[0.4, 0], [0.38, 0.12], [0.31, 0.45], [0.24, 0.78], [0.21, 0.95], [0.14, 1.04], [0.1, 1.09]];
  return new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 24);
}

function makeFigure(spec, index) {
  const seat = SEATS[spec.seat];
  const standing = seat.standing;
  const group = new THREE.Group();
  group.position.fromArray(seat.pos);

  const cloakMat = new THREE.MeshStandardMaterial({ color: spec.cloak, roughness: 0.98, metalness: 0 });
  const cloak = new THREE.Mesh(cloakGeometry(standing), cloakMat);
  cloak.castShadow = true;
  cloak.receiveShadow = true;
  group.add(cloak);

  const headY = standing ? 1.58 : 1.22;
  const skin = SKIN_TONES[index % SKIN_TONES.length];
  const headPivot = new THREE.Group();
  headPivot.position.y = headY;
  group.add(headPivot);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 20, 16),
    new THREE.MeshStandardMaterial({ color: skin, roughness: 0.62 })
  );
  head.scale.set(0.92, 1.08, 0.96);
  head.castShadow = true;
  headPivot.add(head);

  const hood = new THREE.Mesh(
    new THREE.SphereGeometry(0.105, 20, 16, Math.PI * 0.18, Math.PI * 1.64),
    new THREE.MeshStandardMaterial({ color: spec.cloak, roughness: 1, side: THREE.DoubleSide })
  );
  hood.rotation.y = -Math.PI / 2;
  hood.scale.set(1, 1.12, 1.05);
  headPivot.add(hood);

  const sashMat = new THREE.MeshStandardMaterial({
    color: spec.accent, roughness: 0.6, emissive: spec.accent, emissiveIntensity: 0.22,
  });
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.012, 8, 24), sashMat);
  sash.rotation.x = Math.PI / 2;
  sash.position.y = headY - 0.18;
  group.add(sash);

  if (!standing) {
    const handMat = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.6 });
    for (const sx of [-1, 1]) {
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), handMat);
      hand.scale.set(1.3, 0.7, 1.1);
      hand.position.set(sx * 0.14, 0.82, 0.38);
      group.add(hand);
    }
  }

  // invisible, generous hit volume for clicking
  const hit = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.42, standing ? 1.9 : 1.5, 8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.position.y = standing ? 0.95 : 0.75;
  group.add(hit);

  group.traverse((o) => (o.userData.figureId = spec.id));

  return {
    id: spec.id,
    spec,
    role: spec.role,
    group,
    cloak,
    headPivot,
    sash,
    sashMat,
    standing,
    breathSeed: index * 1.37,
    stand: 0,         // 0 seated → 1 risen
    gazeWeight: 0,    // 0 idle wander → 1 locked on its gaze target
    shock: 0,         // questioner's recoil
    _pitch: 0,
  };
}

export function buildFigures(scene) {
  const byId = {};
  let idx = 0;

  // the girl
  const girl = makeFigure(GIRL, 3);
  girl.group.scale.setScalar(0.88);
  girl.group.lookAt(0, 0, 0);
  girl.gazeTarget = null; // a world-space Vector3 the director points her at
  girl.lookUp = 0;
  scene.add(girl.group);
  byId.girl = girl;

  // everyone else faces the girl across the table
  const girlSeat = new THREE.Vector3(0, 0, 1.38);
  const make = (spec) => {
    const fig = makeFigure(spec, idx++);
    fig.group.lookAt(girlSeat.x, 0, girlSeat.z);
    scene.add(fig.group);
    byId[fig.id] = fig;
    return fig;
  };

  const questioner = make(QUESTIONER);
  const olive = make(OLIVE);
  const witnesses = WITNESSES.map(make);

  // Olive's recognition shines, literally — a warm light that wakes at the end
  const oliveLight = new THREE.PointLight(0xffe2b0, 0, 11, 1.5);
  oliveLight.position.set(0, 1.05, 0.18);
  olive.group.add(oliveLight);
  olive.light = oliveLight;

  const all = [questioner, olive, ...witnesses];

  // chairs behind each seated figure
  const chairMat = new THREE.MeshStandardMaterial({ color: 0x241710, roughness: 0.8 });
  for (const fig of [girl, ...all]) {
    if (fig.standing) continue;
    const dir = new THREE.Vector3();
    fig.group.getWorldDirection(dir); // faces the table
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.85, 0.05), chairMat);
    back.position.copy(fig.group.position).addScaledVector(dir, -0.32);
    back.position.y = 0.62;
    back.lookAt(fig.group.position.x, 0.62, fig.group.position.z);
    back.castShadow = true;
    scene.add(back);
    const seatPad = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.05, 0.45), chairMat);
    seatPad.position.copy(fig.group.position).addScaledVector(dir, -0.1);
    seatPad.position.y = 0.42;
    seatPad.castShadow = true;
    scene.add(seatPad);
  }

  const girlHeadWorld = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  function update(t, dt) {
    girl.headPivot.getWorldPosition(girlHeadWorld);

    for (const fig of [girl, ...all]) {
      // breath
      const breath = Math.sin(t * 1.15 + fig.breathSeed) * 0.5 + 0.5;
      fig.cloak.scale.y = (1 + breath * 0.012) * (1 + fig.stand * (fig.standing ? 0 : 0.16));
      fig.cloak.scale.x = fig.cloak.scale.z = 1 - breath * 0.004;
      fig.group.position.y = fig.stand * (fig.standing ? 0 : 0.22);

      const wander = Math.sin(t * 0.43 + fig.breathSeed * 3.1) * 0.1
                   + Math.sin(t * 0.91 + fig.breathSeed * 7.7) * 0.045;
      const nod = Math.sin(t * 0.31 + fig.breathSeed * 5.3) * 0.035;

      // who is this figure looking at?
      let targetVec = null;
      let w = 0;
      if (fig === girl) {
        targetVec = girl.gazeTarget;
        w = girl.gazeWeight;
      } else if (fig.gazeWeight > 0.001) {
        targetVec = girlHeadWorld;
        w = fig.gazeWeight;
      }

      if (targetVec && w > 0.001) {
        tmp.copy(targetVec).sub(fig.group.position);
        const targetYaw = wrap(Math.atan2(tmp.x, tmp.z) - fig.group.rotation.y);
        const desired = targetYaw * w + wander * (1 - w);
        fig.headPivot.rotation.y += (desired - fig.headPivot.rotation.y) * dt * 2.2;
      } else {
        fig.headPivot.rotation.y += (wander - fig.headPivot.rotation.y) * dt * 1.4;
      }

      const basePitch = nod + (fig === girl ? -girl.lookUp * 0.4 : 0);
      fig._pitch += (basePitch - fig._pitch) * dt * 1.6;
      fig.headPivot.rotation.x = fig._pitch - fig.shock * 0.32; // shock recoils the head up
    }
  }

  return { all, byId, girl, questioner, olive, witnesses, update };
}
