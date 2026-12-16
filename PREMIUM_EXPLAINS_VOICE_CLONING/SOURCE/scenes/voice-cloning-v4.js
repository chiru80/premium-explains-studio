/**
 * PREMIUM EXPLAINS — EP06 V8: Stylized 3D Animated Storytelling Campus
 * Pure 3D animated film universe: 3D Arjun + 3D Amma + detailed 3D Indian living room,
 * 3D AI voice cloning pipeline, 3D spectral lab, 3D cybersecurity shield, and 1930 phone.
 */
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createElectronStreamTube } from '../assets/pe/ENGINE/three/electron-flow.js';
import {
  createStudioCove,
  createAtmosphericShaderPlane,
} from '../assets/pe/ENGINE/three/cinema-shaders.js';
import { createFlagshipPhoneV2 } from '../assets/pe/ENGINE/environments/flagship-phone-v2.js';
import { createStylizedCharacterV8 } from '../characters/stylized-characters-v8.js';
import { drawPhoneScreen, drawMonitorScreen } from '../screens/ui-screens.js';

function smoothstep(a, b, x) {
  const u = Math.max(0, Math.min(1, (x - a) / Math.max(1e-5, b - a)));
  return u * u * (3 - 2 * u);
}

function makeCanvasTex(THREE, w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { canvas, ctx, tex };
}

function createCustomPhone(THREE, mats) {
  const phone = createFlagshipPhoneV2(mats);
  const screenMesh = phone.group.children.find(
    (c) => c.isMesh && c.material && c.material.map && c.material.map.image
  );
  const canvas = screenMesh.material.map.image;
  const ctx = canvas.getContext('2d');
  const tex = screenMesh.material.map;
  let lastKey = '';
  return {
    group: phone.group,
    update(mode, progress, t) {
      const key = `${mode}:${Math.round(progress * 20)}:${Math.round(t * 12)}`;
      if (key === lastKey) return;
      lastKey = key;
      drawPhoneScreen(ctx, mode, progress, t);
      tex.needsUpdate = true;
    },
  };
}

function buildMonitor(THREE, mats, tex, w = 1.44, h = 0.90) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(w + 0.05, h + 0.05, 0.036, 3, 0.01), mats.titaniumFrame);
  body.position.z = -0.02;
  body.castShadow = true;
  g.add(body);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.052, 0.005, 0.038), mats.champagneBrass);
  trim.position.set(0, h * 0.5 + 0.026, -0.02);
  g.add(trim);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  screen.position.z = 0.001;
  g.add(screen);

  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.04), mats.titaniumFrame);
  stand.position.set(0, -h * 0.5 - 0.17, -0.02);
  g.add(stand);

  const base = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.02, 0.24, 2, 0.006), mats.titaniumFrame);
  base.position.set(0, -h * 0.5 - 0.34, 0.02);
  g.add(base);
  return g;
}

