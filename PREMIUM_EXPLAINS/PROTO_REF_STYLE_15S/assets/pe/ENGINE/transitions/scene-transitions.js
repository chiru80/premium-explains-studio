import { clamp, easeInOutCubic, lerp } from '../animation/easing-core.js';

/**
 * Multi-mode deterministic documentary transitions:
 * - 'obsidian' (default V2 cross-fade wipe)
 * - 'shutter' (diagonal editorial navy+gold sweep)
 * - 'flash' (subtle warm exposure flash)
 * - 'iris' (radial obsidian iris close/open)
 */
export function createSceneTransitions(overlayEl, cuts = [], { shutterEl = null } = {}) {
  function update(t) {
    let alpha = 0;
    let bg = '#101216';
    let shutterOp = 0;
    let shutterTransform = 'translate3d(-130%, 0, 0) skewX(-14deg)';
    let clipPath = 'none';

    for (const c of cuts) {
      const half = (c.duration ?? 0.32) * 0.5;
      const dt = t - c.time;
      if (Math.abs(dt) > half) continue;
      const k = 1 - Math.abs(dt) / half;
      const mode = c.mode || 'obsidian';

      if (mode === 'shutter' && shutterEl) {
        const sweep = (dt + half) / (half * 2);
        const xPct = lerp(-125, 125, easeInOutCubic(sweep));
        shutterTransform = `translate3d(${xPct.toFixed(2)}%, 0, 0) skewX(-14deg)`;
        shutterOp = 1;
      } else if (mode === 'flash') {
        alpha = Math.max(alpha, Math.pow(k, 1.8) * (c.peak ?? 0.55));
        bg = c.color || '#F5F3EE';
      } else if (mode === 'iris') {
        const rPct = Math.max(2, (1 - Math.pow(k, 1.35)) * 75);
        alpha = 1;
        bg = c.color || '#101216';
        clipPath = `circle(${rPct.toFixed(1)}% at 50% 50%)`;
      } else {
        alpha = Math.max(alpha, easeInOutCubic(clamp(k)) * (c.peak ?? 0.68));
        bg = c.color || '#101216';
      }
    }

    if (overlayEl) {
      overlayEl.style.background = bg;
      overlayEl.style.opacity = alpha.toFixed(3);
      if (clipPath !== 'none') overlayEl.style.clipPath = clipPath;
      else if (overlayEl.style.clipPath) overlayEl.style.clipPath = '';
    }
    if (shutterEl) {
      shutterEl.style.opacity = shutterOp.toFixed(3);
      shutterEl.style.transform = shutterTransform;
    }
  }
  return { update };
}
