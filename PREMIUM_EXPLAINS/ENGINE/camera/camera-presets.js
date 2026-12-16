import { clamp, easeInOutCubic, easeOutCubic, lerp, noise2D } from '../animation/easing-core.js';

export const ASPECT_CONFIGS = {
  '9:16': { width: 1080, height: 1920, isPortrait: true, safeX: 72, safeTop: 140, safeBottom: 220 },
  '16:9': { width: 1920, height: 1080, isPortrait: false, safeX: 96, safeTop: 72, safeBottom: 92 },
};

export function resolveAspectConfig(aspectParam = null) {
  const raw = aspectParam ?? (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('aspect') : null);
  const key = raw === '16:9' || raw === 'landscape' ? '16:9' : '9:16';
  return { aspect: key, ...ASPECT_CONFIGS[key] };
}

export function createCameraSystem(camera) {
  function setShot({
    preset = 'dolly_in',
    p = 0,
    t = 0,
    from = [0, 1.5, 3],
    to = [0, 1.4, 2.2],
    lookFrom = [0, 1.1, 0],
    lookTo = [0, 1.1, 0],
    center = [0, 1.2, 0],
    radius = 4,
    radiusFrom = null,
    radiusTo = null,
    heightFrom = 2.0,
    heightTo = 1.6,
    angleFrom = -0.3,
    angleTo = 0.3,
    fov = 38,
    fovFrom = null,
    fovTo = null,
    driftAmp = 0,
    seed = 77,
  }) {
    const clampedP = clamp(p);
    const eased = preset === 'macro_closeup' ? easeOutCubic(clampedP) : easeInOutCubic(clampedP);
    const targetFov = fovFrom !== null && fovTo !== null ? lerp(fovFrom, fovTo, eased) : fov;

    if (Math.abs(camera.fov - targetFov) > 0.01) {
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
    }

    const dx = driftAmp > 0 ? noise2D(t * 0.42, 1.3, seed) * driftAmp : 0;
    const dy = driftAmp > 0 ? noise2D(2.7, t * 0.38, seed + 11) * driftAmp * 0.7 : 0;

    if (preset === 'orbit_shot') {
      const ang = lerp(angleFrom, angleTo, eased);
      const h = lerp(heightFrom, heightTo, eased);
      const rad = radiusFrom !== null && radiusTo !== null ? lerp(radiusFrom, radiusTo, eased) : radius;
      camera.position.set(center[0] + Math.sin(ang) * rad + dx, h + dy, center[2] + Math.cos(ang) * rad);
      camera.lookAt(center[0], center[1], center[2]);
      return;
    }

    camera.position.set(
      lerp(from[0], to[0], eased) + dx,
      lerp(from[1], to[1], eased) + dy,
      lerp(from[2], to[2], eased)
    );
    camera.lookAt(lerp(lookFrom[0], lookTo[0], eased), lerp(lookFrom[1], lookTo[1], eased), lerp(lookFrom[2], lookTo[2], eased));
  }
  return { setShot };
}
