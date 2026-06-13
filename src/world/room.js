import * as THREE from 'three';
import { woodTexture, plasterTexture, clothTexture } from '../core/textures.js';

// The room: plaster walls, dark plank floor, three tall windows on the
// north wall looking out on a procedural night sky, breathing curtains,
// a candle chandelier. Returns handles the mood system animates.

const ROOM = { w: 16, d: 12, h: 5.2 };

export function buildRoom(scene) {
  const room = new THREE.Group();
  scene.add(room);

  const plaster = plasterTexture('#383029');
  plaster.repeat.set(4, 2);
  const wallMat = new THREE.MeshStandardMaterial({
    map: plaster,
    color: 0xb09a82,
    roughness: 0.96,
    transparent: true,
    opacity: 1,
    side: THREE.DoubleSide,
  });

  const floorTex = woodTexture('#3a2718', '#241710', '#52371f');
  floorTex.repeat.set(6, 6);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(ROOM.w, ROOM.d),
    new THREE.MeshStandardMaterial({ map: floorTex, color: 0x8d6b4c, roughness: 0.62, metalness: 0.08 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  room.add(floor);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(ROOM.w, ROOM.d),
    new THREE.MeshStandardMaterial({ color: 0x241d18, roughness: 1 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = ROOM.h;
  room.add(ceiling);

  // ---- walls (north wall is pieced together around three window holes) ----
  const walls = new THREE.Group();
  room.add(walls);

  const wall = (w, h, x, y, z, ry = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallMat);
    m.position.set(x, y, z);
    m.rotation.y = ry;
    m.receiveShadow = true;
    walls.add(m);
    return m;
  };

  // south, east, west — solid
  wall(ROOM.w, ROOM.h, 0, ROOM.h / 2, ROOM.d / 2, Math.PI);
  wall(ROOM.d, ROOM.h, ROOM.w / 2, ROOM.h / 2, 0, -Math.PI / 2);
  wall(ROOM.d, ROOM.h, -ROOM.w / 2, ROOM.h / 2, 0, Math.PI / 2);

  // north wall with three window openings
  const winW = 1.5, winB = 0.95, winT = 3.6, winXs = [-3.6, 0, 3.6];
  const nz = -ROOM.d / 2;
  // strips between/outside windows
  const edges = [-ROOM.w / 2, ...winXs.flatMap((x) => [x - winW / 2, x + winW / 2]), ROOM.w / 2];
  for (let i = 0; i < edges.length; i += 2) {
    const a = edges[i], b = edges[i + 1];
    if (b - a > 0.01) wall(b - a, ROOM.h, (a + b) / 2, ROOM.h / 2, nz);
  }
  for (const x of winXs) {
    wall(winW, winB, x, winB / 2, nz); // below sill
    wall(winW, ROOM.h - winT, x, (ROOM.h + winT) / 2, nz); // above lintel
  }

  // window frames + glass
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x2a1d12, roughness: 0.7 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbfd2e0,
    roughness: 0.05,
    metalness: 0,
    transparent: true,
    opacity: 0.08,
  });
  for (const x of winXs) {
    const f = new THREE.Group();
    const fh = winT - winB;
    const bar = (w, h, d, px, py) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), frameMat);
      m.position.set(px, py, 0);
      f.add(m);
    };
    bar(winW + 0.16, 0.1, 0.14, 0, winB);
    bar(winW + 0.16, 0.1, 0.14, 0, winT);
    bar(0.1, fh, 0.14, -winW / 2, winB + fh / 2);
    bar(0.1, fh, 0.14, winW / 2, winB + fh / 2);
    bar(0.05, fh, 0.06, 0, winB + fh / 2); // mullion
    bar(winW, 0.05, 0.06, 0, (winB + winT) / 2);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(winW, fh), glassMat);
    glass.position.y = winB + fh / 2;
    f.add(glass);
    f.position.set(x, 0, nz + 0.02);
    room.add(f);
  }

  // ---- the sky beyond the glass: night → stars → dawn ----
  const skyUniforms = {
    uTime: { value: 0 },
    uStars: { value: 0 },
    uDawn: { value: 0 },
  };
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(ROOM.w * 1.6, ROOM.h * 1.8),
    new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uStars;
        uniform float uDawn;
        varying vec2 vUv;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
        }

        void main() {
          // deep night gradient
          vec3 nightLo = vec3(0.012, 0.014, 0.030);
          vec3 nightHi = vec3(0.035, 0.045, 0.085);
          vec3 col = mix(nightLo, nightHi, pow(1.0 - vUv.y, 1.4));

          // stars: hashed grid, gated by uStars, gentle twinkle
          vec2 g = vUv * vec2(160.0, 90.0);
          vec2 id = floor(g);
          float h = hash(id);
          if (h > 0.962) {
            vec2 f = fract(g) - 0.5;
            float d = length(f);
            float tw = 0.6 + 0.4 * sin(uTime * (1.0 + h * 3.0) + h * 40.0);
            float s = smoothstep(0.28, 0.0, d) * tw * uStars;
            s *= smoothstep(0.15, 0.55, vUv.y); // only above the horizon haze
            col += vec3(1.0, 0.95, 0.85) * s * 0.9;
          }

          // dawn: amber horizon rising into rose then pale blue
          vec3 dawnLo = vec3(0.95, 0.55, 0.22);
          vec3 dawnMid = vec3(0.78, 0.42, 0.38);
          vec3 dawnHi = vec3(0.45, 0.50, 0.62);
          vec3 dawn = mix(dawnLo, dawnMid, smoothstep(0.0, 0.45, vUv.y));
          dawn = mix(dawn, dawnHi, smoothstep(0.35, 0.9, vUv.y));
          col = mix(col, dawn, uDawn * smoothstep(0.0, 0.25, uDawn));

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  sky.position.set(0, ROOM.h * 0.55, nz - 2.2);
  scene.add(sky);

  // ---- curtains, displaced by a slow vertex wave ----
  const curtainTex = clothTexture('#5e4434', '#46322a');
  curtainTex.repeat.set(2, 3);
  const curtainUniform = { value: 0 };
  const curtainBreath = { value: 0.35 }; // grows when Tenderness is answered
  const curtains = [];
  for (const x of winXs) {
    for (const side of [-1, 1]) {
      const mat = new THREE.MeshStandardMaterial({
        map: curtainTex,
        color: 0xa8836a,
        roughness: 1,
        side: THREE.DoubleSide,
      });
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uTime = curtainUniform;
        shader.uniforms.uBreath = curtainBreath;
        shader.vertexShader = `
          uniform float uTime;
          uniform float uBreath;
        ` + shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           float sway = sin(uTime * 0.7 + position.y * 2.0 + position.x * 3.0) * 0.045
                      + sin(uTime * 1.3 + position.y * 5.0) * 0.02;
           transformed.z += sway * (1.0 - uv.y) * uBreath * 2.0;
           transformed.x += sway * 0.4 * (1.0 - uv.y);`
        );
      };
      const c = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 3.1, 6, 24), mat);
      c.position.set(x + side * (winW / 2 + 0.18), winB + 1.25, nz + 0.16);
      curtains.push(c);
      room.add(c);
    }
  }

  // ---- chandelier: a dark wooden ring of candles over the table ----
  const chandelier = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.045, 10, 40),
    new THREE.MeshStandardMaterial({ color: 0x1f1410, roughness: 0.6, metalness: 0.3 })
  );
  ring.rotation.x = Math.PI / 2;
  chandelier.add(ring);
  const chain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 1.6),
    new THREE.MeshStandardMaterial({ color: 0x16100c, roughness: 0.5, metalness: 0.5 })
  );
  chain.position.y = 0.8;
  chandelier.add(chain);
  const chandleFlames = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.028, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xd8c9a8, roughness: 0.5 })
    );
    stick.position.set(Math.cos(a) * 1.05, 0.1, Math.sin(a) * 1.05);
    chandelier.add(stick);
    const flame = makeFlame(0.55);
    flame.position.set(Math.cos(a) * 1.05, 0.22, Math.sin(a) * 1.05);
    chandelier.add(flame);
    chandleFlames.push(flame);
  }
  chandelier.position.set(0, 3.35, 0);
  room.add(chandelier);

  // ---- lights ----
  const hemi = new THREE.HemisphereLight(0x2c2620, 0x14100c, 0.5);
  scene.add(hemi);

  const keyLight = new THREE.SpotLight(0xffb066, 60, 12, 1.05, 0.55, 1.6);
  keyLight.position.set(0, 3.3, 0);
  keyLight.target.position.set(0, 0.8, 0);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.0008;
  scene.add(keyLight, keyLight.target);

  const moon = new THREE.DirectionalLight(0x7688b0, 0.55);
  moon.position.set(-2, 4.4, -7);
  moon.target.position.set(0, 0.8, 1.5);
  scene.add(moon, moon.target);

  // a soft, initially dark light reserved for the girl
  const girlLight = new THREE.SpotLight(0xffe6bd, 0, 7, 0.5, 0.7, 1.8);
  girlLight.position.set(0, 3.6, 3.4);
  girlLight.target.position.set(0, 1.1, 1.55);
  scene.add(girlLight, girlLight.target);

  return {
    group: room,
    wallMat,
    skyUniforms,
    curtainUniform,
    curtainBreath,
    chandleFlames,
    hemi,
    keyLight,
    moon,
    girlLight,
    size: ROOM,
  };
}

// a candle flame: emissive teardrop + halo sprite, flickered by atmosphere.js
export function makeFlame(scale = 1) {
  const g = new THREE.Group();
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffc873, toneMapped: false });
  const core = new THREE.Mesh(new THREE.ConeGeometry(0.016 * scale, 0.07 * scale, 8), flameMat);
  core.position.y = 0.035 * scale;
  g.add(core);
  const inner = new THREE.Mesh(
    new THREE.ConeGeometry(0.008 * scale, 0.04 * scale, 8),
    new THREE.MeshBasicMaterial({ color: 0xfff4d6, toneMapped: false })
  );
  inner.position.y = 0.028 * scale;
  g.add(inner);
  g.userData.isFlame = true;
  g.userData.seed = Math.random() * 100;
  return g;
}
