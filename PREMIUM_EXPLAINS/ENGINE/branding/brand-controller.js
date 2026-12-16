import { easeOutCubic, subRange } from '../animation/easing-core.js';

export function createBrandController({ endcardEl, logoEl, lineEl, topBrandEl, watermarkEl, endStart = 85.4, fadeSec = 0.65 }) {
  function update(t) {
    if (t >= endStart && endcardEl) {
      const ep = easeOutCubic(subRange(t, endStart, endStart + fadeSec));
      const logoP = easeOutCubic(subRange(t, endStart + 0.05, endStart + fadeSec));
      const lp = easeOutCubic(subRange(t, endStart + 0.20, endStart + fadeSec + 0.25));
      endcardEl.style.opacity = ep.toFixed(3);
      endcardEl.style.transform = `scale(${(0.96 + ep * 0.04).toFixed(4)})`;
      if (logoEl) {
        logoEl.style.opacity = logoP.toFixed(3);
        logoEl.style.transform = `scale(${(0.88 + logoP * 0.12).toFixed(4)})`;
      }
      if (lineEl) lineEl.style.transform = `scaleX(${lp.toFixed(3)})`;
      if (topBrandEl) topBrandEl.style.opacity = (1 - ep).toFixed(3);
      if (watermarkEl) watermarkEl.style.opacity = (0.86 * (1 - ep)).toFixed(3);
    } else {
      if (endcardEl) endcardEl.style.opacity = '0';
      if (logoEl) logoEl.style.opacity = '0';
      if (topBrandEl) topBrandEl.style.opacity = '1';
      if (watermarkEl) watermarkEl.style.opacity = '0.86';
    }
  }
  return { update };
}
