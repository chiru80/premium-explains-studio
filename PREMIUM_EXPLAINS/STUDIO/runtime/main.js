/** STUDIO runtime: renders the timeline in data.js. You should not need to edit this per video. */
import { createCinematicRenderer } from '../assets/pe/ENGINE/three/cinematic-renderer.js';
import { attachHyperframesBridge } from '../assets/pe/ENGINE/hyperframes/timeline-bridge.js';
import { createTeluguSubtitles } from '../assets/pe/ENGINE/subtitles/telugu-subtitles.js';
import { createBrandController } from '../assets/pe/ENGINE/branding/brand-controller.js';
import { clamp, easeOutCubic } from '../assets/pe/ENGINE/animation/easing-core.js';
import { createSceneLibrary } from './scenes.js';
import { VIDEO } from './data.js';

const W = 1080;
const H = 1920;
// Screen rectangle reserved for the 3D subject: below the headline, above the captions.
const SAFE = { left: 60, right: 1020, top: 620, bottom: 1125 };
const FOV = 30;

const $ = (id) => document.getElementById(id);
let applySeek = () => {};
const { registerBuildReady } = attachHyperframesBridge({ duration: VIDEO.duration, onSeek: (t) => applySeek(t) });

async function boot() {
  await Promise.all([
    document.fonts.load("800 64px Inter"),
    document.fonts.load("800 64px 'Inter Ext'", '₹'),
    document.fonts.load("800 64px 'Noto Sans Telugu'", 'తెలుగు'),
  ]);

  const cinematic = await createCinematicRenderer($('gl-canvas'), { width: W, height: H, bloomThreshold: 1.0, bloomStrength: 0.18 });
  const { THREE, scene, camera } = cinematic;
  scene.background = new THREE.Color(0x101826);
  scene.fog = new THREE.Fog(0x101826, 22, 60);
  scene.environmentIntensity = 0.55;

  const key = new THREE.DirectionalLight(0xfff1dc, 2.4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, far: 40 });
  key.shadow.camera.updateProjectionMatrix();
  const rim = new THREE.DirectionalLight(0x6aa8ff, 1.6);
  rim.position.set(-5, 3, -5);
  scene.add(key, key.target, rim, new THREE.HemisphereLight(0xbfd4ff, 0x1a1410, 0.6));

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(40, 64),
    new THREE.MeshStandardMaterial({ color: 0x141d2e, roughness: 0.9 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  camera.fov = FOV;
  camera.aspect = W / H;
  // Shift the optical centre so the subject sits in the middle of SAFE, not of the frame.
  camera.setViewOffset(W, H, 0, H / 2 - (SAFE.top + SAFE.bottom) / 2, W, H);
  camera.updateProjectionMatrix();

  const library = createSceneLibrary(THREE);
  const stages = VIDEO.scenes.map((spec) => {
    const built = library[spec.type](spec.params || {});
    scene.add(built.group);

    // Measure at the fully revealed pose, then stand the subject on the floor.
    const span = spec.end - spec.start;
    built.update(Math.max(span, 6), 1);
    built.group.updateMatrixWorld(true);
    const bounds = measure(THREE, built.group);
    built.group.position.y -= bounds.min.y - 0.02;
    bounds.translate(new THREE.Vector3(0, built.group.position.y, 0));
    built.group.visible = false;
    return { ...built, spec, bounds };
  });

  const subtitles = createTeluguSubtitles({ containerEl: $('sub-wrap'), textEl: $('sub-text'), cues: VIDEO.cues });
  const brand = createBrandController({
    endcardEl: $('brand-endcard'),
    logoEl: $('endcard-logo'),
    lineEl: $('endcard-line'),
    topBrandEl: $('top-brand'),
    watermarkEl: $('watermark'),
    endStart: VIDEO.endcardStart,
    fadeSec: 0.4,
  });

  let current = -1;
  applySeek = (raw) => {
    const t = clamp(raw, 0, VIDEO.duration);
    let index = stages.findIndex((s) => t < s.spec.end);
    if (index < 0) index = stages.length - 1;
    const stage = stages[index];
    const { start, end } = stage.spec;
    const local = t - start;
    const progress = clamp(local / (end - start));

    if (index !== current) {
      current = index;
      stages.forEach((s, i) => (s.group.visible = i === index));
      $('headline').textContent = stage.spec.heading || '';
      $('kicker').textContent = `${String(index + 1).padStart(2, '0')} / ${String(stages.length).padStart(2, '0')}`;
      const c = stage.bounds.getCenter(new THREE.Vector3());
      key.target.position.copy(c);
      key.position.set(c.x + 4, c.y + 7, c.z + 6);
    }

    stage.update(local, progress);
    frameCamera(THREE, camera, stage.bounds, progress, index);

    const enter = easeOutCubic(clamp(local / 0.45));
    $('headline').style.opacity = enter.toFixed(3);
    $('headline').style.transform = `translateY(${((1 - enter) * 24).toFixed(1)}px)`;

    // Dip through dark at every internal cut.
    let dip = 0;
    for (let i = 1; i < stages.length; i++) dip = Math.max(dip, 1 - Math.abs(t - stages[i].spec.start) / 0.18);
    $('dip').style.opacity = clamp(dip).toFixed(3);

    subtitles.update(t);
    brand.update(t);
    cinematic.renderFrame();
  };

  applySeek(0);
}

/** Bounds of every mesh and sprite. Sprites are padded by their half width (they face the camera). */
function measure(THREE, root) {
  const bounds = new THREE.Box3();
  root.traverse((o) => {
    if (o.isSprite) {
      const p = o.getWorldPosition(new THREE.Vector3());
      const s = o.getWorldScale(new THREE.Vector3());
      bounds.expandByPoint(p.clone().add(new THREE.Vector3(s.x / 2, s.y / 2, 0)));
      bounds.expandByPoint(p.clone().sub(new THREE.Vector3(s.x / 2, s.y / 2, 0)));
    } else if (o.isMesh) {
      bounds.expandByObject(o);
    }
  });
  return bounds;
}

/** Slow orbit plus push-in, at the exact distance where all eight box corners fit inside SAFE. */
function frameCamera(THREE, camera, bounds, progress, index) {
  const center = bounds.getCenter(new THREE.Vector3());
  const yaw = (index % 2 ? -1 : 1) * (0.34 - 0.5 * progress);
  const pitch = 0.2;
  const toCam = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const up = new THREE.Vector3().crossVectors(toCam, right);
  const focal = H / 2 / Math.tan((FOV * Math.PI) / 360);
  const halfW = (SAFE.right - SAFE.left) / 2;
  const halfH = (SAFE.bottom - SAFE.top) / 2;

  let distance = 2;
  for (let i = 0; i < 8; i++) {
    const p = new THREE.Vector3(
      i & 1 ? bounds.max.x : bounds.min.x,
      i & 2 ? bounds.max.y : bounds.min.y,
      i & 4 ? bounds.max.z : bounds.min.z
    ).sub(center);
    const depth = p.dot(toCam);
    distance = Math.max(distance, depth + (Math.abs(p.dot(right)) * focal) / halfW, depth + (Math.abs(p.dot(up)) * focal) / halfH);
  }
  distance *= 1.07 - 0.07 * easeOutCubic(progress);
  camera.position.copy(center).addScaledVector(toCam, distance);
  camera.lookAt(center);
}

const ready = boot();
registerBuildReady(ready);
ready.catch((err) => console.error('STUDIO boot error:', err));
