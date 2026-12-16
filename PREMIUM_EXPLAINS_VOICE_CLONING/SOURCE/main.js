/**
 * PREMIUM EXPLAINS — EP06 V2: AI Voice Cloning Scams
 * Deterministic Three.js + Documentary Continuity + Storyboard Timeline + HyperFrames.
 */
import { createCinematicRenderer } from './assets/pe/ENGINE/three/cinematic-renderer.js';
import { createLightingV2 } from './assets/pe/ENGINE/lighting/lighting-presets.js';
import { createPbrMaterials } from './assets/pe/ENGINE/materials/pbr-materials.js';
import { createSplineCameraRig } from './assets/pe/ENGINE/camera/continuous-rig.js';
import { createSceneTransitions } from './assets/pe/ENGINE/transitions/scene-transitions.js';
import { createTeluguSubtitles } from './assets/pe/ENGINE/subtitles/telugu-subtitles.js';
import { createBrandController } from './assets/pe/ENGINE/branding/brand-controller.js';
import { attachHyperframesBridge } from './assets/pe/ENGINE/hyperframes/timeline-bridge.js';
import { smoothstep } from './assets/pe/ENGINE/animation/easing-core.js';
import { createVoiceCloningCampusV4 } from './scenes/voice-cloning-v4.js';
import { SUB_CUES } from './caption-cues.js';
import { STORYBOARD_TIMELINE } from './storyboard-timeline.js';

const DURATION = STORYBOARD_TIMELINE.duration_sec; // 134.233s exact 1.0x
const SC = {};
for (const s of STORYBOARD_TIMELINE.scenes) SC[s.scene_id] = s;

let applySeek = () => {};
const { registerBuildReady } = attachHyperframesBridge({
  duration: DURATION,
  onSeek: (t) => applySeek(t),
});

