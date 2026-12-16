import { createCinematicRenderer } from './assets/pe/ENGINE/three/cinematic-renderer.js';
import { createLightingV2 } from './assets/pe/ENGINE/lighting/lighting-presets.js';
import { createPbrMaterials } from './assets/pe/ENGINE/materials/pbr-materials.js';
import { createSplineCameraRig } from './assets/pe/ENGINE/camera/continuous-rig.js';
import { createSceneTransitions } from './assets/pe/ENGINE/transitions/scene-transitions.js';
import { createTeluguSubtitles } from './assets/pe/ENGINE/subtitles/telugu-subtitles.js';
import { createBrandController } from './assets/pe/ENGINE/branding/brand-controller.js';
import { attachHyperframesBridge } from './assets/pe/ENGINE/hyperframes/timeline-bridge.js';
import {
  createStudioCove,
  createContactShadow,
  projectWorldToScreen,
  createAtmosphericShaderPlane,
} from './assets/pe/ENGINE/three/cinema-shaders.js';
import { createProcessorCutawayV3 } from './assets/pe/ENGINE/environments/tech-neural-v3.js';
import {
  drawRankedBarChart,
  drawComparisonSplitCard,
} from './assets/pe/ENGINE/typography/infographic-system.js';
import { selectStoryboardTemplates } from './assets/pe/ENGINE/templates/template-selector.js';
import { smoothstep } from './assets/pe/ENGINE/animation/easing-core.js';

const DURATION = 10.0;

// Demonstrate Smart Visual Template Selector driving all 3 prototype categories
const PROTO_PLAN = selectStoryboardTemplates([
  {
    sceneId: '01',
    narration: 'సినిమాటిక్ త్రీడీ స్టూడియో వాతావరణం',
    subject: 'Realistic Hardware Desk on Infinity Studio Cove',
    action: 'Camera tracks across walnut workstation & metallic laptop with soft contact shadow',
    environment: 'Daylight studio infinity cove',
    durationSec: 3.4,
    roleHint: 'hook',
  },
  {
    sceneId: '02',
    narration: 'ప్రాసెసర్ కటవే & ఆప్టికల్ డేటా ఫ్లో',
    subject: 'Silicon Processor Die & Optical Memory Buses',
    action: 'Sapphire lid lifts smoothly revealing 16 compute cores and optical electron streams',
    environment: 'Engineering softbox cutaway studio',
    durationSec: 3.4,
    roleHint: 'cutaway',
  },
  {
    sceneId: '03',
    narration: 'యానిమేటెడ్ డేటా ఇన్ఫోగ్రాఫిక్స్ & పోలిక',
    subject: 'Ranked Speed Chart & Split Comparison Card',
    action: 'Bars animate with spring physics while slider reveals execution speedup',
    environment: 'Atmospheric GLSL shader backdrop',
    durationSec: 3.2,
    roleHint: 'data',
  },
]);
window.__PROTO_TEMPLATE_PLAN = PROTO_PLAN;

const CUES = [
  {
    start: 0.15, end: 3.25,
    text: 'Cinematic 3D Studio',
    words: [[0.15, 1.15, 'Cinematic'], [1.15, 2.15, '3D'], [2.15, 3.25, 'Studio']],
  },
  {
    start: 3.55, end: 6.65,
    text: 'Silicon Core Cutaway',
    words: [[3.55, 4.55, 'Silicon'], [4.55, 5.55, 'Core'], [5.55, 6.65, 'Cutaway']],
  },
  {
    start: 6.85, end: 7.50,
    text: 'Grid Voltage Scaling',
    words: [[6.85, 7.05, 'Grid'], [7.05, 7.28, 'Voltage'], [7.28, 7.50, 'Scaling']],
  },
];

let applySeek = () => {};
const { registerBuildReady } = attachHyperframesBridge({
  duration: DURATION,
  onSeek: (t) => applySeek(t),
});

