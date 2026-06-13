// Entirely synthesized sound: a low room tone, a soft bell when a
// question is asked or answered, a deeper seal when the room accepts it,
// and a slow swell for the finale. No samples, no files.

const SCALE = [220.0, 246.94, 293.66, 329.63, 392.0, 440.0, 493.88, 587.33, 659.25, 783.99]; // A minor pentatonic-ish ladder

export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;

  function start() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);

    // room tone: filtered noise
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02; // brownish
      data[i] = last * 3.5;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 180;
    const ng = ctx.createGain();
    ng.gain.value = 0.05;
    noise.connect(lp).connect(ng).connect(master);
    noise.start();

    // a faint hearth drone, slightly detuned
    for (const [f, g] of [[55, 0.02], [82.6, 0.012]]) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      const og = ctx.createGain();
      og.gain.value = g;
      o.connect(og).connect(master);
      o.start();
    }
  }

  function bell(freq, gain = 0.12, dur = 2.2, when = 0) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = freq;
    const o2 = ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.value = freq * 2.01; // soft inharmonic shimmer
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const g2 = ctx.createGain();
    g2.gain.value = 0.25;
    o.connect(g);
    o2.connect(g2).connect(g);
    g.connect(master);
    o.start(t);
    o2.start(t);
    o.stop(t + dur + 0.1);
    o2.stop(t + dur + 0.1);
  }

  return {
    start,
    // each archetype speaks on her own degree of the ladder
    voice(id, kind) {
      const idx = Math.abs([...id].reduce((a, c) => a + c.charCodeAt(0), 0)) % SCALE.length;
      bell(SCALE[idx] * (kind === 'answer' ? 0.5 : 1), 0.08, 2.6);
    },
    // the room accepting an answer: a low fifth that grows with progress
    seal(count) {
      bell(110, 0.1, 3.2);
      bell(165, 0.07, 3.2, 0.12);
      if (count >= 10) bell(220, 0.07, 4, 0.3);
    },
    swell() {
      if (!ctx || muted) return;
      [110, 165, 220, 277.18, 329.63].forEach((f, i) => bell(f, 0.06, 9, i * 0.9));
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.9;
      return muted;
    },
  };
}
