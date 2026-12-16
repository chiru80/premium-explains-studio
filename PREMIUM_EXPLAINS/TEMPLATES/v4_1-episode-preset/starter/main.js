/**
 * PREMIUM EXPLAINS V4.1 — Starter Documentary Composition
 * Wires template selector, StudioCove daylight stage, Three.js PBR lighting,
 * spline camera rig, CTC Telugu subtitles, and safe-zone brand endcard.
 */
import { createCinematicRenderer } from './assets/pe/ENGINE/three/cinematic-renderer.js';
import { createLightingV2 } from './assets/pe/ENGINE/lighting/lighting-presets.js';
import { createPbrMaterials } from './assets/pe/ENGINE/materials/pbr-materials.js';
import { createSplineCameraRig } from './assets/pe/ENGINE/camera/continuous-rig.js';
import { createSceneTransitions } from './assets/pe/ENGINE/transitions/scene-transitions.js';
import { createTeluguSubtitles } from './assets/pe/ENGINE/subtitles/telugu-subtitles.js';
import { createBrandController } from './assets/pe/ENGINE/branding/brand-controller.js';
import { attachHyperframesBridge } from './assets/pe/ENGINE/hyperframes/timeline-bridge.js';
import { selectStoryboardTemplates } from './assets/pe/ENGINE/templates/template-selector.js';
import { createStudioCove, createContactShadow } from './assets/pe/ENGINE/three/cinema-shaders.js';
import { SUB_CUES } from './caption-cues.js';
import { SCENE_TIMINGS } from './scene-timings.js';

const DURATION = SCENE_TIMINGS.duration_sec;

// Validate storyboard scene roles via V4.1 smart selector
window.__v41Plan = selectStoryboardTemplates(
  Object.values(SCENE_TIMINGS.scenes).map((sc) => ({
    sceneId: sc.scene_id,
    narration: sc.narration_text,
    subject: sc.title,
    action: 'Camera tracks across 3D documentary subject',
    environment: 'Studio environment',
    durationSec: sc.end_time - sc.start_time,
    roleHint: sc.scene_id === '01' ? 'hook' : 'explainer',
  }))
);

let applySeek = () => {};
const { registerBuildReady } = attachHyperframesBridge({
  duration: DURATION,
  onSeek: (t) => applySeek(t),
});

const initPromise = (async () => {
  const canvas = document.getElementById('gl-canvas');
  const pillLabel = document.getElementById('pill-label');
  const pillDot = document.getElementById('pill-dot');

  const cinematic = await createCinematicRenderer(canvas, {
    width: 1080,
    height: 1920,
    bloomThreshold: 1.08,
    bloomStrength: 0.11,
  });
  const { THREE } = cinematic;

  await Promise.all([
    cinematic.loadHDRI('blue_photo_studio', './assets/pe/ASSETS/hdri/blue_photo_studio_1k.hdr'),
    cinematic.loadHDRI('artist_workshop', './assets/pe/ASSETS/hdri/artist_workshop_1k.hdr'),
    cinematic.registerStudioSoftbox('studio_softbox'),
  ]);

  const lighting = createLightingV2(THREE, cinematic);
  const mats = await createPbrMaterials(THREE, cinematic.texLoader, './assets/pe/ASSETS/textures', { industrial: true });

  // Starter Studio Stage (extend per topic using ENGINE/environments)
  const stageHero = new THREE.Group();
  stageHero.add(createStudioCove(THREE, { width: 20, flatDepth: 3.4, radius: 4.5, color: 0xe6e0d4 }));
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.4, 1.0), mats.walnutWood);
  pedestal.position.y = 0.2;
  pedestal.castShadow = true;
  pedestal.receiveShadow = true;
  stageHero.add(pedestal, createContactShadow(THREE, { width: 1.8, depth: 1.2, opacity: 0.35 }));
  cinematic.scene.add(stageHero);

  const rig = createSplineCameraRig(THREE, cinematic.camera, { isPortrait: true });
  const segs = rig.compileSegments([
    {
      start: 0,
      end: DURATION,
      posPoints: [[-0.5, 1.3, 2.8], [0.0, 1.25, 2.5], [0.5, 1.2, 2.6]],
      lookPoints: [[0, 0.5, 0], [0, 0.5, 0], [0, 0.5, 0]],
      fovStart: 40,
      fovEnd: 38,
      lighting: 'golden_industrial_daylight',
      focus: [0, 0.4, 0],
      focusRadius: 3.2,
    },
  ]);

  const transitions = createSceneTransitions(
    document.getElementById('wipe-overlay'),
    [],
    { shutterEl: document.getElementById('shutter-overlay') }
  );

  const subtitles = createTeluguSubtitles({
    containerEl: document.getElementById('sub-wrap'),
    textEl: document.getElementById('sub-text'),
    cues: SUB_CUES,
  });

  const endStart = Math.max(0.5, DURATION - 2.65);
  const brandCtrl = createBrandController({
    endcardEl: document.getElementById('brand-endcard'),
    logoEl: document.getElementById('endcard-logo'),
    lineEl: document.getElementById('endcard-line'),
    topBrandEl: document.getElementById('top-brand'),
    watermarkEl: document.getElementById('watermark'),
    endStart,
    fadeSec: 0.35,
  });

  let activeLighting = '';
  function applyTime(rawT) {
    const t = Math.max(0, Math.min(DURATION, rawT));
    stageHero.visible = t < endStart + 0.4;

    rig.evaluate(segs, t, {
      onFocus: (seg) => {
        if (seg.lighting && activeLighting !== seg.lighting) {
          activeLighting = seg.lighting;
          lighting.apply(seg.lighting, 0);
        }
        if (seg.focus) {
          lighting.setShadowFocus(seg.focus[0], seg.focus[1], seg.focus[2], seg.focusRadius || 3.0);
        }
      },
    });

    if (pillLabel && pillDot) {
      pillLabel.textContent = '01 · V4.1 DOCUMENTARY';
      pillDot.style.background = '#D6B779';
    }

    transitions.update(t);
    subtitles.update(t);
    brandCtrl.update(t);
    if (t < endStart + 0.4) {
      cinematic.renderFrame();
    }
  }

  cinematic.renderer.compile(cinematic.scene, cinematic.camera);
  applySeek = applyTime;
  applyTime(0);
})();

registerBuildReady(initPromise);
initPromise.catch((err) => console.error('V4.1 Boot Error:', err));
