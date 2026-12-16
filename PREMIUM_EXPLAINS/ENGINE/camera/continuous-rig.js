/**
 * Engine 2.5: Continuous Spline Camera Rig & Deterministic Speed-Ramp Choreography
 * Supports zero-cut multi-beat camera flights across one continuous 3D world,
 * matched speed-ramps, organic drift, and dual 9:16 / 16:9 FOV compensation.
 */
import { clamp, easeInOutCubic, easeOutCubic, Easing, lerp, noise2D, smoothstep } from '../animation/easing-core.js';

export function createSplineCameraRig(THREE, camera, { isPortrait = true } = {}) {
  const tmpPos = new THREE.Vector3();
  const tmpLook = new THREE.Vector3();

  function buildCurve(points) {
    const vecs = points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    return new THREE.CatmullRomCurve3(vecs, false, 'catmullrom', 0.42);
  }

  function resolveEase(name) {
    if (typeof name === 'function') return name;
    if (name === 'smoothstep') return (u) => smoothstep(u);
    if (name === 'easeOutCubic') return easeOutCubic;
    if (name && Easing[name]) return Easing[name];
    return easeInOutCubic;
  }

  /**
   * Prepare normalized camera segments once at startup:
   * Each segment has { start, end, posPoints, lookPoints, fovFrom, fovTo, ease, driftAmp }
   */
  function compileSegments(segments) {
    return segments.map((s) => ({
      ...s,
      posCurve: buildCurve(s.posPoints),
      lookCurve: buildCurve(s.lookPoints),
      easeFn: resolveEase(s.ease),
    }));
  }

  function evaluate(compiledSegments, t, { onFocus } = {}) {
    if (!compiledSegments || compiledSegments.length === 0) return;
    let active = compiledSegments[compiledSegments.length - 1];
    for (const seg of compiledSegments) {
      if (t <= seg.end) {
        active = seg;
        break;
      }
    }

    const rawU = clamp((t - active.start) / Math.max(0.001, active.end - active.start));
    const u = active.easeFn(rawU);

    active.posCurve.getPoint(u, tmpPos);
    active.lookCurve.getPoint(u, tmpLook);

    const drift = active.driftAmp ?? 0.03;
    if (drift > 0) {
      tmpPos.x += noise2D(t * 0.45, 1.7, 303) * drift;
      tmpPos.y += noise2D(3.1, t * 0.37, 409) * drift * 0.65;
    }

    const baseFov = lerp(active.fovFrom ?? 42, active.fovTo ?? active.fovFrom ?? 42, u);
    const targetFov = isPortrait ? baseFov : Math.max(26, baseFov - 8);
    if (Math.abs(camera.fov - targetFov) > 0.02) {
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
    }

    camera.position.copy(tmpPos);
    camera.lookAt(tmpLook);

    if (onFocus) {
      onFocus(tmpLook, active);
    }
    return { segment: active, u, look: tmpLook };
  }

  return { compileSegments, evaluate };
}
