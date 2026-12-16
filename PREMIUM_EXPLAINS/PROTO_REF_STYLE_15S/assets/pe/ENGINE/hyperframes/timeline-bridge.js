/**
 * Engine 2.0: HyperFrames Readiness & Deterministic Timeline Bridge
 * Ensures async HDRI/GLTF/Texture loading finishes via window.__hf.buildReady before capture.
 */
export function attachHyperframesBridge({ duration, onSeek }) {
  window.__timelines = window.__timelines || {};
  const tl = window.gsap.timeline({ paused: true });
  tl.to({}, { duration }, 0);
  window.__timelines.main = tl;

  window.addEventListener('hf-seek', (e) => {
    onSeek(e.detail.time);
  });

  function registerBuildReady(promise) {
    window.__hf = window.__hf || {};
    window.__hf.buildReady = window.__hf.buildReady || {};
    window.__hf.buildReady.engine2 = promise;
  }

  return { tl, registerBuildReady };
}