const initPromise = (async () => {
  const canvas = document.getElementById('gl-canvas');
  const pillLabel = document.getElementById('pill-label');
  const pillDot = document.getElementById('pill-dot');
  const dramBadge = document.getElementById('dramatized-badge');
  const flowBanner = document.getElementById('flow-banner');
  const fs0 = document.getElementById('fs-0');
  const fa0 = document.getElementById('fa-0');
  const fs1 = document.getElementById('fs-1');
  const fs2 = document.getElementById('fs-2');
  const fs3 = document.getElementById('fs-3');
  const helplineCard = document.getElementById('helpline-card');
  const congratsCard = document.getElementById('congrats-card');
  const cg1 = document.getElementById('cg-1');
  const cg2 = document.getElementById('cg-2');
  const cg3 = document.getElementById('cg-3');
  const takeawayBanner = document.getElementById('takeaway-banner');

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

  const world = await createVoiceCloningCampusV4(THREE, cinematic.scene, mats, cinematic.texLoader, STORYBOARD_TIMELINE);
  const rig = createSplineCameraRig(THREE, cinematic.camera, { isPortrait: true });

  const s01 = SC['01'], s02 = SC['02'], s03 = SC['03'], s04 = SC['04'], s05 = SC['05'],
        s06 = SC['06'], s07 = SC['07'], s08 = SC['08'];

  const CONGRATS_START = 110.00;
  const VERIFY_RES_START = 120.70;
  const END_START = 125.80;

  const segs = rig.compileSegments([
    {
      start: s01.start_time, end: s01.end_time,
      posPoints: [[0.0, 1.26, 1.32], [0.0, 1.26, 1.44], [0.0, 1.28, 1.48]],
      lookPoints: [[0.0, 1.25, 0.0], [0.0, 1.25, 0.0], [0.0, 1.26, 0.0]],
      fovStart: 42, fovEnd: 40,
      lighting: 'warm_interior', focus: [0, 1.2, 0], focusRadius: 3.0,
    },
    {
      start: s02.start_time, end: s02.end_time,
      posPoints: [[17.45, 1.44, 3.60], [18.00, 1.42, 3.45], [18.55, 1.42, 3.55]],
      lookPoints: [[17.75, 1.35, 0.0], [18.00, 1.35, 0.0], [18.25, 1.35, 0.0]],
      fovStart: 43, fovEnd: 41,
      lighting: 'cool_datacenter', focus: [18, 1.35, 0], focusRadius: 3.5,
    },
    {
      start: s03.start_time, end: s03.end_time,
      posPoints: [[35.55, 1.36, 3.70], [35.95, 1.40, 3.65], [36.12, 1.42, 3.55]],
      lookPoints: [[35.75, 1.30, -0.05], [36.05, 1.38, -0.15], [36.12, 1.40, -0.18]],
      fovStart: 44, fovEnd: 42,
      lighting: 'studio_softbox_engineering', focus: [36, 1.3, 0], focusRadius: 3.5,
    },
    {
      start: s04.start_time, end: s05.end_time,
      posPoints: [[54.0, 1.28, 1.48], [54.0, 1.28, 1.42], [54.0, 1.28, 1.38]],
      lookPoints: [[54.0, 1.26, 0.0], [54.0, 1.26, 0.0], [54.0, 1.26, 0.0]],
      fovStart: 42, fovEnd: 40,
      lighting: 'warm_interior', focus: [54, 1.2, 0], focusRadius: 3.0,
    },
    {
      start: s06.start_time, end: s06.end_time,
      posPoints: [[90.0, 1.28, 1.48], [90.0, 1.28, 1.42], [90.0, 1.28, 1.40]],
      lookPoints: [[90.0, 1.26, 0.0], [90.0, 1.26, 0.0], [90.0, 1.26, 0.0]],
      fovStart: 42, fovEnd: 40,
      lighting: 'studio_softbox_engineering', focus: [90, 1.2, 0], focusRadius: 3.0,
    },
    {
      start: s07.start_time, end: s07.end_time,
      posPoints: [[107.85, 1.40, 3.45], [108.00, 1.38, 3.25], [108.15, 1.38, 3.35]],
      lookPoints: [[108.00, 1.38, -0.15], [108.00, 1.38, -0.15], [108.00, 1.38, -0.15]],
      fovStart: 42, fovEnd: 40,
      lighting: 'cool_datacenter', focus: [108, 1.38, -0.15], focusRadius: 3.5,
    },
    {
      start: s08.start_time, end: s08.end_time,
      posPoints: [[126.00, 1.32, 1.38], [126.00, 1.26, 1.12], [126.00, 1.24, 1.02]],
      lookPoints: [[126.00, 1.24, 0.06], [126.00, 1.24, 0.06], [126.00, 1.24, 0.06]],
      fovStart: 38, fovEnd: 34,
      lighting: 'cool_datacenter', focus: [126, 1.24, 0.06], focusRadius: 2.8,
    },
    {
      start: CONGRATS_START, end: DURATION + 1,
      posPoints: [[0.0, 1.28, 1.44], [0.0, 1.28, 1.50]],
      lookPoints: [[0.0, 1.26, 0.0], [0.0, 1.26, 0.0]],
      fovStart: 42, fovEnd: 43,
      lighting: 'warm_interior', focus: [0, 1.2, 0], focusRadius: 3.0,
    },
  ]);

  const transitions = createSceneTransitions(
    document.getElementById('wipe-overlay'),
    [
      { time: s02.start_time, duration: 0.24, mode: 'shutter' },
      { time: s03.start_time, duration: 0.22, mode: 'obsidian', peak: 0.72 },
      { time: s04.start_time, duration: 0.22, mode: 'flash', color: '#EF4444', peak: 0.25 },
      { time: s05.start_time, duration: 0.20, mode: 'obsidian', peak: 0.55 },
      { time: s06.start_time, duration: 0.24, mode: 'shutter' },
      { time: s07.start_time, duration: 0.24, mode: 'flash', color: '#F59E0B', peak: 0.22 },
      { time: s08.start_time, duration: 0.22, mode: 'obsidian', peak: 0.72 },
      { time: CONGRATS_START, duration: 0.24, mode: 'obsidian', peak: 0.75 },
      { time: VERIFY_RES_START, duration: 0.26, mode: 'flash', color: '#F5F3EE', peak: 0.35 },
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
    endStart: END_START,
    fadeSec: 0.45,
  });

  const SCENE_META = [
    { end: s01.end_time, label: '01 · INCOMING CALL', dot: '#F59E0B' },
    { end: s02.end_time, label: '02 · AI VOICE CLONING', dot: '#3B82F6' },
    { end: s03.end_time, label: '03 · HOW IT WORKS', dot: '#D6B779' },
    { end: s04.end_time, label: '04 · SCAM SCENARIO', dot: '#EF4444' },
    { end: s05.end_time, label: '05 · WHY WE FALL FOR IT', dot: '#F59E0B' },
    { end: s06.end_time, label: '06 · VERIFY FIRST', dot: '#22C55E' },
    { end: s07.end_time, label: '07 · DETECTION LIMITS', dot: '#F59E0B' },
    { end: s08.end_time, label: '08 · HELPLINE 1930', dot: '#3B82F6' },
    { end: VERIFY_RES_START, label: '09 · KEY TAKEAWAYS', dot: '#D6B779' },
    { end: DURATION + 1, label: '10 · VERIFIED IDENTITY', dot: '#22C55E' },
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

    // Scene 04 DRAMATIZED EXAMPLE badge
    if (t >= s04.start_time && t < s04.end_time) {
      const a = smoothstep(s04.start_time, s04.start_time + 0.3, t) * (1 - smoothstep(s04.end_time - 0.3, s04.end_time, t));
      dramBadge.style.opacity = a.toFixed(3);
    } else {
      dramBadge.style.opacity = '0';
    }

    // Scene 02 (3-step) & Scene 05 (4-step) flow banner
    if (t >= s02.start_time + 0.3 && t < s02.end_time - 0.25) {
      const a = smoothstep(s02.start_time + 0.3, s02.start_time + 0.7, t) * (1 - smoothstep(s02.end_time - 0.6, s02.end_time - 0.25, t));
      const p = (t - s02.start_time) / (s02.end_time - s02.start_time);
      fs0.style.display = 'none';
      fa0.style.display = 'none';
      fs1.textContent = 'ORIGINAL VOICE';
      fs2.textContent = 'AI MODEL';
      fs3.textContent = 'SYNTHETIC SPEECH';
      fs1.className = 'flow-step is-gold';
      fs2.className = p > 0.32 ? 'flow-step is-lit' : 'flow-step';
      fs3.className = p > 0.64 ? 'flow-step is-lit' : 'flow-step';
      flowBanner.style.opacity = a.toFixed(3);
    } else if (t >= s05.start_time + 0.25 && t < s05.end_time - 0.25) {
      const a = smoothstep(s05.start_time + 0.25, s05.start_time + 0.6, t) * (1 - smoothstep(s05.end_time - 0.5, s05.end_time - 0.2, t));
      const p = (t - s05.start_time) / (s05.end_time - s05.start_time);
      fs0.style.display = 'block';
      fa0.style.display = 'block';
      fs0.textContent = 'FAMILIAR VOICE';
      fs1.textContent = 'TRUST';
      fs2.textContent = 'PANIC';
      fs3.textContent = 'QUICK DECISION';
      fs0.className = 'flow-step is-gold';
      fs1.className = p > 0.22 ? 'flow-step is-gold' : 'flow-step';
      fs2.className = p > 0.48 ? 'flow-step is-danger' : 'flow-step';
      fs3.className = p > 0.72 ? 'flow-step is-danger' : 'flow-step';
      flowBanner.style.opacity = a.toFixed(3);
    } else {
      flowBanner.style.opacity = '0';
    }

    // Scene 08 Helpline 1930 overlay card
    if (t >= s08.start_time + 0.3 && t < s08.end_time - 0.25) {
      const a = smoothstep(s08.start_time + 0.3, s08.start_time + 0.7, t) * (1 - smoothstep(s08.end_time - 0.5, s08.end_time - 0.2, t));
      helplineCard.style.opacity = a.toFixed(3);
    } else {
      helplineCard.style.opacity = '0';
    }

    // Congratulations Learning-Completion Card (110.00 - 120.70s)
    if (t >= CONGRATS_START && t < VERIFY_RES_START) {
      const a = smoothstep(CONGRATS_START, CONGRATS_START + 0.4, t) * (1 - smoothstep(VERIFY_RES_START - 0.35, VERIFY_RES_START, t));
      congratsCard.style.opacity = a.toFixed(3);
      cg1.classList.toggle('is-active', t >= 112.0);
      cg2.classList.toggle('is-active', t >= 114.2);
      cg3.classList.toggle('is-active', t >= 118.0);
    } else {
      congratsCard.style.opacity = '0';
    }

    // Verified Identity Takeaway Banner (120.70 - 125.80s)
    if (t >= VERIFY_RES_START && t < END_START) {
      const a = smoothstep(VERIFY_RES_START, VERIFY_RES_START + 0.35, t) * (1 - smoothstep(END_START - 0.35, END_START, t));
      takeawayBanner.style.opacity = a.toFixed(3);
    } else {
      takeawayBanner.style.opacity = '0';
    }

    transitions.update(t);
    subtitles.update(t);
    brandCtrl.update(t);
    if (t < END_START + 0.5) {
      cinematic.renderFrame();
    }
  }

  cinematic.renderer.compile(cinematic.scene, cinematic.camera);
  applySeek = applyTime;
  applyTime(0);
})();

registerBuildReady(initPromise);
initPromise.catch((err) => console.error('EP06 V2 Boot Error:', err));
