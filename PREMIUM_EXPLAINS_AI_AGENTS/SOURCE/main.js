import { createCinematicRenderer } from './assets/pe/ENGINE/three/cinematic-renderer.js';
import { createLightingV2 } from './assets/pe/ENGINE/lighting/lighting-presets.js';
import { createPbrMaterials } from './assets/pe/ENGINE/materials/pbr-materials.js';
import { createSplineCameraRig } from './assets/pe/ENGINE/camera/continuous-rig.js';
import { createTeluguSubtitles } from './assets/pe/ENGINE/subtitles/telugu-subtitles.js';
import { createBrandController } from './assets/pe/ENGINE/branding/brand-controller.js';
import { attachHyperframesBridge } from './assets/pe/ENGINE/hyperframes/timeline-bridge.js';
import { SUB_CUES } from './caption-cues.js';
import { SCENE_TIMINGS as timings } from './scene-timings.js';
import { createWorkstationCampus } from './scenes/workstation-world.js';

function smoothstep(a, b, x) {
  const u = Math.max(0, Math.min(1, (x - a) / Math.max(1e-5, b - a)));
  return u * u * (3 - 2 * u);
}

const PILL_TITLES = [
  { id: '01', text: 'AUTONOMOUS DESK', dot: '#3B82F6', lighting: 'studio_product', focus: [0, 1.0, 0, 3.2] },
  { id: '02', text: 'AI AGENTS · NEW ERA', dot: '#38BDF8', lighting: 'cool_datacenter', focus: [18, 1.4, -0.8, 3.8] },
  { id: '03', text: 'CHATBOT vs AI AGENT', dot: '#D6B779', lighting: 'studio_softbox_engineering', focus: [36, 1.1, -0.2, 3.6] },
  { id: '04', text: 'LIVE BROWSER EXECUTION', dot: '#3B82F6', lighting: 'studio_product', focus: [0, 1.05, 0, 2.8] },
  { id: '05', text: 'CROSS-APP WORKFLOW', dot: '#22C55E', lighting: 'cool_datacenter', focus: [54, 1.25, -0.1, 3.8] },
  { id: '06', text: '4-STEP AGENT LOOP', dot: '#60A5FA', lighting: 'studio_softbox_engineering', focus: [72, 1.2, -0.2, 4.2] },
  { id: '07', text: 'RISKS & PRIVACY DANGER', dot: '#EF4444', lighting: 'warm_shop', focus: [0, 1.05, 0, 3.0] },
  { id: '08', text: 'HUMAN APPROVAL GUARDRAIL', dot: '#22C55E', lighting: 'studio_product', focus: [0, 1.05, 0, 3.0] },
  { id: '09', text: 'HUMAN + AI COLLABORATION', dot: '#D6B779', lighting: 'warm_shop', focus: [0, 1.0, 0, 3.5] },
  { id: '10', text: 'AUDIENCE POLL', dot: '#D6B779', lighting: 'cool_datacenter', focus: [18, 1.4, -0.8, 4.0] },
  { id: '11', text: 'PREMIUM EXPLAINS', dot: '#D6B779', lighting: 'studio_softbox_engineering', focus: [18, 1.4, -0.8, 4.0] },
];

const compEl = document.getElementById('stage');
const durAttr = Number(compEl?.dataset?.duration || 90);
const DURATION = Number.isFinite(durAttr) ? durAttr : 90;

let activeApplyTime = () => {};
const { registerBuildReady } = attachHyperframesBridge({
  duration: DURATION,
  onSeek: (t) => activeApplyTime(t),
});

