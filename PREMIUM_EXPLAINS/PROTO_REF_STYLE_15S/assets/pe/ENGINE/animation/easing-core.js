/**
 * PREMIUM EXPLAINS — Deterministic Animation, Easing, PRNG & Procedural Noise Core
 * Preserves all Engine 2.0 signatures while integrating explainer-video deterministic helpers.
 */

export const TAU = Math.PI * 2;
export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a, b, t) => a + (b - a) * t;

export const invLerp = (a, b, v) => {
  if (Math.abs(b - a) < 1e-9) return 0;
  return clamp((v - a) / (b - a), 0, 1);
};

export const subRange = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));

/**
 * Supports both Engine 2.0 1-arg `smoothstep(t)` and 3-arg `smoothstep(edge0, edge1, x)`.
 */
export function smoothstep(a, b, x) {
  const t = b === undefined ? clamp(a) : invLerp(a, b, x);
  return t * t * (3 - 2 * t);
}

export function smootherstep(a, b, x) {
  const t = b === undefined ? clamp(a) : invLerp(a, b, x);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInOutCubic = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

export const Easing = {
  linear: (t) => clamp(t),
  easeInQuad: (t) => { const u = clamp(t); return u * u; },
  easeOutQuad: (t) => { const u = clamp(t); return 1 - (1 - u) * (1 - u); },
  easeInOutQuad: (t) => { const u = clamp(t); return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; },
  easeOutCubic,
  easeInOutCubic,
  easeOutQuart: (t) => 1 - Math.pow(1 - clamp(t), 4),
  easeInOutQuart: (t) => { const u = clamp(t); return u < 0.5 ? 8 * u * u * u * u : 1 - Math.pow(-2 * u + 2, 4) / 2; },
  easeOutExpo: (t) => { const u = clamp(t); return u === 1 ? 1 : 1 - Math.pow(2, -10 * u); },
  easeOutSine: (t) => Math.sin(clamp(t) * Math.PI * 0.5),
  easeInOutSine: (t) => -(Math.cos(Math.PI * clamp(t)) - 1) / 2,
  easeOutBack: (t) => {
    const u = clamp(t);
    const c1 = 1.70158;
    return 1 + (c1 + 1) * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
  },
};

export function windowEnvelope(t, start, end, fade = 0.35) {
  if (t < start || t > end) return 0;
  return Math.min(easeOutCubic(clamp((t - start) / fade)), easeOutCubic(clamp((end - t) / fade)));
}

/**
 * Analytical damped spring (0 -> 1) evaluated deterministically at time t (seconds).
 */
export function spring(t, { stiffness = 180, damping = 18, mass = 1 } = {}) {
  if (t <= 0) return 0;
  const w0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    const env = Math.exp(-zeta * w0 * t);
    return 1 - env * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t));
  }
  const env = Math.exp(-w0 * t);
  return 1 - env * (1 + w0 * t);
}

/**
 * Deterministic Mulberry32 PRNG (never use Math.random() in frame renderers).
 */
export function createRng(seed = 42) {
  let s = typeof seed === 'string'
    ? seed.split('').reduce((a, c) => ((a << 5) - a + c.charCodeAt(0)) | 0, 0)
    : seed | 0;
  if (s === 0) s = 0x6d2b79f5;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2D(ix, iy, seed = 0) {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export function noise2D(x, y, seed = 101) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2D(ix, iy, seed);
  const b = hash2D(ix + 1, iy, seed);
  const c = hash2D(ix, iy + 1, seed);
  const d = hash2D(ix + 1, iy + 1, seed);
  return (lerp(lerp(a, b, ux), lerp(c, d, ux), uy) - 0.5) * 2;
}

export function fbm2D(x, y, octaves = 4, seed = 101) {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * noise2D(x * freq, y * freq, seed + i * 31);
    freq *= 2.02;
    amp *= 0.5;
  }
  return val;
}

export function resolveScene(t, scenes) {
  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i];
    const isLast = i === scenes.length - 1;
    if ((t >= s.start && t < s.end) || (isLast && t >= s.start)) {
      const dur = Math.max(0.05, s.end - s.start);
      const localT = clamp(t - s.start, 0, dur);
      const progress = clamp(localT / dur, 0, 1);
      return { index: i, scene: s, localT, progress, duration: dur, total: scenes.length };
    }
  }
  return { index: 0, scene: scenes[0], localT: 0, progress: 0, duration: 1, total: scenes.length };
}
