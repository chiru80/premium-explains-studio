import { windowEnvelope } from '../animation/easing-core.js';

export function createEditorialHud(items) {
  const bound = items.map((item) => ({ ...item, el: document.getElementById(item.id) })).filter((x) => x.el);
  function update(t) {
    for (const item of bound) {
      const op = windowEnvelope(t, item.start, item.end, item.fade ?? 0.34);
      item.el.style.opacity = op.toFixed(3);
      item.el.style.transform = `translate3d(0, ${((1 - op) * (item.shiftY ?? 14)).toFixed(2)}px, 0)`;
    }
  }
  return { update };
}
