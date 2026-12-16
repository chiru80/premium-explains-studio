import * as THREE from 'three';
import { createCinematicRenderer, createSkyCyclorama } from './assets/pe/engine/three/cinematic-renderer.js';
import { createPbrMaterials } from './assets/pe/engine/materials/pbr-materials.js';
import { createLightingV2 } from './assets/pe/engine/lighting/lighting-presets.js';
import { createCameraSystem } from './assets/pe/engine/camera/camera-presets.js';
import { createSplineCameraRig } from './assets/pe/engine/camera/continuous-rig.js';
import { createContinuousPowerWorld } from './continuous-intro-world.js';
import { createNationalGridMapV2 } from './assets/pe/engine/environments/power-grid-v2.js';
import {
  createIndustrialMaterials,
  createIndianPowerStationV3,
  createTurbineGeneratorV3,
  createStepUpTransformerV3,
  createTransmissionCorridorV3,
} from './assets/pe/engine/environments/power-grid-v3.js';
import {
  createReceivingSubstationV3,
  createDistributionFeederV3,
  createLocalTransformerV3,
} from './assets/pe/engine/environments/distribution-grid-v3.js';
import {
  createHouseholdVoltageV2,
  createHomeSwitchRoomV2,
} from './assets/pe/engine/environments/grid-home-v2.js';
import {
  createMeterPanelV3,
  createElectricalSafetyV3,
} from './assets/pe/engine/environments/home-safety-v3.js';
import { attachHyperframesBridge } from './assets/pe/engine/hyperframes/timeline-bridge.js';
import { createEditorialHud } from './assets/pe/engine/typography/editorial-hud.js';
import { createSceneTransitions } from './assets/pe/engine/transitions/scene-transitions.js';
import { createTeluguSubtitles } from './assets/pe/engine/subtitles/telugu-subtitles.js';
import { createBrandController } from './assets/pe/engine/branding/brand-controller.js';
import { clamp, easeInOutCubic, subRange } from './assets/pe/engine/animation/easing-core.js';
import {
  resolveTimelineState,
  buildHudItemsFromTimeline,
  buildTransitionCutsFromTimeline,
} from './assets/pe/engine/sync/storyboard-timeline.js';
import { STORYBOARD_TIMELINE } from './storyboard-timeline.js';
import { SUB_CUES } from './caption-cues.js';

const hud = createEditorialHud(
  buildHudItemsFromTimeline(STORYBOARD_TIMELINE, { padStart: 0.16, padEnd: 0.16, shiftY: 10 }).map((it) =>
    it.id === 'ed-01' ? { ...it, start: 0.20, end: 2.95 } : it
  )
);

const rawCuts = buildTransitionCutsFromTimeline(STORYBOARD_TIMELINE).filter((c) => c.time >= 17.5);
const cleanCuts = rawCuts.map((c) => ({ ...c, mode: 'flash', duration: 0.14, peak: 0.22 }));
const transitions = createSceneTransitions(
  document.getElementById('wipe-overlay'),
  cleanCuts,
  { shutterEl: document.getElementById('shutter-overlay') }
);

const subs = createTeluguSubtitles({
  containerEl: document.getElementById('sub'),
  textEl: document.getElementById('sub-text'),
  cues: SUB_CUES,
});

const brand = createBrandController({
  endcardEl: document.getElementById('endcard-inner'),
  logoEl: document.getElementById('end-logo'),
  lineEl: document.getElementById('endcard-line'),
  topBrandEl: document.getElementById('top-brand'),
  watermarkEl: document.getElementById('watermark'),
  endStart: STORYBOARD_TIMELINE.brand_endcard_start_sec ?? 85.38,
});

const cinematic = createCinematicRenderer(document.getElementById('world'), {
  width: STORYBOARD_TIMELINE.width || 1080,
  height: STORYBOARD_TIMELINE.height || 1920,
  bloomThreshold: 1.35,
  bloomStrength: 0.08,
});
const sky = createSkyCyclorama({
  zenith: '#1e3a5f',
  horizon: '#a3bdd6',
  ground: '#3a4a3b',
  sunDir: [0.55, 0.35, -0.75],
  sunGlow: '#fde68a',
});
sky.mesh.visible = false;
cinematic.scene.add(sky.mesh);

const lighting = createLightingV2(THREE, cinematic);
const camSys = createCameraSystem(cinematic.camera);
const splineRig = createSplineCameraRig(THREE, cinematic.camera, { isPortrait: true });

// Continuous 5-beat open-world flight across Scenes 01 -> 02 -> 03 (0.00 -> 17.833s, zero cuts!)
const introSegments = splineRig.compileSegments([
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
    end: 6.933,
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
    start: 6.933,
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
    end: 15.10,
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
  {
    name: 'generator_stator_closeup',
    start: 15.10,
    end: 17.833,
    posPoints: [
      [7.40, 3.20, -4.90],
      [8.30, 2.92, -5.60],
      [8.85, 2.75, -6.15],
    ],
    lookPoints: [
      [6.25, 2.30, -13.00],
      [7.55, 2.26, -13.00],
      [8.25, 2.25, -13.00],
    ],
    fovFrom: 45,
    fovTo: 41,
    ease: 'easeInOutCubic',
    driftAmp: 0.014,
  },
]);

const SKY_ENABLED_GROUPS = new Set(['plant_v3', 'xfmr_v3', 'trans_v3', 'sub_v3', 'feeder_v3', 'poleXfmr_v3', 'safety_v3']);