const initPromise = (async () => {

  const canvas = document.getElementById('gl-canvas');
  const veilEl = document.getElementById('transition-veil');
  const pillLabel = document.getElementById('pill-label');
  const pillDot = document.getElementById('pill-dot');
  const pollEl = document.getElementById('poll-overlay');
  const btnYes = document.getElementById('btn-yes');
  const btnNo = document.getElementById('btn-no');
  const pollCta = document.getElementById('poll-cta');
  const fillYes = document.getElementById('fill-yes');
  const fillNo = document.getElementById('fill-no');
  const pctYes = document.getElementById('pct-yes');
  const pctNo = document.getElementById('pct-no');
  const cmt1 = document.getElementById('ig-cmt-1');
  const cmt2 = document.getElementById('ig-cmt-2');
  const followEl = document.getElementById('follow-cta');
  const storyRing = document.getElementById('ig-story-ring');
  const followBtn = document.getElementById('ig-follow-btn');
  const bellBtn = document.getElementById('ig-bell-btn');
  const igCursor = document.getElementById('ig-cursor');
  const igTapRipple = document.getElementById('ig-tap-ripple');
  const engLike = document.getElementById('eng-like');
  const engComment = document.getElementById('eng-comment');
  const engSave = document.getElementById('eng-save');

  const cinematic = await createCinematicRenderer(canvas, {
    width: 1080,
    height: 1920,
    bloomThreshold: 1.08,
    bloomStrength: 0.12,
  });
  const { THREE } = cinematic;

  await Promise.all([
    cinematic.loadHDRI('blue_photo_studio', './assets/pe/ASSETS/hdri/blue_photo_studio_1k.hdr'),
    cinematic.loadHDRI('artist_workshop', './assets/pe/ASSETS/hdri/artist_workshop_1k.hdr'),
    cinematic.registerStudioSoftbox(),
  ]);

  const lighting = createLightingV2(THREE, cinematic);
  const mats = await createPbrMaterials(THREE, cinematic.texLoader, './assets/pe/ASSETS/textures', { industrial: true });
  const world = await createWorkstationCampus(THREE, cinematic.scene, mats, cinematic.loadGLTF, timings);

  const sc = timings.scenes;
  const s = (id) => sc[id] || { start_time: 0, end_time: 8 };

  // Continuous Spine-Based Camera Segments locked 1-to-1 with real audio scene cuts
  const rig = createSplineCameraRig(THREE, cinematic.camera, { isPortrait: true });
  const rawSegments = [
    // Scene 01 (0.00 -> 7.07): Show empty ergonomic chair first -> dolly clearly onto full unobstructed monitor
    {
      start: s('01').start_time,
      end: s('01').end_time,
      posPoints: [[-0.56, 1.46, 2.98], [-0.16, 1.32, 2.58], [0.0, 1.24, 2.40]],
      lookPoints: [[0.10, 0.94, 0.12], [0.02, 1.08, -0.10], [0.0, 1.12, -0.22]],
      fovStart: 43,
      fovEnd: 41,
      lighting: 'studio_product',
      focus: [0, 1.05, 0],
      focusRadius: 3.4,
    },
    // Scene 02 (7.07 -> 14.07): Dynamic Neural Compute Bay revealing real-world AI growth -> AI AGENTS lockup
    {
      start: s('02').start_time,
      end: s('02').end_time,
      posPoints: [[17.64, 1.50, 2.42], [17.92, 1.45, 2.08], [18.0, 1.43, 1.84]],
      lookPoints: [[18.0, 1.42, -1.6], [18.0, 1.42, -1.6], [18.0, 1.42, -1.6]],
      fovStart: 42,
      fovEnd: 39,
      lighting: 'cool_datacenter',
      focus: [18, 1.4, -0.8],
      focusRadius: 3.8,
    },
    // Scene 03 (14.07 -> 23.20): Chatbot Left -> Agent Right comparison (full unclipped monitor bezels)
    {
      start: s('03').start_time,
      end: s('03').end_time,
      posPoints: [[35.48, 1.24, 2.36], [35.48, 1.22, 2.26], [36.52, 1.22, 2.26]],
      lookPoints: [[35.48, 1.18, -0.22], [35.62, 1.18, -0.22], [36.52, 1.18, -0.22]],
      fovStart: 42,
      fovEnd: 40,
      lighting: 'studio_softbox_engineering',
      focus: [36, 1.18, -0.2],
      focusRadius: 3.8,
    },
    // Scene 04 (23.20 -> 32.43): Macro monitor + mouse click + keyboard typing close-up (full unclipped frame)
    {
      start: s('04').start_time,
      end: s('04').end_time,
      posPoints: [[-0.02, 1.26, 2.52], [0.06, 1.18, 2.42], [0.0, 1.18, 2.38]],
      lookPoints: [[0.0, 1.14, -0.22], [0.02, 1.08, -0.10], [0.0, 1.12, -0.18]],
      fovStart: 42,
      fovEnd: 41,
      lighting: 'studio_product',
      focus: [0, 1.05, 0],
      focusRadius: 3.4,
    },
    // Scene 05 (32.43 -> 37.97): Clean 3-Tier Non-Overlapping Cross-App Console (Mail -> Website -> Finance Sheet)
    {
      start: s('05').start_time,
      end: s('05').end_time,
      posPoints: [[53.94, 1.36, 2.74], [54.0, 1.33, 2.64], [54.03, 1.31, 2.56]],
      lookPoints: [[54.0, 1.30, -0.14], [54.0, 1.30, -0.12], [54.0, 1.29, -0.10]],
      fovStart: 42,
      fovEnd: 40,
      lighting: 'cool_datacenter',
      focus: [54, 1.30, -0.12],
      focusRadius: 3.8,
    },
    // Scene 06 (37.97 -> 50.63): Centered 4-Bay Overview -> crisp quick glide + steady hold centered on Bays 01..04
    {
      start: s('06').start_time,
      end: 40.20,
      posPoints: [[72.0, 1.36, 4.92], [72.0, 1.34, 4.74]],
      lookPoints: [[72.0, 1.14, -0.20], [72.0, 1.14, -0.20]],
      fovStart: 47,
      fovEnd: 46,
      lighting: 'studio_softbox_engineering',
      focus: [72.0, 1.14, -0.20],
      focusRadius: 5.0,
    },
    {
      start: 40.20,
      end: 40.75,
      posPoints: [[72.0, 1.34, 4.74], [71.22, 1.14, 2.02]],
      lookPoints: [[72.0, 1.14, -0.20], [71.22, 1.12, -0.14]],
      fovStart: 46,
      fovEnd: 41,
      lighting: 'studio_softbox_engineering',
      focus: [71.22, 1.12, -0.14],
      focusRadius: 3.4,
    },
    {
      start: 40.75,
      end: 42.55,
      posPoints: [[71.22, 1.14, 2.02], [71.22, 1.14, 1.96]],
      lookPoints: [[71.22, 1.12, -0.14], [71.22, 1.12, -0.14]],
      fovStart: 41,
      fovEnd: 40,
      lighting: 'studio_softbox_engineering',
      focus: [71.22, 1.12, -0.14],
      focusRadius: 3.4,
    },
    {
      start: 42.55,
      end: 43.10,
      posPoints: [[71.22, 1.14, 1.96], [71.74, 1.14, 1.96]],
      lookPoints: [[71.22, 1.12, -0.14], [71.74, 1.12, -0.24]],
      fovStart: 40,
      fovEnd: 41,
      lighting: 'studio_softbox_engineering',
      focus: [71.74, 1.12, -0.24],
      focusRadius: 3.4,
    },
    {
      start: 43.10,
      end: 44.90,
      posPoints: [[71.74, 1.14, 1.96], [71.74, 1.14, 1.90]],
      lookPoints: [[71.74, 1.12, -0.24], [71.74, 1.12, -0.24]],
      fovStart: 41,
      fovEnd: 40,
      lighting: 'studio_softbox_engineering',
      focus: [71.74, 1.12, -0.24],
      focusRadius: 3.4,
    },
    {
      start: 44.90,
      end: 45.45,
      posPoints: [[71.74, 1.14, 1.90], [72.26, 1.14, 1.96]],
      lookPoints: [[71.74, 1.12, -0.24], [72.26, 1.12, -0.24]],
      fovStart: 40,
      fovEnd: 41,
      lighting: 'studio_softbox_engineering',
      focus: [72.26, 1.12, -0.24],
      focusRadius: 3.4,
    },
    {
      start: 45.45,
      end: 48.05,
      posPoints: [[72.26, 1.14, 1.96], [72.26, 1.14, 1.90]],
      lookPoints: [[72.26, 1.12, -0.24], [72.26, 1.12, -0.24]],
      fovStart: 41,
      fovEnd: 40,
      lighting: 'studio_softbox_engineering',
      focus: [72.26, 1.12, -0.24],
      focusRadius: 3.4,
    },
    {
      start: 48.05,
      end: 48.60,
      posPoints: [[72.26, 1.14, 1.90], [72.78, 1.14, 2.00]],
      lookPoints: [[72.26, 1.12, -0.24], [72.78, 1.12, -0.14]],
      fovStart: 40,
      fovEnd: 41,
      lighting: 'studio_softbox_engineering',
      focus: [72.78, 1.12, -0.14],
      focusRadius: 3.4,
    },
    {
      start: 48.60,
      end: s('06').end_time,
      posPoints: [[72.78, 1.14, 2.00], [72.78, 1.14, 1.94]],
      lookPoints: [[72.78, 1.12, -0.14], [72.78, 1.12, -0.14]],
      fovStart: 41,
      fovEnd: 40,
      lighting: 'studio_softbox_engineering',
      focus: [72.78, 1.12, -0.14],
      focusRadius: 3.4,
    },
    // Scene 07 (50.63 -> 59.20): Warning amber risks on main display (full bezel cleanly framed)
    {
      start: s('07').start_time,
      end: s('07').end_time,
      posPoints: [[0.06, 1.24, 2.52], [0.0, 1.20, 2.42], [-0.02, 1.18, 2.38]],
      lookPoints: [[0.0, 1.14, -0.22], [0.0, 1.14, -0.22], [0.0, 1.14, -0.22]],
      fovStart: 42,
      fovEnd: 41,
      lighting: 'warm_shop',
      focus: [0, 1.1, 0],
      focusRadius: 3.4,
    },
    // Scene 08 (59.20 -> 66.47): Human Supervision Modal + Physical Approval Switch (unclipped!)
    {
      start: s('08').start_time,
      end: s('08').end_time,
      posPoints: [[0.04, 1.24, 2.56], [0.10, 1.18, 2.44], [0.04, 1.19, 2.42]],
      lookPoints: [[0.04, 1.12, -0.16], [0.08, 1.08, -0.08], [0.04, 1.12, -0.16]],
      fovStart: 42,
      fovEnd: 41,
      lighting: 'studio_product',
      focus: [0.05, 1.0, 0],
      focusRadius: 3.4,
    },
    // Scene 09 (66.47 -> 72.87): Warm Executive Collaboration Orbit facing Human+AI display (unclipped)
    {
      start: s('09').start_time,
      end: s('09').end_time,
      posPoints: [[-0.42, 1.32, 2.66], [0.0, 1.24, 2.46], [0.38, 1.28, 2.58]],
      lookPoints: [[0, 1.12, -0.16], [0, 1.14, -0.18], [0, 1.14, -0.16]],
      fovStart: 42,
      fovEnd: 41,
      lighting: 'warm_shop',
      focus: [0, 1.05, 0],
      focusRadius: 3.6,
    },
    // Scene 10 (72.87 -> 77.63): Clean Compute Backdrop for Interactive Poll Card
    {
      start: s('10').start_time,
      end: s('10').end_time,
      posPoints: [[18.18, 1.48, 2.35], [18.0, 1.46, 2.15]],
      lookPoints: [[18.0, 1.45, -1.6], [18.0, 1.45, -1.6]],
      fovStart: 38,
      fovEnd: 36,
      lighting: 'cool_datacenter',
      focus: [18, 1.4, -0.8],
      focusRadius: 3.8,
    },
    // Scene 11 (77.63 -> 90.00): Slow pullback leading into Brand Endcard
    {
      start: s('11').start_time,
      end: DURATION,
      posPoints: [[18.0, 1.46, 2.10], [18.0, 1.56, 3.15]],
      lookPoints: [[18.0, 1.45, -1.6], [18.0, 1.45, -1.6]],
      fovStart: 37,
      fovEnd: 41,
      lighting: 'studio_softbox_engineering',
      focus: [18, 1.4, -0.8],
      focusRadius: 4.0,
    },
  ];
  const segments = rig.compileSegments(rawSegments);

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
    endStart: 87.3,
  });

  // Collect exact stage cut timestamps where physical bay jumps (1-2 frame subtle dark pulse prevents harsh snap)
  const cutTimes = [s('02').start_time, s('03').start_time, s('04').start_time, s('05').start_time, s('06').start_time, s('07').start_time, s('10').start_time];

  let activeLighting = '';
  function applyTime(rawT) {
    const t = Math.max(0, Math.min(DURATION, rawT));

    // Active Pill HUD identification
    let curSceneId = '01';
    for (const meta of PILL_TITLES) {
      const w = sc[meta.id];
      if (w && t >= w.start_time && (t < w.end_time || meta.id === '11')) {
        curSceneId = meta.id;
        if (pillLabel.textContent !== meta.text) {
          pillLabel.textContent = meta.text;
          pillDot.style.background = meta.dot;
          pillDot.style.boxShadow = `0 0 8px ${meta.dot}`;
        }
        break;
      }
    }

    // Subtle 140ms obsidian veil centered exactly on stage bay switches
    let veilOpacity = 0;
    for (const ct of cutTimes) {
      const dist = Math.abs(t - ct);
      if (dist < 0.09) {
        veilOpacity = Math.max(veilOpacity, 0.85 * (1 - dist / 0.09));
      }
    }
    veilEl.style.opacity = veilOpacity.toFixed(3);

    // Scene 10: Pro Instagram Poll + Live Comment Drawer
    const s10 = s('10');
    if (t >= s10.start_time && t < s('11').start_time) {
      const fadeIn = smoothstep(s10.start_time, s10.start_time + 0.35, t);
      const fadeOut = 1 - smoothstep(s10.end_time - 0.25, s10.end_time, t);
      const pAlpha = fadeIn * fadeOut;
      pollEl.style.opacity = pAlpha.toFixed(3);
      pollEl.style.transform = `translateY(${((1 - fadeIn) * 22).toFixed(1)}px)`;

      const tYes = s10.islands?.[1]?.start ?? 75.35;
      const tNo = s10.islands?.[2]?.start ?? 75.85;
      const tCom = s10.islands?.[3]?.start ?? 76.35;

      const pYesBar = smoothstep(tYes - 0.1, tYes + 0.45, t);
      const pNoBar = smoothstep(tNo - 0.1, tNo + 0.45, t);
      btnYes.classList.toggle('active', t >= tYes && t < tNo + 0.15);
      btnNo.classList.toggle('active', t >= tNo && t < tCom + 0.35);
      fillYes.style.width = `${(pYesBar * 68).toFixed(1)}%`;
      fillNo.style.width = `${(pNoBar * 32).toFixed(1)}%`;
      pctYes.style.opacity = pYesBar.toFixed(3);
      pctNo.style.opacity = pNoBar.toFixed(3);

      const cBoxP = smoothstep(s10.start_time + 0.4, s10.start_time + 0.9, t);
      pollCta.style.opacity = cBoxP.toFixed(3);
      pollCta.style.transform = `scale(${(0.96 + cBoxP * 0.04).toFixed(3)})`;

      const c1P = smoothstep(tYes + 0.1, tYes + 0.55, t);
      const c2P = smoothstep(tNo + 0.15, tNo + 0.60, t);
      cmt1.style.opacity = c1P.toFixed(3);
      cmt1.style.transform = `translateY(${((1 - c1P) * 14).toFixed(1)}px) scale(${(0.96 + 0.04 * c1P).toFixed(3)})`;
      cmt2.style.opacity = c2P.toFixed(3);
      cmt2.style.transform = `translateY(${((1 - c2P) * 14).toFixed(1)}px) scale(${(0.96 + 0.04 * c2P).toFixed(3)})`;
    } else {
      pollEl.style.opacity = '0';
    }

    // Scene 11: Pro Instagram Creator Profile Card + Animated Follow Click (before brand endcard at 87.3s)
    const s11 = s('11');
    if (t >= s11.start_time && t < 87.3) {
      const fIn = smoothstep(s11.start_time, s11.start_time + 0.45, t);
      const fOut = 1 - smoothstep(86.4, 87.15, t);
      followEl.style.opacity = (fIn * fOut).toFixed(3);
      followEl.style.transform = `translateY(${((1 - fIn) * 24).toFixed(1)}px) scale(${(0.96 + 0.04 * fIn).toFixed(4)})`;

      // Smoothly rotate IG gradient ring around user's profile avatar
      const ringDeg = ((t - s11.start_time) * 52) % 360;
      storyRing.style.background = `conic-gradient(from ${ringDeg.toFixed(1)}deg, #F58529, #DD2A7B, #8134AF, #515BD4, #F58529)`;

      // Follow button click synced precisely to "Premium Explains-nu follow avvandi." (~80.84s)
      const tClick = s11.islands?.[1]?.start ?? 80.84;
      const curArrive = smoothstep(tClick - 0.85, tClick + 0.10, t);
      const curFade = 1 - smoothstep(tClick + 1.25, tClick + 1.65, t);
      const isFollowed = t >= tClick + 0.14;
      const clickBounce = (t >= tClick + 0.05 && t < tClick + 0.25) ? 0.94 : 1.0;

      followBtn.classList.toggle('is-following', isFollowed);
      followBtn.textContent = isFollowed ? '✓   FOLLOWING' : '+   FOLLOW';
      followBtn.style.transform = `scale(${clickBounce})`;

      const bellOn = t >= tClick + 0.35;
      bellBtn.classList.toggle('is-on', bellOn);
      const bellWiggle = (t >= tClick + 0.35 && t < tClick + 1.15) ? Math.sin((t - tClick) * 26) * 14 : 0;
      bellBtn.style.transform = `rotate(${bellWiggle.toFixed(1)}deg)`;

      // Animated pointer cursor gliding to center of Follow button
      igCursor.style.opacity = (smoothstep(tClick - 0.9, tClick - 0.55, t) * curFade).toFixed(3);
      igCursor.style.left = `${(560 - curArrive * 195).toFixed(1)}px`;
      igCursor.style.top = `${(92 - curArrive * 44).toFixed(1)}px`;

      // Click ripple burst right at click moment
      const ripP = smoothstep(tClick + 0.10, tClick + 0.65, t);
      if (t >= tClick + 0.10 && t <= tClick + 0.68) {
        igTapRipple.style.opacity = (1 - ripP).toFixed(3);
        igTapRipple.style.left = '328px';
        igTapRipple.style.top = '4px';
        igTapRipple.style.transform = `scale(${(0.45 + ripP * 1.15).toFixed(3)})`;
      } else {
        igTapRipple.style.opacity = '0';
      }

      // Sequential Like / Comment / Save highlights
      engLike.classList.toggle('lit-like', t >= tClick + 1.0);
      engComment.classList.toggle('lit-comment', t >= tClick + 1.6);
      engSave.classList.toggle('lit-save', t >= tClick + 2.2);
    } else {
      followEl.style.opacity = '0';
    }

    world.updateAtTime(t);
    subtitles.update(t);
    brandCtrl.update(t);

    rig.evaluate(segments, t, {
      onFocus: (seg) => {
        if (seg.lighting && activeLighting !== seg.lighting) {
          activeLighting = seg.lighting;
          lighting.apply(seg.lighting, 0);
        }
        if (seg.focus) {
          lighting.setShadowFocus(seg.focus[0], seg.focus[1], seg.focus[2], seg.focusRadius || 3.6);
        }
      },
    });

    cinematic.renderFrame();
  }

  activeApplyTime = applyTime;
  applyTime(0);
})();

registerBuildReady(initPromise);
initPromise.catch((err) => {
  console.error('AI_AGENTS_BOOTSTRAP_ERROR', err);
});
