import * as THREE from 'three';
import { woodTexture, clothTexture, crackedMirrorTextures, bookCoverTexture } from '../core/textures.js';
import { makeFlame } from './room.js';

// The long table and everything on it. Every object is a sentence in the
// story: books for what she has read, ink for what she will write, fruit
// for what she is owed, a cracked mirror for the self she is repairing,
// flowers for what is opening, empty plates because nobody came to eat.

export const TABLE = { length: 7.4, width: 1.9, height: 0.78 };

export function buildTable(scene) {
  const g = new THREE.Group();
  scene.add(g);

  const wood = woodTexture('#4a3220', '#2c1c10', '#6b4a2e');
  wood.repeat.set(3, 1);
  const woodMat = new THREE.MeshStandardMaterial({
    map: wood, color: 0xa07a52, roughness: 0.38, metalness: 0.12,
  });

  const top = new THREE.Mesh(
    new THREE.BoxGeometry(TABLE.length, 0.07, TABLE.width),
    woodMat
  );
  top.position.y = TABLE.height;
  top.castShadow = top.receiveShadow = true;
  g.add(top);

  const legMat = new THREE.MeshStandardMaterial({ color: 0x2e1f13, roughness: 0.7 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, TABLE.height, 0.1), legMat);
    leg.position.set(sx * (TABLE.length / 2 - 0.25), TABLE.height / 2, sz * (TABLE.width / 2 - 0.18));
    leg.castShadow = true;
    g.add(leg);
  }

  // table runner — will glow at the end like a stripe of dawn
  const runnerMat = new THREE.MeshStandardMaterial({
    map: clothTexture('#7a2f2a', '#5c211e'),
    color: 0xa05048,
    roughness: 0.95,
    emissive: 0xffb866,
    emissiveIntensity: 0,
  });
  const runner = new THREE.Mesh(new THREE.BoxGeometry(TABLE.length * 0.92, 0.012, 0.62), runnerMat);
  runner.position.y = TABLE.height + 0.042;
  runner.receiveShadow = true;
  g.add(runner);

  const y = TABLE.height + 0.05; // resting surface
  const glowables = {}; // mood-driven emissive groups

  // ---- candles (three along the runner, flames flicker + point lights) ----
  const candleLights = [];
  const flames = [];
  const brassMat = new THREE.MeshStandardMaterial({ color: 0x8a6a32, roughness: 0.35, metalness: 0.85 });
  const waxMat = new THREE.MeshStandardMaterial({ color: 0xe6d6b2, roughness: 0.55 });
  for (const [cx, h] of [[-2.3, 0.3], [-0.85, 0.24], [1.7, 0.34]]) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.04, 14), brassMat);
    base.position.set(cx, y + 0.02, 0.06);
    base.castShadow = true;
    g.add(base);
    const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, h, 12), waxMat);
    wax.position.set(cx, y + 0.04 + h / 2, 0.06);
    wax.castShadow = true;
    g.add(wax);
    const flame = makeFlame(1);
    flame.position.set(cx, y + 0.04 + h, 0.06);
    g.add(flame);
    flames.push(flame);
    const light = new THREE.PointLight(0xffa64d, 2.4, 6.5, 2.0);
    light.position.set(cx, y + 0.12 + h, 0.06);
    g.add(light);
    candleLights.push(light);
  }
  candleLights[1].castShadow = true; // one shadow-casting candle is enough
  candleLights[1].shadow.mapSize.set(512, 512);
  candleLights[1].shadow.bias = -0.002;

  // ---- books (Memory's territory) ----
  const books = new THREE.Group();
  const bookData = [
    ['#5a3424', 0.34, 0.05, 0.24, -3.0, 0, 0.12],
    ['#2f3a4a', 0.3, 0.045, 0.21, -3.0, 0.05, -0.06],
    ['#4a4a30', 0.27, 0.04, 0.19, -2.98, 0.095, 0.18],
  ];
  for (const [hex, w, h, d, bx, by, rz] of bookData) {
    const b = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({
        map: bookCoverTexture(hex), color: 0xffffff, roughness: 0.8,
        emissive: 0xd9a441, emissiveIntensity: 0,
      })
    );
    b.position.set(bx, y + h / 2 + by, 0.3);
    b.rotation.y = rz;
    b.castShadow = true;
    books.add(b);
  }
  // an open book in front of the girl
  const pageMat = new THREE.MeshStandardMaterial({
    color: 0xe8ddc2, roughness: 0.9, emissive: 0xffe2a8, emissiveIntensity: 0,
  });
  for (const side of [-1, 1]) {
    const page = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.012, 0.24), pageMat);
    page.position.set(0.34 + side * 0.082, y + 0.018, 0.62);
    page.rotation.z = side * -0.08;
    books.add(page);
  }
  g.add(books);
  glowables.books = books;

  // ---- ink pot and pen (Discipline) ----
  const ink = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.05, 0.07, 12),
    new THREE.MeshPhysicalMaterial({
      color: 0x101418, roughness: 0.15, metalness: 0.1,
      emissive: 0x3a78c2, emissiveIntensity: 0,
    })
  );
  pot.position.set(0.72, y + 0.035, 0.55);
  pot.castShadow = true;
  ink.add(pot);
  const pen = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.002, 0.3, 6),
    new THREE.MeshStandardMaterial({ color: 0xd9cbae, roughness: 0.7, emissive: 0xfff0c8, emissiveIntensity: 0 })
  );
  pen.rotation.z = Math.PI / 2.4;
  pen.rotation.y = 0.5;
  pen.position.set(0.85, y + 0.03, 0.42);
  ink.add(pen);
  // loose paper
  const paperMat = new THREE.MeshStandardMaterial({
    color: 0xe2d7bc, roughness: 0.95, emissive: 0xffe9bd, emissiveIntensity: 0,
  });
  for (let i = 0; i < 3; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.004, 0.3), paperMat);
    p.position.set(1.1 + i * 0.06, y + 0.006 + i * 0.005, 0.5 - i * 0.05);
    p.rotation.y = (i - 1) * 0.3;
    ink.add(p);
  }
  g.add(ink);
  glowables.ink = ink;

  // ---- fruit bowl ----
  const bowl = new THREE.Mesh(
    new THREE.LatheGeometry(
      [new THREE.Vector2(0.02, 0), new THREE.Vector2(0.16, 0.02), new THREE.Vector2(0.2, 0.09)], 20
    ),
    new THREE.MeshStandardMaterial({ color: 0x6a4a30, roughness: 0.4, metalness: 0.3 })
  );
  bowl.position.set(-1.55, y, -0.1);
  bowl.castShadow = true;
  g.add(bowl);
  const fruitColors = [0x8a2f24, 0xb8862e, 0x6a7a2a, 0x8a2f24];
  fruitColors.forEach((fc, i) => {
    const f = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 12, 10),
      new THREE.MeshStandardMaterial({ color: fc, roughness: 0.45 })
    );
    const a = i * 1.7;
    f.position.set(-1.55 + Math.cos(a) * 0.07, y + 0.08 + (i === 3 ? 0.07 : 0), Math.sin(a) * 0.07 - 0.1);
    f.castShadow = true;
    g.add(f);
  });

  // ---- the cracked mirror (Rage repairs it with gold) ----
  const mirrorTex = crackedMirrorTextures();
  const mirror = new THREE.Group();
  const mFrame = new THREE.Mesh(
    new THREE.TorusGeometry(0.13, 0.016, 8, 28),
    new THREE.MeshStandardMaterial({ color: 0x6a5226, roughness: 0.4, metalness: 0.7 })
  );
  mirror.add(mFrame);
  const mFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.125, 28),
    new THREE.MeshStandardMaterial({
      map: mirrorTex.map, roughness: 0.12, metalness: 0.85,
      emissive: 0xffffff, emissiveMap: mirrorTex.emissive, emissiveIntensity: 0,
    })
  );
  mirror.add(mFace);
  const mHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.016, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x6a5226, roughness: 0.4, metalness: 0.7 })
  );
  mHandle.position.y = -0.2;
  mirror.add(mHandle);
  mirror.position.set(2.5, y + 0.018, 0.34);
  mirror.rotation.x = -Math.PI / 2 + 0.18;
  mirror.rotation.z = 0.6;
  g.add(mirror);
  glowables.mirror = mFace;

  // ---- flowers (Beauty makes them open) ----
  const flowers = new THREE.Group();
  const vase = new THREE.Mesh(
    new THREE.LatheGeometry(
      [new THREE.Vector2(0.05, 0), new THREE.Vector2(0.07, 0.05), new THREE.Vector2(0.035, 0.16), new THREE.Vector2(0.05, 0.24)], 16
    ),
    new THREE.MeshPhysicalMaterial({ color: 0x35506a, roughness: 0.2, metalness: 0.1 })
  );
  vase.castShadow = true;
  flowers.add(vase);
  const bloomGroup = new THREE.Group();
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x3e5a2c, roughness: 0.9 });
  const petalMats = [0xc97f8e, 0xe0b14c, 0xd9d4c0].map(
    (pc) => new THREE.MeshStandardMaterial({ color: pc, roughness: 0.8, emissive: pc, emissiveIntensity: 0.04 })
  );
  for (let i = 0; i < 5; i++) {
    const a = i * 1.3;
    const lean = 0.12 + (i % 3) * 0.05;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.34), stemMat);
    stem.position.set(Math.cos(a) * 0.03, 0.36, Math.sin(a) * 0.03);
    stem.rotation.z = Math.cos(a) * lean;
    stem.rotation.x = Math.sin(a) * lean;
    bloomGroup.add(stem);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), petalMats[i % 3]);
    head.position.set(Math.cos(a) * (0.03 + lean * 0.28), 0.53, Math.sin(a) * (0.03 + lean * 0.28));
    head.scale.setScalar(0.55); // closed buds — Beauty's answer opens them
    bloomGroup.add(head);
  }
  flowers.add(bloomGroup);
  flowers.position.set(1.25, y, -0.42);
  g.add(flowers);
  glowables.flowerHeads = bloomGroup.children.filter((c) => c.geometry.type === 'SphereGeometry');

  // ---- glassware: goblets at several seats ----
  const glassProfile = [
    new THREE.Vector2(0.035, 0), new THREE.Vector2(0.012, 0.01), new THREE.Vector2(0.008, 0.1),
    new THREE.Vector2(0.04, 0.13), new THREE.Vector2(0.05, 0.2), new THREE.Vector2(0.044, 0.26),
  ];
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd8e2e8, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.28,
    emissive: 0xfff3d0, emissiveIntensity: 0,
  });
  const goblets = [];
  for (const [gx, gz] of [[-2.6, -0.6], [-1.0, -0.62], [0.6, -0.6], [2.2, -0.62], [-0.55, 0.62], [0.95, 0.62], [-3.3, 0.1], [3.3, -0.1]]) {
    const gob = new THREE.Mesh(new THREE.LatheGeometry(glassProfile, 18), glassMat);
    gob.position.set(gx, y, gz);
    g.add(gob);
    goblets.push(gob);
  }
  glowables.glass = glassMat;

  // ---- empty plates at every seat ----
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xd9d2c2, roughness: 0.3, metalness: 0.05 });
  const seats = [
    [-2.4, -0.72], [-1.2, -0.72], [0, -0.72], [1.2, -0.72], [2.4, -0.72],
    [-1.2, 0.72], [0, 0.72], [1.2, 0.72], [-3.45, 0], [3.45, 0],
  ];
  for (const [px, pz] of seats) {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.014, 24), plateMat);
    plate.position.set(px, y, pz);
    plate.receiveShadow = true;
    g.add(plate);
  }

  return { group: g, candleLights, flames, glowables, runnerMat };
}
