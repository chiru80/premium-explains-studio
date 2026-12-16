import { clamp, easeOutCubic, windowEnvelope } from '../animation/easing-core.js';

export function createTeluguSubtitles({ containerEl, textEl, cues }) {
  let lastIdx = -2;
  let wordNodes = [];
  let activeWords = [];

  function update(t) {
    if (!containerEl || !textEl) return;
    let idx = -1;
    for (let i = 0; i < cues.length; i++) {
      const c = cues[i];
      const s = Array.isArray(c) ? c[0] : c.start;
      const e = Array.isArray(c) ? c[1] : c.end;
      if (t >= s && t <= e) {
        idx = i;
        break;
      }
    }

    if (idx !== lastIdx) {
      lastIdx = idx;
      wordNodes = [];
      activeWords = [];
      if (idx < 0) {
        textEl.innerHTML = '';
      } else {
        const c = cues[idx];
        if (Array.isArray(c)) {
          textEl.innerHTML = c[2];
        } else {
          textEl.innerHTML = '';
          activeWords = c.words || [];
          activeWords.forEach((w, wi) => {
            const span = document.createElement('span');
            span.className = 'cap-word';
            span.textContent = w[2];
            textEl.appendChild(span);
            if (wi < activeWords.length - 1) {
              textEl.appendChild(document.createTextNode(' '));
            }
            wordNodes.push(span);
          });
        }
      }
    }

    if (idx >= 0) {
      const c = cues[idx];
      const s = Array.isArray(c) ? c[0] : c.start;
      const e = Array.isArray(c) ? c[1] : c.end;
      const enterP = easeOutCubic(clamp((t - s) / 0.04));
      const exitP = clamp((t - (e - 0.03)) / 0.03);
      const env = windowEnvelope(t, s, e, 0.025);
      const baseY = (1 - enterP) * 4 - exitP * 2;
      containerEl.style.opacity = env.toFixed(3);
      containerEl.style.transform = `translate3d(0, ${baseY.toFixed(2)}px, 0)`;

      // Sentence fallback mode: display stable uniform text with zero unreliable per-word jump
      if (c.mode === 'sentence') {
        for (let i = 0; i < wordNodes.length; i++) {
          wordNodes[i].classList.remove('is-active');
        }
        return;
      }

      // Acoustic-verified word highlighter: strictly wait for verified onset w0 (never jump early)
      let activeIdx = -1;
      for (let i = 0; i < activeWords.length; i++) {
        const [w0, w1] = activeWords[i];
        if (t >= w0 && t <= w1 + 0.025) {
          activeIdx = i;
          break;
        }
      }
      // Hold already-spoken word cleanly across micro-pauses until the next word onset w0 arrives
      if (activeIdx < 0 && activeWords.length > 0) {
        for (let i = activeWords.length - 1; i >= 0; i--) {
          if (t >= activeWords[i][0]) {
            activeIdx = i;
            break;
          }
        }
      }

      for (let i = 0; i < wordNodes.length; i++) {
        const node = wordNodes[i];
        if (i === activeIdx) {
          node.classList.add('is-active');
        } else {
          node.classList.remove('is-active');
        }
      }
    } else {
      containerEl.style.opacity = '0';
    }
  }

  return { update };
}