export async function createVoiceCloningCampusV4(THREE, scene, mats, texLoader, TIMELINE) {
  const SC = {};
  for (const s of TIMELINE.scenes) SC[s.scene_id] = s;

  const darkFloorMat = new THREE.MeshStandardMaterial({ color: 0x0d121a, roughness: 0.88, metalness: 0.08 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd6b779, emissive: 0xd6b779, emissiveIntensity: 0.75, roughness: 0.3 });
  const blueMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 0.85, roughness: 0.25 });
  const barGeo = new THREE.BoxGeometry(0.048, 1.0, 0.048);

  // ---------------------------------------------------------------------------
  // STAGE A (x = 0): Detailed 3D Indian Evening Living Room + 3D Arjun
  // Used in Scenes 01, 04, 05, 06, and Scene 09 resolution
  // ---------------------------------------------------------------------------
  const stageA = new THREE.Group();
  stageA.position.set(0, 0, 0);
  scene.add(stageA);

  const floorA = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 12),
    new THREE.MeshStandardMaterial({ color: 0x3a2b20, roughness: 0.76 })
  );
  floorA.rotation.x = -Math.PI / 2;
  floorA.receiveShadow = true;
  stageA.add(floorA);

  const rugA = new THREE.Mesh(
    new RoundedBoxGeometry(3.6, 0.016, 2.5, 2, 0.006),
    new THREE.MeshStandardMaterial({ color: 0x5c4638, roughness: 0.94 })
  );
  rugA.position.set(0, 0.008, 0.55);
  rugA.receiveShadow = true;
  stageA.add(rugA);

  const wallA = new THREE.Mesh(
    new THREE.BoxGeometry(8.0, 4.4, 0.2),
    new THREE.MeshStandardMaterial({ color: 0xdfd1be, roughness: 0.88 })
  );
  wallA.position.set(0, 2.2, -0.95);
  wallA.receiveShadow = true;
  stageA.add(wallA);

  const dadoA = new THREE.Mesh(
    new THREE.BoxGeometry(8.0, 0.88, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x563928, roughness: 0.72 })
  );
  dadoA.position.set(0, 0.44, -0.94);
  stageA.add(dadoA);

  // Framed Wall Art
  const artFrame = new THREE.Mesh(new RoundedBoxGeometry(1.05, 0.74, 0.04, 2, 0.008), mats.champagneBrass);
  artFrame.position.set(0, 1.96, -0.84);
  stageA.add(artFrame);
  const artCanvas = new THREE.Mesh(
    new THREE.PlaneGeometry(0.94, 0.63),
    new THREE.MeshStandardMaterial({ color: 0x182740, roughness: 0.55 })
  );
  artCanvas.position.set(0, 1.96, -0.818);
  stageA.add(artCanvas);

  // Plush Sofa + Cushions
  const sofaMat = new THREE.MeshStandardMaterial({ color: 0x363f4e, roughness: 0.86 });
  const sofaBase = new THREE.Mesh(new RoundedBoxGeometry(2.3, 0.42, 0.88, 4, 0.05), sofaMat);
  sofaBase.position.set(0, 0.23, -0.18);
  sofaBase.castShadow = true;
  sofaBase.receiveShadow = true;
  stageA.add(sofaBase);

  const sofaBack = new THREE.Mesh(new RoundedBoxGeometry(2.3, 0.64, 0.22, 4, 0.05), sofaMat);
  sofaBack.position.set(0, 0.68, -0.52);
  sofaBack.castShadow = true;
  stageA.add(sofaBack);

  for (const ax of [-1.06, 1.06]) {
    const arm = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.56, 0.88, 3, 0.04), sofaMat);
    arm.position.set(ax, 0.42, -0.18);
    arm.castShadow = true;
    stageA.add(arm);
  }
  const cushion = new THREE.Mesh(
    new RoundedBoxGeometry(0.36, 0.34, 0.14, 4, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xd6b779, roughness: 0.88 })
  );
  cushion.position.set(-0.74, 0.58, -0.28);
  cushion.rotation.set(-0.18, 0.25, 0.12);
  stageA.add(cushion);

  // Side Table + Glowing Brass Lamp
  const sideTable = new THREE.Mesh(
    new RoundedBoxGeometry(0.54, 0.56, 0.54, 3, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x4a3222, roughness: 0.55 })
  );
  sideTable.position.set(-1.52, 0.28, -0.22);
  sideTable.castShadow = true;
  stageA.add(sideTable);

  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.24, 16), mats.champagneBrass);
  lampBase.position.set(-1.52, 0.68, -0.22);
  stageA.add(lampBase);

  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.20, 0.22, 20, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xf5e6c8, emissive: 0xffb347, emissiveIntensity: 0.7, side: THREE.DoubleSide, roughness: 0.8 })
  );
  lampShade.position.set(-1.52, 0.86, -0.22);
  stageA.add(lampShade);

  const lampLight = new THREE.PointLight(0xffb86c, 2.8, 6.0, 1.6);
  lampLight.position.set(-1.52, 0.88, -0.18);
  stageA.add(lampLight);

  // Coffee Table + Teacup in front
  const coffeeTable = new THREE.Mesh(
    new RoundedBoxGeometry(1.15, 0.05, 0.62, 3, 0.015),
    new THREE.MeshStandardMaterial({ color: 0x4a3222, roughness: 0.52 })
  );
  coffeeTable.position.set(-0.15, 0.36, 0.72);
  coffeeTable.castShadow = true;
  stageA.add(coffeeTable);
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.032, 0.07, 16),
    new THREE.MeshStandardMaterial({ color: 0xf5f3ee, roughness: 0.25 })
  );
  cup.position.set(-0.38, 0.42, 0.70);
  stageA.add(cup);

  // 3D Protagonist Arjun
  const arjun = createStylizedCharacterV8(THREE, mats, 'arjun');
  arjun.root.position.set(0.04, 0.0, -0.16);
  stageA.add(arjun.root);

  const phoneHand = createCustomPhone(THREE, mats);
  phoneHand.group.scale.setScalar(1.05);
  phoneHand.group.position.set(0.0, -0.02, 0.04);
  phoneHand.group.rotation.set(-0.20, 0.15, 0.05);
  arjun.rHand.add(phoneHand.group);

  // Hero Macro Phone for Close-Ups (Scene 01 opening & Scene 06 6-step verification)
  const phoneMacroA = createCustomPhone(THREE, mats);
  phoneMacroA.group.scale.setScalar(2.3);
  phoneMacroA.group.position.set(0.42, 1.05, 0.65);
  phoneMacroA.group.visible = false;
  stageA.add(phoneMacroA.group);

  // ---------------------------------------------------------------------------
  // STAGE AMMA (x = -18): Warm Indian Home Corner + 3D Amma (Scene 09)
  // ---------------------------------------------------------------------------
  const stageAmma = new THREE.Group();
  stageAmma.position.set(-18, 0, 0);
  scene.add(stageAmma);

  const floorAmma = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshStandardMaterial({ color: 0x423125, roughness: 0.78 })
  );
  floorAmma.rotation.x = -Math.PI / 2;
  stageAmma.add(floorAmma);

  const wallAmma = new THREE.Mesh(
    new THREE.BoxGeometry(7.0, 4.2, 0.2),
    new THREE.MeshStandardMaterial({ color: 0xe8d9c5, roughness: 0.88 })
  );
  wallAmma.position.set(0, 2.1, -0.9);
  stageAmma.add(wallAmma);

  const chairAmma = new THREE.Mesh(
    new RoundedBoxGeometry(0.92, 0.44, 0.82, 4, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x5b3a29, roughness: 0.82 })
  );
  chairAmma.position.set(0, 0.22, -0.15);
  stageAmma.add(chairAmma);

  const amma = createStylizedCharacterV8(THREE, mats, 'amma');
  amma.root.position.set(0, 0.0, -0.15);
  stageAmma.add(amma.root);

  const phoneAmma = createCustomPhone(THREE, mats);
  phoneAmma.group.scale.setScalar(1.0);
  phoneAmma.group.position.set(0.0, -0.02, 0.04);
  amma.rHand.add(phoneAmma.group);

  const ammaLight = new THREE.PointLight(0xffcf87, 2.6, 5.5, 1.5);
  ammaLight.position.set(1.2, 1.6, 0.8);
  stageAmma.add(ammaLight);

  // ---------------------------------------------------------------------------
  // STAGE B (x = 18): Scene 02 — 3-Stage AI Voice Cloning Transformation Pipeline
  // ---------------------------------------------------------------------------
  const stageB = new THREE.Group();
  stageB.position.set(18, 0, 0);
  scene.add(stageB);

  const bgB = createAtmosphericShaderPlane(THREE, { width: 9.0, height: 8.0 });
  bgB.mesh.position.set(0, 1.8, -2.5);
  stageB.add(bgB.mesh);

  const floorB = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), darkFloorMat);
  floorB.rotation.x = -Math.PI / 2;
  stageB.add(floorB);

  const origBars = [];
  const synthBars = [];
  for (let i = 0; i < 14; i++) {
    const b1 = new THREE.Mesh(barGeo, goldMat);
    b1.position.set(-1.32 + i * 0.06, 1.35, 0);
    stageB.add(b1);
    origBars.push(b1);

    const b2 = new THREE.Mesh(barGeo, blueMat);
    b2.position.set(0.52 + i * 0.06, 1.35, 0);
    stageB.add(b2);
    synthBars.push(b2);
  }

  const aiCoreB = new THREE.Group();
  aiCoreB.position.set(0, 1.35, 0);
  for (let l = -1; l <= 1; l++) {
    const layer = new THREE.Mesh(
      new RoundedBoxGeometry(0.12, 0.62 - Math.abs(l) * 0.14, 0.44, 3, 0.02),
      new THREE.MeshPhysicalMaterial({
        color: l === 0 ? 0x3b82f6 : 0x1e3a5f,
        emissive: 0x1d4ed8,
        emissiveIntensity: l === 0 ? 0.85 : 0.45,
        roughness: 0.2,
        transparent: true,
        opacity: 0.85,
      })
    );
    layer.position.x = l * 0.18;
    aiCoreB.add(layer);
  }
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.012, 10, 48), mats.champagneBrass);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.010, 10, 48), blueMat);
  ring2.rotation.x = Math.PI / 3;
  aiCoreB.add(ring1, ring2);
  stageB.add(aiCoreB);

  const streamB = createElectronStreamTube(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.05, 1.35, 0),
      new THREE.Vector3(0, 1.35, 0.12),
      new THREE.Vector3(1.05, 1.35, 0),
    ]),
    { radius: 0.018 }
  );
  stageB.add(streamB.mesh);

  // ---------------------------------------------------------------------------
  // STAGE C (x = 36): Scene 03 — Acoustic Engineering Lab (Mic + 3D Spectral Columns + Monitor)
  // ---------------------------------------------------------------------------
  const stageC = new THREE.Group();
  stageC.position.set(36, 0, 0);
  scene.add(stageC);

  const coveC = createStudioCove(THREE, { color: 0x121822, width: 12, depth: 10, height: 6 });
  stageC.add(coveC);

  const deskC = new THREE.Mesh(new RoundedBoxGeometry(2.8, 0.06, 1.1, 3, 0.015), mats.walnutWood);
  deskC.position.set(0, 0.76, 0);
  stageC.add(deskC);

  const micGroup = new THREE.Group();
  micGroup.position.set(-0.92, 0.79, 0.28);
  const micBase = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.11, 0.025, 24), mats.titaniumFrame);
  const micStem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.26, 14), mats.titaniumFrame);
  micStem.position.y = 0.13;
  const micCapsule = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.09, 8, 18), mats.champagneBrass);
  micCapsule.position.y = 0.32;
  const popFilter = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.008, 8, 24), mats.mattePolymer);
  popFilter.position.set(0.085, 0.32, 0.05);
  popFilter.rotation.y = -0.5;
  micGroup.add(micBase, micStem, micCapsule, popFilter);
  stageC.add(micGroup);

  // 3D Spectral Columns (Pitch, Tone, Cadence)
  const specCols = [];
  for (let i = 0; i < 6; i++) {
    const col = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.45, 0.06, 2, 0.01), i % 2 === 0 ? goldMat : blueMat);
    col.position.set(-0.68 + i * 0.10, 0.98, 0.24);
    stageC.add(col);
    specCols.push(col);
  }

  const texC = makeCanvasTex(THREE, 1024, 640);
  const monC = buildMonitor(THREE, mats, texC.tex, 1.44, 0.90);
  monC.position.set(0.14, 1.44, -0.18);
  stageC.add(monC);

  // ---------------------------------------------------------------------------
  // STAGE G (x = 108): Scene 07 — AI Detection Limitations + 3D Shield
  // ---------------------------------------------------------------------------
  const stageG = new THREE.Group();
  stageG.position.set(108, 0, 0);
  scene.add(stageG);

  const bgG = createAtmosphericShaderPlane(THREE, { width: 9.0, height: 8.0 });
  bgG.mesh.position.set(0, 1.8, -2.5);
  stageG.add(bgG.mesh);

  const floorG = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), darkFloorMat);
  floorG.rotation.x = -Math.PI / 2;
  stageG.add(floorG);

  const texG = makeCanvasTex(THREE, 1024, 640);
  const monG = buildMonitor(THREE, mats, texG.tex, 1.48, 0.92);
  monG.position.set(0, 1.38, -0.15);
  stageG.add(monG);

  // ---------------------------------------------------------------------------
  // STAGE H (x = 126): Scene 08 — Reporting Cyber Fraud (1930)
  // ---------------------------------------------------------------------------
  const stageH = new THREE.Group();
  stageH.position.set(126, 0, 0);
  scene.add(stageH);

  const floorH = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), darkFloorMat);
  floorH.rotation.x = -Math.PI / 2;
  stageH.add(floorH);

  const pedestalH = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.78, 32), mats.titaniumFrame);
  pedestalH.position.set(0, 0.39, 0);
  stageH.add(pedestalH);

  const phoneH = createCustomPhone(THREE, mats);
  phoneH.group.scale.setScalar(2.6);
  phoneH.group.position.set(0, 1.24, 0.06);
  stageH.add(phoneH.group);

  // ---------------------------------------------------------------------------
  // Deterministic Per-Frame Update
  // ---------------------------------------------------------------------------
  function updateAtTime(t) {
    const s01 = SC['01'];
    const s04 = SC['04'];
    const s05 = SC['05'];
    const s06 = SC['06'];

    // Stage A (Arjun in Living Room)
    if (t < s01.end_time + 0.5) {
      // Scene 01: 0..3.8s phone close-up, 3.8..10.47s Arjun notices & picks up phone with worried expression
      const isCloseUp = t < 3.8;
      phoneMacroA.group.visible = isCloseUp;
      phoneHand.group.visible = !isCloseUp;
      phoneMacroA.group.scale.setScalar(2.1);
      phoneMacroA.group.position.set(0.0, 1.22, 0.75);
      phoneMacroA.group.rotation.set(0, 0, 0);
      phoneMacroA.update('incoming_amma', t / s01.end_time, t);

      const pick = smoothstep(3.8, 5.5, t);
      arjun.setState({ mood: pick > 0.5 ? 'worried' : 'neutral', phonePose: pick > 0.4 ? 'look' : 'down', t });
      arjun.headPivot.rotation.set(0.10 * pick, -0.08 * pick, 0);
      phoneHand.update('incoming_amma', t / s01.end_time, t);
    } else if (t >= s04.start_time - 0.5 && t < s05.end_time + 0.5) {
      // Scene 04 (Fraud) & Scene 05 (Panic)
      const isS05 = t >= s05.start_time;
      phoneMacroA.group.visible = !isS05;
      phoneHand.group.visible = isS05;
      if (!isS05) {
        phoneMacroA.group.scale.setScalar(1.45);
        phoneMacroA.group.position.set(0.24, 0.98, 0.65);
        phoneMacroA.group.rotation.set(-0.06, -0.14, 0);
        phoneMacroA.update('scam_urgent', 0.5, t);
      }
      arjun.setState({ mood: isS05 ? 'panic' : 'worried', phonePose: 'look', t });
      arjun.headPivot.rotation.set(isS05 ? -0.05 : 0.14, isS05 ? 0.14 : -0.06, 0);
      phoneHand.update('scam_urgent', 0.5, t);
    } else if (t >= s06.start_time - 0.5 && t < s06.end_time + 0.5) {
      // Scene 06: Continuous 6-step verification synced to narration
      const p06 = Math.max(0, Math.min(1, (t - s06.start_time) / (s06.end_time - s06.start_time)));
      let s06Mode = 'pause_pay';
      if (t >= 83.80) s06Mode = 'lock_otp_pin';
      else if (t >= 80.50) s06Mode = 'family_double_check';
      else if (t >= 74.50) s06Mode = 'contacts_dial';
      else if (t >= 71.77) s06Mode = 'end_call';

      phoneMacroA.group.visible = true;
      phoneHand.group.visible = false;
      phoneMacroA.group.scale.setScalar(1.45);
      phoneMacroA.group.position.set(0.24, 0.98, 0.65);
      phoneMacroA.group.rotation.set(-0.06, -0.14, 0);
      phoneMacroA.update(s06Mode, p06, t);

      arjun.setState({
        mood: p06 > 0.72 ? 'relieved' : 'neutral',
        phonePose: p06 > 0.55 && p06 < 0.85 ? 'ear' : 'look',
        t,
      });
      arjun.headPivot.rotation.set(0.06, -0.10, 0);
      phoneHand.update(s06Mode, p06, t);
    } else if (t >= 120.4) {
      // Scene 09: Amma (120.7..123.1s) -> Arjun Relieved (123.1..125.8s)
      phoneMacroA.group.visible = false;
      phoneHand.group.visible = true;
      amma.setState({ mood: 'relieved', phonePose: 'ear', t });
      amma.headPivot.rotation.set(0.02 * Math.sin(t * 2.5), 0.12, 0);
      phoneAmma.update('verified_amma', 1.0, t);

      arjun.setState({ mood: 'relieved', phonePose: 'ear', t });
      arjun.headPivot.rotation.set(-0.02 + Math.sin(t * 2.0) * 0.03, -0.06, 0);
      phoneHand.update('verified_amma', 1.0, t);
    }

    // Stage B: Scene 02
    bgB.setTime(t);
    ring1.rotation.z = t * 0.7;
    ring2.rotation.y = -t * 0.9;
    streamB.setTime(t);
    origBars.forEach((b, i) => {
      b.scale.y = 0.25 + 0.75 * Math.abs(Math.sin(t * 5.2 + i * 0.45));
    });
    synthBars.forEach((b, i) => {
      b.scale.y = 0.25 + 0.75 * Math.abs(Math.sin(t * 5.2 + i * 0.45 - 0.9));
    });

    // Stage C: Scene 03
    specCols.forEach((c, i) => {
      c.scale.y = 0.3 + 0.9 * Math.abs(Math.sin(t * 4.5 + i * 0.7));
    });
    drawMonitorScreen(texC.ctx, 'voice_analysis', t);
    texC.tex.needsUpdate = true;

    // Stage G: Scene 07
    bgG.setTime(t);
    drawMonitorScreen(texG.ctx, 'detection_limits', t);
    texG.tex.needsUpdate = true;

    // Stage H: Scene 08
    phoneH.update('helpline_1930', 1.0, t);
  }

  return { updateAtTime };
}
