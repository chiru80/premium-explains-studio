/**
 * PREMIUM EXPLAINS — V4 Engine Validation Composition (AI Agents, Unaltered 1.0x Telugu Voiceover)
 * Deterministic Three.js + V4 Storyboard Template Selector + GSAP + HyperFrames Timeline Controller.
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
import { projectWorldToScreen } from './assets/pe/ENGINE/three/cinema-shaders.js';
import { smoothstep } from './assets/pe/ENGINE/animation/easing-core.js';
import { createWorkstationCampusV4 } from './scenes/workstation-v4.js';
import { SUB_CUES } from './caption-cues.js';
import { SCENE_TIMINGS } from './scene-timings.js';

const DURATION = SCENE_TIMINGS.duration_sec; // 109.60s exact 1.0x
const SC = SCENE_TIMINGS.scenes;

const AI_AGENTS_PLAN = selectStoryboardTemplates([
  { sceneId: '01', narration: SC['01'].narration_text, subject: 'Unmanned desk and live browser', action: 'Cursor moves across open workspace', environment: 'Walnut creator workstation', durationSec: SC['01'].end_time - SC['01'].start_time, roleHint: 'hook' },
  { sceneId: '02', narration: SC['02'].narration_text, subject: 'Compute core bay and AI Agents display', action: 'Atmospheric shader backdrop and orbital rings', environment: 'Architectural compute bay', durationSec: SC['02'].end_time - SC['02'].start_time, roleHint: 'tech' },
  { sceneId: '03', narration: SC['03'].narration_text, subject: 'Dual monitors comparing chatbot vs agent', action: 'Side-by-side split execution', environment: 'Dual comparison desk', durationSec: SC['03'].end_time - SC['03'].start_time, roleHint: 'comparison' },
  { sceneId: '04', narration: SC['04'].narration_text, subject: 'Live browser screen and motorized mouse', action: 'Observes, identifies button, clicks, types', environment: 'Workstation screen macro', durationSec: SC['04'].end_time - SC['04'].start_time, roleHint: 'demo' },
  { sceneId: '05', narration: SC['05'].narration_text, subject: 'Three stacked enterprise app monitors', action: 'Email -> Finance Sheet -> Travel Portal data flow', environment: 'Multi-app command desk', durationSec: SC['05'].end_time - SC['05'].start_time, roleHint: 'process' },
  { sceneId: '06', narration: SC['06'].narration_text, subject: 'Silicon processor cutaway + 4-bay glass console', action: 'Understand -> Observe -> Decide -> Verify loop', environment: 'Engineering loop console', durationSec: SC['06'].end_time - SC['06'].start_time, roleHint: 'cutaway' },
  { sceneId: '07', narration: SC['07'].narration_text, subject: 'Amber workstation warning on wrong click & privacy', action: 'Error click & privacy boundary flash', environment: 'Risk alert workstation', durationSec: SC['07'].end_time - SC['07'].start_time, roleHint: 'alert' },
  { sceneId: '08', narration: SC['08'].narration_text, subject: 'Human permission modal & physical approval key', action: 'Delays destructive action pending human signoff', environment: 'Guardrail desk station', durationSec: SC['08'].end_time - SC['08'].start_time, roleHint: 'security' },
  { sceneId: '09', narration: SC['09'].narration_text, subject: 'Warm StudioCove Human + AI co-pilot desk', action: 'Collaborative balance in daylight studio', environment: 'Daylight studio infinity cove', durationSec: SC['09'].end_time - SC['09'].start_time, roleHint: 'conclusion' },
  { sceneId: '10', narration: SC['10'].narration_text, subject: 'Interactive YES/NO poll overlay', action: 'Audits viewer trust & invites comments', environment: 'Poll backdrop', durationSec: SC['10'].end_time - SC['10'].start_time, roleHint: 'interactive' },
  { sceneId: '11', narration: SC['11'].narration_text, subject: 'Follow CTA and PREMIUM EXPLAINS Endcard', action: 'Holds brand signoff beyond 2.5s', environment: 'Brand endcard', durationSec: SC['11'].end_time - SC['11'].start_time, roleHint: 'endcard' },
]);
window.__v4StoryboardPlan = AI_AGENTS_PLAN;

let applySeek = () => {};
const { registerBuildReady } = attachHyperframesBridge({
  duration: DURATION,
  onSeek: (t) => applySeek(t),
});

const initPromise = (async () => {
  const canvas = document.getElementById('gl-canvas');
  const pillLabel = document.getElementById('pill-label');
  const pillDot = document.getElementById('pill-dot');
  const call1 = document.getElementById('call-1');
  const call2 = document.getElementById('call-2');
  const pollOverlay = document.getElementById('poll-overlay');
  const pollYes = document.getElementById('poll-yes');
  const pollNo = document.getElementById('poll-no');
  const followCta = document.getElementById('follow-cta');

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

  const world = await createWorkstationCampusV4(THREE, cinematic.scene, mats, cinematic.loadGLTF, SCENE_TIMINGS);
  const rig = createSplineCameraRig(THREE, cinematic.camera, { isPortrait: true });

  const s01 = SC['01'], s02 = SC['02'], s03 = SC['03'], s04 = SC['04'], s05 = SC['05'],
        s06 = SC['06'], s07 = SC['07'], s08 = SC['08'], s09 = SC['09'], s10 = SC['10'], s11 = SC['11'];
  const s06Isl = s06.islands || [];

  const segs = rig.compileSegments([
    {
      start: s01.start_time, end: s01.end_time,
      posPoints: [[0.55, 1.36, 2.38], [0.22, 1.24, 1.92], [0.06, 1.18, 1.56]],
      lookPoints: [[0.08, 1.02, -0.05], [0.02, 1.08, -0.15], [0.0, 1.12, -0.22]],
      fovStart: 40, fovEnd: 37,
      lighting: 'warm_interior', focus: [0, 0.9, 0], focusRadius: 2.8,
    },
    {
      start: s02.start_time, end: s02.end_time,
      posPoints: [[17.55, 1.50, 1.38], [18.0, 1.46, 0.96], [18.35, 1.44, 0.72]],
      lookPoints: [[18.0, 1.42, -1.6], [18.0, 1.42, -1.6], [18.0, 1.42, -1.6]],
      fovStart: 41, fovEnd: 38,
      lighting: 'cool_datacenter', focus: [18, 1.4, -1.4], focusRadius: 3.4,
    },
    {
      start: s03.start_time, end: s03.end_time,
      posPoints: [[35.48, 1.24, 1.78], [35.55, 1.22, 1.74], [36.46, 1.22, 1.74], [36.52, 1.24, 1.76]],
      lookPoints: [[35.48, 1.18, -0.22], [35.52, 1.18, -0.22], [36.48, 1.18, -0.22], [36.52, 1.18, -0.22]],
      fovStart: 40, fovEnd: 38,
      lighting: 'warm_interior', focus: [36, 1.1, -0.2], focusRadius: 3.2,
    },
    {
      start: s04.start_time, end: s04.end_time,
      posPoints: [[-0.08, 1.19, 2.28], [0.0, 1.17, 2.20], [0.05, 1.16, 2.15]],
      lookPoints: [[0.0, 1.15, -0.22], [0.0, 1.15, -0.22], [0.02, 1.15, -0.22]],
      fovStart: 41, fovEnd: 39,
      lighting: 'warm_interior', focus: [0, 1.0, 0], focusRadius: 2.8,
    },
    {
      start: s05.start_time, end: s05.end_time,
      posPoints: [[53.72, 1.62, 1.55], [54.05, 1.32, 1.48], [53.88, 0.96, 1.42]],
      lookPoints: [[53.85, 1.58, -0.22], [54.12, 1.28, -0.14], [53.90, 0.94, -0.02]],
      fovStart: 38, fovEnd: 35,
      lighting: 'cool_datacenter', focus: [54, 1.2, -0.1], focusRadius: 3.0,
    },
    {
      start: s06.start_time, end: s06.end_time,
      posPoints: [[72.0, 1.54, 2.38], [71.35, 1.28, 1.56], [71.95, 1.24, 1.44], [72.62, 1.26, 1.52]],
      lookPoints: [[72.0, 1.02, -0.15], [71.45, 1.06, -0.14], [72.0, 1.00, -0.18], [72.65, 1.08, -0.14]],
      fovStart: 40, fovEnd: 34,
      lighting: 'studio_softbox_engineering', focus: [72, 0.95, -0.1], focusRadius: 3.6,
    },
    {
      start: s07.start_time, end: s07.end_time,
      posPoints: [[-0.10, 1.24, 2.28], [0.00, 1.18, 2.16], [0.04, 1.15, 2.10]],
      lookPoints: [[0.0, 1.14, -0.22], [0.0, 1.14, -0.22], [0.0, 1.14, -0.22]],
      fovStart: 40, fovEnd: 39,
      lighting: 'high_contrast', focus: [0, 1.0, 0], focusRadius: 2.5,
    },
    {
      start: s08.start_time, end: s08.end_time,
      posPoints: [[0.52, 1.18, 1.42], [0.34, 1.14, 1.68], [0.06, 1.15, 2.05]],
      lookPoints: [[0.42, 0.96, 0.04], [0.18, 1.08, -0.10], [0.0, 1.14, -0.20]],
      fovStart: 38, fovEnd: 39,
      lighting: 'warm_interior', focus: [0.3, 0.95, 0], focusRadius: 2.5,
    },
    {
      start: s09.start_time, end: s09.end_time,
      posPoints: [[89.52, 1.34, 2.38], [90.0, 1.26, 2.02], [90.42, 1.23, 1.88]],
      lookPoints: [[90.0, 1.16, -0.20], [90.0, 1.17, -0.21], [90.0, 1.18, -0.22]],
      fovStart: 40, fovEnd: 38,
      lighting: 'golden_industrial_daylight', focus: [90, 1.05, -0.1], focusRadius: 3.2,
    },
    {
      start: s10.start_time, end: DURATION,
      posPoints: [[18.0, 1.62, 1.45], [18.0, 1.72, 1.95]],
      lookPoints: [[18.0, 1.42, -1.6], [18.0, 1.48, -1.6]],
      fovStart: 40, fovEnd: 42,
      lighting: 'cool_datacenter', focus: [18, 1.4, -1.4], focusRadius: 3.5,
    },
  ]);

  const transitions = createSceneTransitions(
    document.getElementById('wipe-overlay'),
    [
      { time: s02.start_time, duration: 0.24, mode: 'shutter' },
      { time: s03.start_time, duration: 0.22, mode: 'obsidian', peak: 0.72 },
      { time: s04.start_time, duration: 0.22, mode: 'flash', color: '#F5F3EE', peak: 0.35 },
      { time: s05.start_time, duration: 0.24, mode: 'shutter' },
      { time: s06.start_time, duration: 0.24, mode: 'obsidian', peak: 0.72 },
      { time: s07.start_time, duration: 0.24, mode: 'flash', color: '#F59E0B', peak: 0.26 },
      { time: s08.start_time, duration: 0.22, mode: 'shutter' },
      { time: s09.start_time, duration: 0.26, mode: 'flash', color: '#F5F3EE', peak: 0.42 },
      { time: s10.start_time, duration: 0.24, mode: 'obsidian', peak: 0.78 },
      { time: s11.start_time, duration: 0.22, mode: 'obsidian', peak: 0.65 },
    ],
    { shutterEl: document.getElementById('shutter-overlay') }
  );

  const subtitles = createTeluguSubtitles({
    containerEl: document.getElementById('sub-wrap'),
    textEl: document.getElementById('sub-text'),
    cues: SUB_CUES,
  });

  const brandCtrl = createBrandController({
    endcardEl: document.getElementById('brand-endcard'),
    logoEl: document.getElementById('endcard-logo'),
    lineEl: document.getElementById('endcard-line'),
    topBrandEl: document.getElementById('top-brand'),
    watermarkEl: document.getElementById('watermark'),
    endStart: 106.95,
    fadeSec: 0.35,
  });

  const SCENE_META = [
    { end: s01.end_time, label: '01 · UNMANNED DESK', dot: '#D6B779' },
    { end: s02.end_time, label: '02 · AI AGENTS ENGINE', dot: '#3B82F6' },
    { end: s03.end_time, label: '03 · CHATBOT VS AGENT', dot: '#D6B779' },
    { end: s04.end_time, label: '04 · LIVE BROWSER', dot: '#38BDF8' },
    { end: s05.end_time, label: '05 · MULTI-APP FLOW', dot: '#22C55E' },
    { end: s06.end_time, label: '06 · 4-STEP LOOP', dot: '#3B82F6' },
    { end: s07.end_time, label: '07 · RISKS & PRIVACY', dot: '#EF4444' },
    { end: s08.end_time, label: '08 · HUMAN PERMISSION', dot: '#22C55E' },
    { end: s09.end_time, label: '09 · HUMAN + AI', dot: '#D6B779' },
    { end: s10.end_time, label: '10 · DECISION POLL', dot: '#38BDF8' },
    { end: DURATION + 1, label: '11 · PREMIUM EXPLAINS', dot: '#D6B779' },
  ];

  let activeLighting = '';
  let activeShadowKey = '';

  function applyTime(rawT) {
    const t = Math.max(0, Math.min(DURATION, rawT));

    for (const m of SCENE_META) {
      if (t < m.end) {
        pillLabel.textContent = m.label;
        pillDot.style.background = m.dot;
        break;
      }
    }

    world.updateAtTime(t);

    rig.evaluate(segs, t, {
      onFocus: (seg) => {
        if (seg.lighting && activeLighting !== seg.lighting) {
          activeLighting = seg.lighting;
          lighting.apply(seg.lighting, 0);
        }
        if (seg.focus) {
          const sk = `${seg.focus[0]},${seg.focus[1]},${seg.focus[2]},${seg.focusRadius || 3.0}`;
          if (sk !== activeShadowKey) {
            activeShadowKey = sk;
            lighting.setShadowFocus(seg.focus[0], seg.focus[1], seg.focus[2], seg.focusRadius || 3.0);
          }
        }
      },
    });

    if (t >= s06.start_time + 0.6 && t < s06.end_time - 0.35) {
      const cFade = smoothstep(s06.start_time + 0.6, s06.start_time + 1.0, t) * (1 - smoothstep(s06.end_time - 0.7, s06.end_time - 0.35, t));
      const p1 = projectWorldToScreen(THREE, [72.0, 0.85, 0.06], cinematic.camera, 1080, 1920);
      const p2 = projectWorldToScreen(THREE, [72.65, 1.15, -0.14], cinematic.camera, 1080, 1920);
      call1.style.left = `${Math.max(365, Math.min(535, p1.x)).toFixed(1)}px`;
      call1.style.top = `${Math.max(390, Math.min(520, p1.y - 260)).toFixed(1)}px`;
      call1.style.opacity = cFade.toFixed(3);
      call2.style.left = `${Math.max(365, Math.min(535, p2.x)).toFixed(1)}px`;
      call2.style.top = `${Math.max(920, Math.min(1060, p2.y + 80)).toFixed(1)}px`;
      call2.style.opacity = (cFade * smoothstep(s06Isl[5]?.start ?? (s06.start_time + 11.5), s06.end_time - 1.5, t)).toFixed(3);
    } else {
      call1.style.opacity = '0';
      call2.style.opacity = '0';
    }

    if (t >= s10.start_time && t < s10.end_time) {
      const pAlpha = smoothstep(s10.start_time, s10.start_time + 0.35, t) * (1 - smoothstep(s10.end_time - 0.3, s10.end_time, t));
      pollOverlay.style.opacity = pAlpha.toFixed(3);
      const s10Isl = s10.islands || [];
      const tYes = s10Isl[1]?.start ?? (s10.start_time + 2.5);
      const tNo = s10Isl[2]?.start ?? (s10.start_time + 3.2);
      pollYes.classList.toggle('is-active-yes', t >= tYes && t < tNo + 0.15);
      pollNo.classList.toggle('is-active-no', t >= tNo);
    } else {
      pollOverlay.style.opacity = '0';
      pollYes.classList.remove('is-active-yes');
      pollNo.classList.remove('is-active-no');
    }

    if (t >= s11.start_time && t < 107.0) {
      const fAlpha = smoothstep(s11.start_time, s11.start_time + 0.4, t) * (1 - smoothstep(106.55, 106.95, t));
      followCta.style.opacity = fAlpha.toFixed(3);
    } else {
      followCta.style.opacity = '0';
    }

    transitions.update(t);
    subtitles.update(t);
    brandCtrl.update(t);
    if (t < 107.35) {
      cinematic.renderFrame();
    }
  }

  cinematic.renderer.compile(cinematic.scene, cinematic.camera);
  applySeek = applyTime;
  applyTime(0);
})();

registerBuildReady(initPromise);
initPromise.catch((err) => console.error('V4 Validation Boot Error:', err));