const initPromise = (async () => {
  const canvas = document.getElementById('gl-canvas');
  const infoCanvas = document.getElementById('infographic-canvas');
  const infoCtx = infoCanvas.getContext('2d');
  const call1 = document.getElementById('call-1');
  const call2 = document.getElementById('call-2');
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

  // ACT 1 (x = 0): Physical Daylight Studio Cove + Walnut Stand + GLTF Laptop
  const bay1 = new THREE.Group();
  cinematic.scene.add(bay1);

  const cove = createStudioCove(THREE, { width: 22, flatDepth: 3.4, radius: 5.0, color: 0xe8e4dc });
  bay1.add(cove);

  // Full studio oak workbench tabletop so lower-third frames warm wood instead of glare
  const benchDesk = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.36, 2.2), mats.walnutWood);
  benchDesk.position.set(0, 0.18, 0.25);
  benchDesk.castShadow = true;
  benchDesk.receiveShadow = true;
  const brassInlay = new THREE.Mesh(new THREE.BoxGeometry(5.62, 0.016, 2.22), mats.champagneBrass);
  brassInlay.position.set(0, 0.362, 0.25);
  bay1.add(benchDesk, brassInlay, createContactShadow(THREE, { width: 1.85, depth: 1.25, opacity: 0.42 }));

  try {
    const laptop = await cinematic.loadGLTF('./assets/pe/ASSETS/models/classic_laptop/classic_laptop_1k.gltf');
    laptop.scale.setScalar(1.35);
    laptop.position.set(0, 0.37, 0.04);
    laptop.rotation.y = 0.24;
    laptop.traverse((c) => {
      if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; }
    });
    bay1.add(laptop);
  } catch (e) { console.warn('Laptop GLTF load note:', e); }

  // ACT 2 (x = 22): Machined Silicon Processor & Optical Bus Cutaway
  const bay2 = new THREE.Group();
  bay2.position.set(22, 0, 0);
  cinematic.scene.add(bay2);

  const floor2 = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), mats.brushedDarkMetal);
  floor2.rotation.x = -Math.PI / 2;
  floor2.receiveShadow = true;
  bay2.add(floor2);

  const chipCutaway = createProcessorCutawayV3(THREE, mats);
  bay2.add(chipCutaway.group);

  // ACT 3 (x = 44): Atmospheric GLSL Shader Plane behind crisp 2K Canvas Infographic
  const bay3 = new THREE.Group();
  bay3.position.set(44, 0, 0);
  cinematic.scene.add(bay3);

  const shaderBg = createAtmosphericShaderPlane(THREE, { width: 14, height: 22, colorA: 0x101216, colorB: 0x142238, accent: 0x3b82f6 });
  shaderBg.mesh.position.set(0, 2.0, -3.5);
  bay3.add(shaderBg.mesh);

  const rig = createSplineCameraRig(THREE, cinematic.camera, { isPortrait: true });
  const segs = rig.compileSegments([
    {
      start: 0,
      end: 3.4,
      posPoints: [[-0.72, 1.18, 2.85], [0.0, 1.05, 2.55], [0.64, 0.96, 2.42]],
      lookPoints: [[0, 0.56, 0], [0, 0.52, 0], [0, 0.48, 0]],
      fovStart: 40,
      fovEnd: 36,
      lighting: 'golden_industrial_daylight',
      focus: [0, 0.45, 0],
      focusRadius: 3.4,
    },
    {
      start: 3.4,
      end: 6.8,
      posPoints: [[21.1, 2.42, 4.15], [22.0, 2.15, 3.65], [22.8, 1.98, 3.42]],
      lookPoints: [[22, 0.22, 0], [22, 0.22, 0], [22, 0.22, 0]],
      fovStart: 35,
      fovEnd: 31,
      lighting: 'studio_softbox_engineering',
      focus: [22, 0.25, 0],
      focusRadius: 3.6,
    },
    {
      start: 6.8,
      end: DURATION,
      posPoints: [[44, 2.0, 2.8], [44, 2.0, 2.6]],
      lookPoints: [[44, 2.0, -3.5], [44, 2.0, -3.5]],
      fovStart: 40,
      fovEnd: 40,
      lighting: 'cool_datacenter',
      focus: [44, 2.0, -1],
      focusRadius: 4.0,
    },
  ]);

  const transitions = createSceneTransitions(
    document.getElementById('wipe-overlay'),
    [
      { time: 3.4, duration: 0.26, mode: 'shutter' },
      { time: 6.8, duration: 0.24, mode: 'flash', color: '#F5F3EE', peak: 0.48 },
    ],
    { shutterEl: document.getElementById('shutter-overlay') }
  );

  const subtitles = createTeluguSubtitles({
    containerEl: document.getElementById('sub-wrap'),
    textEl: document.getElementById('sub-text'),
    cues: CUES,
  });

  const brandCtrl = createBrandController({
    endcardEl: document.getElementById('brand-endcard'),
    logoEl: document.getElementById('endcard-logo'),
    lineEl: document.getElementById('endcard-line'),
    topBrandEl: document.getElementById('top-brand'),
    watermarkEl: document.getElementById('watermark'),
    endStart: 7.55,
    fadeSec: 0.40,
  });

  let activeLighting = '';

  function applyTime(rawT) {
    const t = Math.max(0, Math.min(DURATION, rawT));

    if (t < 3.4) {
      pillLabel.textContent = `01 · ${PROTO_PLAN[0].templateLabel.toUpperCase().slice(0, 24)}`;
      pillDot.style.background = '#D6B779';
    } else if (t < 6.8) {
      pillLabel.textContent = `02 · ENGINEERING CUTAWAY 3D`;
      pillDot.style.background = '#3B82F6';
    } else {
      pillLabel.textContent = `03 · DETERMINISTIC INFOGRAPHIC`;
      pillDot.style.background = '#22C55E';
    }

    const explode = smoothstep(3.6, 5.2, t);
    chipCutaway.updateAtTime(t, explode);
    shaderBg.setTime(t);

    rig.evaluate(segs, t, {
      onFocus: (seg) => {
        if (seg.lighting && activeLighting !== seg.lighting) {
          activeLighting = seg.lighting;
          lighting.apply(seg.lighting, 0);
        }
        if (seg.focus) {
          lighting.setShadowFocus(seg.focus[0], seg.focus[1], seg.focus[2], seg.focusRadius || 3.2);
        }
      },
    });

    // Update projected 3D callout labels strictly inside safe mobile zone (cx: 290..560, cy: 440..1140)
    if (t >= 3.6 && t < 6.7) {
      const cFade = smoothstep(3.6, 3.85, t) * (1 - smoothstep(6.4, 6.7, t));
      const p1 = projectWorldToScreen(THREE, [22.0, 0.35, 0.0], cinematic.camera, 1080, 1920);
      const p2 = projectWorldToScreen(THREE, [22.45, 0.25, 0.28], cinematic.camera, 1080, 1920);
      call1.style.left = `${Math.max(330, Math.min(560, p1.x)).toFixed(1)}px`;
      call1.style.top = `${Math.max(440, Math.min(720, p1.y - 210)).toFixed(1)}px`;
      call1.style.opacity = cFade.toFixed(3);
      call2.style.left = `${Math.max(330, Math.min(560, p2.x)).toFixed(1)}px`;
      call2.style.top = `${Math.max(1000, Math.min(1080, p2.y + 90)).toFixed(1)}px`;
      call2.style.opacity = cFade.toFixed(3);
    } else {
      call1.style.opacity = '0';
      call2.style.opacity = '0';
    }

    // Update Infographic Layer strictly inside Act 3 (6.8 -> 7.65s fade to endcard)
    if (t >= 6.8 && t < 7.75) {
      const pInfo = smoothstep(6.8, 7.45, t);
      const iAlpha = smoothstep(6.8, 6.95, t) * (1 - smoothstep(7.48, 7.75, t));
      infoCanvas.style.opacity = iAlpha.toFixed(3);
      infoCtx.clearRect(0, 0, 1080, 1920);
      drawRankedBarChart(infoCtx, { x: 84, y: 310, w: 912, h: 610 }, pInfo, {
        title: 'India Grid Voltage Levels',
        subtitle: 'CEA Standard · Step-Up to Household Supply',
        rows: [
          { label: 'EHV Transmission · Grid', value: 400, maxVal: 400, unit: ' kV', accent: '#3B82F6' },
          { label: 'Sub-Transmission Grid', value: 132, maxVal: 400, unit: ' kV', accent: '#D6B779' },
          { label: 'Local Distribution Feeder', value: 11, maxVal: 400, unit: ' kV', accent: '#60A5FA' },
          { label: 'Home Single-Phase Supply', value: 0.23, maxVal: 400, unit: ' kV', decimals: 2, accent: '#22C55E' },
        ],
      });
      drawComparisonSplitCard(infoCtx, { x: 84, y: 970, w: 912, h: 220 }, smoothstep(7.0, 8.0, t), {
        leftTitle: 'GENERATION',
        leftStat: '11–25 kV Base',
        rightTitle: 'TRANSMISSION',
        rightStat: '400 kV Low Loss',
      });
    } else {
      infoCanvas.style.opacity = '0';
    }

    transitions.update(t);
    subtitles.update(t);
    brandCtrl.update(t);
    cinematic.renderFrame();
  }

  applySeek = applyTime;
  applyTime(0);
})();

registerBuildReady(initPromise);
initPromise.catch((err) => console.error('PROTO_V4_ERROR', err));
