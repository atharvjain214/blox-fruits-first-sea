export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
export const dist2 = (ax, ay, bx, by) => (bx - ax) * (bx - ax) + (by - ay) * (by - ay);
export const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const randInt = (a, b) => Math.floor(rand(a, b + 1));
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export const fmt = (n) => Math.round(n).toLocaleString('en-US');
export const fmtTime = (sec) => {
  sec = Math.max(0, Math.ceil(sec));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};
export const now = () => Date.now();
export const uid = (() => { let i = 0; return (p = 'id') => `${p}_${++i}`; })();
export const escapeHtml = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const normalize = (x, y) => { const l = Math.hypot(x, y) || 1; return { x: x / l, y: y / l }; };
export const angleDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
export const normAngle = (a) => { a %= TAU; return a < 0 ? a + TAU : a; };

export function seededRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
export function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

// Lightweight WebAudio synth for game feedback. No audio files are used.
export const sfx = {
  ctx: null,
  muted: false,
  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  },
  tone(freq, dur = 0.12, type = 'sine', vol = 0.06, slide = 0, delay = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  },
  noise(dur = 0.15, vol = 0.05, freq = 800) {
    const ctx = this.ensure();
    if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = freq;
    const g = ctx.createGain(); g.gain.value = vol;
    src.connect(filt); filt.connect(g); g.connect(ctx.destination);
    src.start();
  },
  play(name) {
    if (this.muted) return;
    switch (name) {
      case 'click': this.tone(520, 0.05, 'triangle', 0.035); break;
      case 'hit': this.noise(0.07, 0.045, 1400); this.tone(180, 0.07, 'square', 0.025, -60); break;
      case 'slash': this.noise(0.12, 0.05, 2600); this.tone(700, 0.08, 'sawtooth', 0.02, -380); break;
      case 'skill': this.tone(360, 0.16, 'sawtooth', 0.035, 320); break;
      case 'explode': this.noise(0.35, 0.09, 420); this.tone(90, 0.32, 'sine', 0.08, -50); break;
      case 'shoot': this.tone(640, 0.08, 'triangle', 0.035, -260); break;
      case 'hurt': this.noise(0.16, 0.07, 500); this.tone(140, 0.16, 'sawtooth', 0.045, -70); break;
      case 'pickup': this.tone(880, 0.08, 'triangle', 0.045); this.tone(1320, 0.1, 'triangle', 0.035, 0, 0.06); break;
      case 'coin': this.tone(1200, 0.06, 'square', 0.025); this.tone(1600, 0.08, 'square', 0.022, 0, 0.05); break;
      case 'levelup': [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.055, 0, i * 0.09)); break;
      case 'quest': [440, 554, 659, 880].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.05, 0, i * 0.08)); break;
      case 'boss': [110, 87, 110, 146].forEach((f, i) => this.tone(f, 0.3, 'sawtooth', 0.055, 0, i * 0.16)); break;
      case 'sail': this.noise(0.4, 0.035, 600); this.tone(220, 0.25, 'sine', 0.03, 60); break;
      case 'buy': this.tone(660, 0.1, 'triangle', 0.04); this.tone(990, 0.16, 'triangle', 0.04, 0, 0.08); break;
      case 'error': this.tone(170, 0.13, 'square', 0.035, -40); break;
      case 'freeze': this.tone(1500, 0.2, 'sine', 0.04, -700); break;
      case 'win': [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.35, 'triangle', 0.06, 0, i * 0.13)); break;
      default: this.tone(440, 0.05, 'sine', 0.03);
    }
  },
};
