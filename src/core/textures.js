import * as THREE from 'three';

// All textures are painted procedurally on canvas — the piece ships
// with no binary assets at all.

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

let _seed = 7;
function rand() {
  _seed = (_seed * 16807) % 2147483647;
  return (_seed - 1) / 2147483646;
}

export function woodTexture(base = '#4a3220', streak = '#2c1c10', light = '#6b4a2e') {
  const [c, ctx] = canvas(512, 512);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  // long grain streaks
  for (let i = 0; i < 160; i++) {
    const y = rand() * 512;
    const wob = rand() * 6;
    ctx.strokeStyle = rand() > 0.5 ? streak : light;
    ctx.globalAlpha = 0.05 + rand() * 0.12;
    ctx.lineWidth = 0.5 + rand() * 2.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) {
      ctx.lineTo(x, y + Math.sin(x * 0.02 + i) * wob);
    }
    ctx.stroke();
  }
  // knots
  ctx.globalAlpha = 0.18;
  for (let i = 0; i < 5; i++) {
    const x = rand() * 512, y = rand() * 512;
    const g = ctx.createRadialGradient(x, y, 1, x, y, 14 + rand() * 12);
    g.addColorStop(0, streak);
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(x - 30, y - 30, 60, 60);
  }
  ctx.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function clothTexture(base = '#9d8a72', weave = '#857257') {
  const [c, ctx] = canvas(256, 256);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  ctx.globalAlpha = 0.1;
  for (let y = 0; y < 256; y += 2) {
    ctx.fillStyle = (y / 2) % 2 ? weave : '#ffffff';
    ctx.fillRect(0, y, 256, 1);
  }
  for (let x = 0; x < 256; x += 2) {
    ctx.fillStyle = (x / 2) % 2 ? weave : '#000000';
    ctx.globalAlpha = 0.05;
    ctx.fillRect(x, 0, 1, 256);
  }
  ctx.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function plasterTexture(base = '#3b332e') {
  const [c, ctx] = canvas(256, 256);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  const img = ctx.getImageData(0, 0, 256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (rand() - 0.5) * 14;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// soft round sprite for dust motes / light motes
export function moteSprite() {
  const [c, ctx] = canvas(64, 64);
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,244,220,1)');
  g.addColorStop(0.35, 'rgba(255,238,200,0.45)');
  g.addColorStop(1, 'rgba(255,238,200,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// the cracked mirror — silver face with crack lines; the same drawing
// doubles as an emissive map so the cracks can later seam with gold.
export function crackedMirrorTextures() {
  const draw = (faceStyle, crackStyle, glow) => {
    const [c, ctx] = canvas(256, 256);
    ctx.fillStyle = faceStyle;
    ctx.fillRect(0, 0, 256, 256);
    if (!glow) {
      const g = ctx.createLinearGradient(0, 0, 256, 256);
      g.addColorStop(0, 'rgba(255,255,255,0.35)');
      g.addColorStop(0.5, 'rgba(255,255,255,0)');
      g.addColorStop(1, 'rgba(180,190,205,0.25)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    }
    ctx.strokeStyle = crackStyle;
    ctx.lineWidth = glow ? 3.4 : 1.6;
    ctx.lineCap = 'round';
    const cx = 148, cy = 96;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      let x = cx, y = cy;
      const segs = 4 + Math.floor(rand() * 3);
      for (let s = 0; s < segs; s++) {
        x += Math.cos(a + (rand() - 0.5) * 0.8) * (18 + rand() * 26);
        y += Math.sin(a + (rand() - 0.5) * 0.8) * (18 + rand() * 26);
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  _seed = 99;
  const map = draw('#aeb6bd', 'rgba(30,32,38,0.9)', false);
  _seed = 99; // identical crack pattern, drawn as light
  const emissive = draw('#000000', '#ffcf7a', true);
  return { map, emissive };
}

export function bookCoverTexture(hex) {
  const [c, ctx] = canvas(128, 128);
  ctx.fillStyle = hex;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = 'rgba(232,185,106,0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, 108, 108);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