let continuousIntro = null;
let groups = {};
let isReady = false;

function showGroup(key) {
  if (continuousIntro) continuousIntro.root.visible = (key === 'continuous_intro');
  for (const [k, obj] of Object.entries(groups)) {
    obj.group.visible = (k === key);
  }
  sky.mesh.visible = key === 'continuous_intro' || SKY_ENABLED_GROUPS.has(key);
}

function updateSceneBehavior(scene, beat, t, sceneProgress) {
  const key = scene.three_group_key;
  const sp = beat?.state_params || {};

  if (key === 'home') {
    if (scene.scene_id === '01') {
      const swOn = clamp(subRange(t, sp.switchOnStart ?? 0.72, sp.switchOnEnd ?? 1.15));
      groups.home.setSwitchState(swOn, (sp.circuitGlow ?? 0.35) * swOn);
    } else if (scene.scene_id === '12') {
      const swOn = clamp(subRange(t, sp.switchOnStart ?? 68.30, sp.switchOnEnd ?? 68.85));
      const glow = clamp(subRange(t, sp.glowStart ?? 68.70, sp.glowEnd ?? 70.35));
      groups.home.setSwitchState(swOn, glow);
    } else {
      groups.home.setSwitchState(sp.switchOn ?? 1.0, sp.circuitGlow ?? 0.35);
    }
    return;
  }

  const target = groups[key];
  if (!target) return;
  if (typeof target.animate === 'function') {
    target.animate(sceneProgress);
  } else if (typeof target.update === 'function') {
    target.update(sceneProgress);
  } else if (typeof target.updateVoltage === 'function') {
    target.updateVoltage(clamp(sceneProgress * 1.18));
  }
}

function renderAt(t) {
  if (!isReady) return;

  if (t < 17.833 && continuousIntro) {
    showGroup('continuous_intro');
    lighting.apply('engine25_coastal_daylight', t * 0.012);
    continuousIntro.animate(t);
    const res = splineRig.evaluate(introSegments, t);
    if (res) {
      lighting.setShadowFocus(res.look.x, 0, res.look.z, t < 3.8 ? 8 : 22);
    }
    hud.update(t);
    transitions.update(t);
    subs.update(t);
    brand.update(t);
    cinematic.renderFrame();
    return;
  }

  const { scene, sceneProgress, beat, beatProgress } = resolveTimelineState(t, STORYBOARD_TIMELINE);
  if (!scene) return;

  showGroup(scene.three_group_key);

  const activeLighting = beat?.lighting_preset || 'outdoor_daylight';
  lighting.apply(activeLighting, sceneProgress * 0.14);
  lighting.setShadowFocus(0, 0, scene.three_group_key === 'trans_v3' ? -12 : 0, scene.three_group_key === 'trans_v3' ? 24 : 14);

  updateSceneBehavior(scene, beat, t, sceneProgress);

  const shot = beat?.camera_shot || {};
  const camPreset = beat?.camera_preset || 'dolly_in';
  const camProgress = camPreset === 'dolly_out' ? easeInOutCubic(beatProgress) : beatProgress;
  camSys.setShot({
    preset: camPreset,
    p: camProgress,
    t,
    driftAmp: scene.scene_id === '05' ? 0.014 : 0.0,
    ...shot,
  });

  hud.update(t);
  transitions.update(t);
  subs.update(t);
  brand.update(t);
  cinematic.renderFrame();
}

const { registerBuildReady } = attachHyperframesBridge({
  onSeek: renderAt,
  duration: STORYBOARD_TIMELINE.duration_sec || 90,
});

const initPromise = (async () => {
  cinematic.registerStudioSoftbox('studio_softbox');
  await Promise.all([
    cinematic.loadHDRI('artist_workshop', './assets/pe/assets/hdri/artist_workshop_1k.hdr'),
    cinematic.loadHDRI('blue_photo_studio', './assets/pe/assets/hdri/blue_photo_studio_1k.hdr'),
    cinematic.loadHDRI('outdoor_daylight', './assets/pe/assets/hdri/outdoor_daylight_1k.hdr'),
    document.fonts.ready,
  ]);
  const [mats, indMats] = await Promise.all([
    createPbrMaterials(THREE, cinematic.texLoader, './assets/pe/assets/textures', { industrial: true }),
    createIndustrialMaterials(cinematic.texLoader, './assets/pe/ASSETS/textures'),
  ]);

  continuousIntro = createContinuousPowerWorld(mats, indMats);
  continuousIntro.root.visible = false;
  cinematic.scene.add(continuousIntro.root);

  groups = {
    home: createHomeSwitchRoomV2(mats),
    plant_v3: createIndianPowerStationV3(indMats),
    gen_v3: createTurbineGeneratorV3(indMats),
    xfmr_v3: createStepUpTransformerV3(indMats),
    trans_v3: createTransmissionCorridorV3(indMats),
    grid: createNationalGridMapV2(mats),
    sub_v3: createReceivingSubstationV3(indMats),
    feeder_v3: createDistributionFeederV3(indMats),
    poleXfmr_v3: createLocalTransformerV3(indMats),
    v230: createHouseholdVoltageV2(mats),
    meter_v3: createMeterPanelV3(indMats),
    safety_v3: createElectricalSafetyV3(indMats),
  };

  for (const obj of Object.values(groups)) {
    obj.group.visible = false;
    cinematic.scene.add(obj.group);
  }

  isReady = true;
  renderAt(0);
})();

registerBuildReady(initPromise);
