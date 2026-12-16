import * as THREE from 'three';
import { createCinematicRenderer, createSkyCyclorama } from './assets/pe/ENGINE/three/cinematic-renderer.js';
import { createPbrMaterials } from './assets/pe/ENGINE/materials/pbr-materials.js';
import { createIndustrialMaterials } from './assets/pe/ENGINE/environments/power-grid-v3.js';
import { createLightingV2 } from './assets/pe/ENGINE/lighting/lighting-presets.js';
import { createSplineCameraRig } from './assets/pe/ENGINE/camera/continuous-rig.js';
import { resolveAspectConfig } from './assets/pe/ENGINE/camera/camera-presets.js';
import { createTeluguSubtitles } from './assets/pe/ENGINE/subtitles/telugu-subtitles.js';
import { createMinimalPillHud } from './assets/pe/ENGINE/typography/spatial-callouts.js';
import { attachHyperframesBridge } from './assets/pe/ENGINE/hyperframes/timeline-bridge.js';
import { createContinuousPowerWorld } from './scene-world.js';
import { SUB_CUES } from './caption-cues.js';

const aspectCfg = resolveAspectConfig();
const cinematic = createCinematicRenderer(document.getElementById('world'), {
  width: aspectCfg.width,
  height: aspectCfg.height,
  bloomThreshold: 1.38,
  bloomStrength: 0.08,
});
const lighting = createLightingV2(THREE, cinematic);
const rig = createSplineCameraRig(THREE, cinematic.camera, { isPortrait: aspectCfg.isPortrait });

const pills = createMinimalPillHud([
  { id: 'pill-plant', start: 7.05, end: 10.25 },
  { id: 'pill-turbine', start: 10.65, end: 14.85 },
]);

const subs = createTeluguSubtitles({
  containerEl: document.getElementById('sub'),
  textEl: document.getElementById('sub-text'),
  cues: SUB_CUES,
});

// Continuous 4-segment spline flight (zero black cuts across the entire 15 seconds!)
const cameraSegments = rig.compileSegments([
  {
    name: 'room_switch_to_street',
    start: 0.0,
    end: 3.60,
    posPoints: [
      [0.32, 1.44, 37.98],
      [0.42, 1.46, 38.10],
      [0.95, 1.95, 40.40],
      [1.85, 3.25, 43.20],
    ],
    lookPoints: [
      [0.72, 1.40, 36.22],
      [0.35, 1.68, 36.50],
      [0.25, 1.85, 36.20],
      [1.20, 2.50, 34.00],
    ],
    fovFrom: 38,
    fovTo: 44,
    ease: 'easeInOutCubic',
    driftAmp: 0.015,
  },
  {
    name: 'valley_flight_to_plant',
    start: 3.60,
    end: 7.00,
    posPoints: [
      [1.85, 3.25, 43.20],
      [9.50, 11.40, 29.00],
      [14.80, 14.20, 14.50],
      [19.20, 13.20, 5.80],
    ],
    lookPoints: [
      [1.20, 2.50, 34.00],
      [0.80, 6.20, 18.00],
      [-1.20, 4.40, -3.00],
      [-2.80, 5.20, -16.50],
    ],
    fovFrom: 44,
    fovTo: 50,
    ease: 'smoothstep',
    driftAmp: 0.03,
  },
  {
    name: 'plant_hero_scale_orbit',
    start: 7.00,
    end: 10.40,
    posPoints: [
      [19.20, 13.20, 5.80],
      [16.80, 9.20, -0.80],
      [11.00, 4.20, -4.00],
    ],
    lookPoints: [
      [-2.80, 5.20, -16.50],
      [0.40, 4.10, -14.80],
      [5.30, 2.35, -12.60],
    ],
    fovFrom: 50,
    fovTo: 46,
    ease: 'easeInOutCubic',
    driftAmp: 0.025,
  },
  {
    name: 'turbine_hall_cutaway_push',
    start: 10.40,
    end: 15.00,
    posPoints: [
      [11.00, 4.20, -4.00],
      [8.80, 3.45, -4.60],
      [7.40, 3.20, -4.90],
    ],
    lookPoints: [
      [5.30, 2.35, -12.60],
      [6.10, 2.30, -12.80],
      [6.25, 2.30, -13.00],
    ],
    fovFrom: 46,
    fovTo: 45,
    ease: 'easeOutCubic',
    driftAmp: 0.018,
  },
]);

let world = null;
let ready = false;

function renderAt(t) {
  if (!ready) return;
  lighting.apply('engine25_coastal_daylight', t * 0.012);
  world.animate(t);
  const res = rig.evaluate(cameraSegments, t);
  if (res) {
    lighting.setShadowFocus(res.look.x, 0, res.look.z, t < 3.8 ? 8 : 22);
  }
  pills.update(t);
  subs.update(t);
  cinematic.renderFrame();
}

const { registerBuildReady } = attachHyperframesBridge({
  duration: 15,
  onSeek: (t) => renderAt(t),
});

async function init() {
  await cinematic.loadHDRI('outdoor_daylight', './assets/pe/ASSETS/hdri/outdoor_daylight_1k.hdr');
  const [mats, indMats] = await Promise.all([
    createPbrMaterials(THREE, cinematic.texLoader, './assets/pe/ASSETS/textures', { industrial: false }),
    createIndustrialMaterials(cinematic.texLoader, './assets/pe/ASSETS/textures'),
  ]);

  const sky = createSkyCyclorama({
    zenith: '#1e3a5f',
    horizon: '#a3bdd6',
    ground: '#3a4a3b',
    sunDir: [0.55, 0.35, -0.75],
    sunGlow: '#fde68a',
  });
  cinematic.scene.add(sky.mesh);

  world = createContinuousPowerWorld(mats, indMats);
  cinematic.scene.add(world.root);

  ready = true;
  renderAt(0);
  registerBuildReady();
}

init().catch((err) => console.error('Proto Init Error:', err));
