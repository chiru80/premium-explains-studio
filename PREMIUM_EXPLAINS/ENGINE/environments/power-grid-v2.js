/**
 * Engine 2.0: Power Generation, Turbine/Generator Cutaway, Step-Up Transformer,
 * HV Transmission Corridor & National Grid Interconnection Map.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { INDIA_MAINLAND_PTS, INDIA_ISLANDS_PTS, INDIA_GRID_HUBS } from '../../ASSETS/geo/india-map-data.js';
import { createElectronStreamTube } from '../three/electron-flow.js';

function createHyperbolicTowerGeo(rBase = 1.15, rWaist = 0.68, rTop = 0.82, height = 3.8) {
  const pts = [];
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = t * height;
    const u = (t - 0.68) / 0.68;
    const r = rWaist + (t < 0.68 ? (rBase - rWaist) * (u * u) : (rTop - rWaist) * ((t - 0.68) / 0.32) ** 1.45);
    pts.push(new THREE.Vector2(r, y));
  }
  return new THREE.LatheGeometry(pts, 32);
}

function createRibbedBushingGeo(height = 0.58, baseR = 0.055) {
  const pts = [new THREE.Vector2(0.01, 0), new THREE.Vector2(baseR, 0)];
  const ribs = 7;
  for (let i = 0; i < ribs; i++) {
    const y0 = (i / ribs) * height;
    const y1 = ((i + 0.5) / ribs) * height;
    const y2 = ((i + 1) / ribs) * height;
    const taper = 1 - i * 0.05;
    pts.push(new THREE.Vector2(baseR * 0.65 * taper, y0));
    pts.push(new THREE.Vector2(baseR * taper, y1));
    pts.push(new THREE.Vector2(baseR * 0.65 * taper, y2));
  }
  pts.push(new THREE.Vector2(0.014, height + 0.08));
  pts.push(new THREE.Vector2(0, height + 0.08));
  return new THREE.LatheGeometry(pts, 20);
}

/**
 * Scene 02: Realistic Indian Thermal/Combined Power Station Complex
 */
export function createPowerStationV2(mats) {
  const group = new THREE.Group();

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), mats.wornConcrete);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Perimeter earth horizon apron
  const terrain = new THREE.Mesh(
    new THREE.RingGeometry(18, 45, 48),
    new THREE.MeshStandardMaterial({ color: 0x4b473c, roughness: 0.96 })
  );
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.y = -0.02;
  group.add(terrain);

  // Main Boiler & Turbine Hall (corrugated steel + architectural steel columns + recessed window bays)
  const boilerHall = new THREE.Mesh(new RoundedBoxGeometry(5.8, 3.8, 3.8, 3, 0.04), mats.corrugatedIron);
  boilerHall.position.set(-1.8, 1.9, -2.8);
  boilerHall.castShadow = true;
  boilerHall.receiveShadow = true;
  group.add(boilerHall);

  const turbineHall = new THREE.Mesh(new RoundedBoxGeometry(7.2, 2.1, 3.2, 3, 0.04), mats.corrugatedIron);
  turbineHall.position.set(1.2, 1.05, 0.4);
  turbineHall.castShadow = true;
  group.add(turbineHall);

  // Architectural roof band & subtle warm clerestory windows (no harsh white neon bar)
  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(7.35, 0.14, 3.35), mats.titaniumFrame);
  roofTrim.position.set(1.2, 2.12, 0.4);
  group.add(roofTrim);
  const glassBay = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 0.24, 0.12),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xd6b779, emissiveIntensity: 0.45, roughness: 0.2 })
  );
  glassBay.position.set(1.2, 1.72, 2.02);
  group.add(glassBay);

  // Tall Flue Chimney Stack with aviation bands
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.48, 7.0, 24), mats.wornConcrete);
  stack.position.set(-4.0, 3.5, -4.1);
  stack.castShadow = true;
  group.add(stack);
  const stackBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.31, 0.34, 0.65, 24),
    new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.7 })
  );
  stackBand.position.set(-4.0, 5.9, -4.1);
  group.add(stackBand);

  // Twin Hyperbolic Cooling Towers with recessed dark flue rim (clean silhouette, no opaque cloud blobs)
  const towerGeo = createHyperbolicTowerGeo(1.36, 0.78, 0.96, 4.5);
  const vaporMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    transparent: true,
    opacity: 0.05,
    roughness: 1.0,
    depthWrite: false,
  });
  const plumes = [];
  for (const [tx, tz] of [[3.5, -4.2], [0.2, -5.8]]) {
    const tower = new THREE.Mesh(towerGeo, mats.wornConcrete);
    tower.position.set(tx, 0.25, tz);
    tower.castShadow = true;
    tower.receiveShadow = true;
    group.add(tower);

    const throat = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.14, 28), mats.mattePolymer);
    throat.position.set(tx, 4.72, tz);
    group.add(throat);

    const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.42, 0.28, 28), mats.galvanizedSteel);
    ring.position.set(tx, 0.14, tz);
    group.add(ring);

    // Subtle rising vertical mist cone rather than solid sphere clusters
    const plume = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 0.76, 1.4, 20, 1, true), vaporMat);
    plume.position.set(tx, 5.45, tz);
    group.add(plume);
    plumes.push(plume);
  }

  // Outgoing Switchyard Gantry & Steel Ductwork Pipes
  for (let i = -1; i <= 1; i++) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 3.4, 12), mats.galvanizedSteel);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(-0.2, 1.35 + i * 0.28, -1.0);
    group.add(pipe);
  }

  for (const gx of [-1.2, 1.2]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.1, 0.14), mats.galvanizedSteel);
    post.position.set(gx, 1.05, 2.8);
    group.add(post);
  }
  const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 0.14), mats.galvanizedSteel);
  crossBeam.position.set(0, 2.05, 2.8);
  group.add(crossBeam);

  function animate(p) {
    plumes.forEach((pl, idx) => {
      pl.position.y = 5.35 + p * 0.45 + Math.sin(p * Math.PI * 2 + idx) * 0.10;
      pl.scale.setScalar(0.95 + p * 0.18);
    });
  }

  return { group, animate };
}

/**
 * Scene 03: Detailed Turbine & Synchronous Generator Technical Cutaway
 */
export function createGeneratorCutawayV2(mats) {
  const group = new THREE.Group();

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), mats.shopTile);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), mats.corrugatedIron);
  wall.position.set(0, 3.0, -3.2);
  group.add(wall);

  // Heavy Concrete Pedestal Plinth
  const plinth = new THREE.Mesh(new RoundedBoxGeometry(3.4, 0.85, 1.6, 3, 0.03), mats.wornConcrete);
  plinth.position.set(0, 0.425, 0);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Horizontal Turbine + Generator Assembly (centered y = 1.48)
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 3.1, 24), mats.galvanizedSteel);
  shaft.rotation.z = Math.PI / 2;
  shaft.position.set(0, 1.48, 0);
  group.add(shaft);

  // Rotating Multi-Stage Turbine Rotor (left side x = -1.25 .. -0.15)
  const rotorPivot = new THREE.Group();
  rotorPivot.position.set(-0.72, 1.48, 0);
  group.add(rotorPivot);

  for (let s = 0; s < 4; s++) {
    const discR = 0.34 + s * 0.085;
    const discX = -0.45 + s * 0.28;
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(discR, discR, 0.06, 28), mats.titaniumFrame);
    disc.rotation.z = Math.PI / 2;
    disc.position.x = discX;
    rotorPivot.add(disc);

    const bladeCount = 16;
    for (let b = 0; b < bladeCount; b++) {
      const ang = (b / bladeCount) * Math.PI * 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.14, 0.018), mats.champagneBrass);
      blade.position.set(discX, Math.cos(ang) * (discR + 0.04), Math.sin(ang) * (discR + 0.04));
      blade.rotation.x = ang;
      blade.rotation.y = 0.32;
      rotorPivot.add(blade);
    }
  }

  // Lower Cutaway Turbine Cradle Shroud (wider radius 0.80 so spinning brass blades stay neatly nested inside!)
  const shroud = new THREE.Mesh(
    new THREE.CylinderGeometry(0.80, 0.80, 1.28, 32, 1, false, Math.PI * 0.45, Math.PI * 1.15),
    new THREE.MeshStandardMaterial({ color: 0x3b4859, metalness: 0.58, roughness: 0.44, side: THREE.DoubleSide })
  );
  shroud.rotation.z = Math.PI / 2;
  shroud.position.set(-0.72, 1.48, 0);
  group.add(shroud);

  // Generator Stator Cutaway (right side x = 0.25 .. 1.35) with Copper Windings
  const statorShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.66, 0.66, 1.18, 32, 1, false, Math.PI * 0.45, Math.PI * 1.15),
    new THREE.MeshStandardMaterial({ color: 0x262e3b, metalness: 0.72, roughness: 0.36, side: THREE.DoubleSide })
  );
  statorShell.rotation.z = Math.PI / 2;
  statorShell.position.set(0.75, 1.48, 0);
  group.add(statorShell);

  // Exposed Copper Stator Windings & Magnetic Rotor Drum
  const genCore = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.92, 24), mats.titaniumFrame);
  genCore.rotation.z = Math.PI / 2;
  genCore.position.set(1.47, 0, 0);
  rotorPivot.add(genCore);

  const poleMat = mats.electricGlow;
  for (let p = 0; p < 4; p++) {
    const a = (p / 4) * Math.PI * 2;
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.08, 0.10), poleMat);
    pole.position.set(1.47, Math.cos(a) * 0.28, Math.sin(a) * 0.28);
    pole.rotation.x = a;
    rotorPivot.add(pole);
  }

  for (let c = 0; c < 10; c++) {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.032, 10, 28), mats.copperWinding);
    coil.rotation.y = Math.PI / 2;
    coil.position.set(0.32 + c * 0.095, 1.48, 0);
    group.add(coil);
  }

  // Explanatory Telemetry Plaque mounted behind turbine deck (wide margins so 100% fits in portrait view!)
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 300;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 768, 300);
  ctx.strokeStyle = '#3B82F6';
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, 760, 292);
  ctx.fillStyle = '#D6B779';
  ctx.font = 'bold 24px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TURBINE → SYNCHRONOUS GENERATOR', 384, 58);
  ctx.fillStyle = '#F5F3EE';
  ctx.font = '600 21px Arial, sans-serif';
  ctx.fillText('Sources: Thermal Steam · Hydro Water · Wind · Solar', 384, 114);
  ctx.fillStyle = '#93C5FD';
  ctx.font = 'bold 22px Arial, sans-serif';
  ctx.fillText('Rotation → Electromagnetic Induction → AC Output', 384, 182);
  ctx.fillStyle = '#22C55E';
  ctx.font = '600 19px Arial, sans-serif';
  ctx.fillText('Plants use source-specific turbine mechanisms', 384, 244);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 0.84), new THREE.MeshBasicMaterial({ map: tex }));
  panel.position.set(0, 2.66, -0.75);
  group.add(panel);

  const hallLight = new THREE.PointLight(0xfff1d6, 4.8, 12, 1.4);
  hallLight.position.set(0.2, 3.6, 2.2);
  group.add(hallLight);

  function animate(p) {
    rotorPivot.rotation.x = p * Math.PI * 10;
  }

  return { group, animate };
}

/**
 * Scene 04: Industrial Step-Up Power Transformer with Core & Windings Cutaway
 */
export function createStepUpTransformerV2(mats) {
  const group = new THREE.Group();

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), mats.wornConcrete);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const plinth = new THREE.Mesh(new RoundedBoxGeometry(2.8, 0.24, 2.0, 3, 0.02), mats.wornConcrete);
  plinth.position.y = 0.12;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Transformer Steel Tank with Recessed Front Inspection Cutaway
  const tankBack = new THREE.Mesh(new RoundedBoxGeometry(1.75, 1.45, 0.72, 3, 0.03), mats.transformerOilGrey);
  tankBack.position.set(0, 0.96, -0.26);
  tankBack.castShadow = true;
  group.add(tankBack);

  const frameRim = new THREE.Mesh(new RoundedBoxGeometry(1.78, 1.48, 0.14, 3, 0.02), mats.titaniumFrame);
  frameRim.position.set(0, 0.96, 0.16);
  group.add(frameRim);

  // Side Radiator Cooling Fins (7 fins left + 7 fins right)
  for (const sx of [-1.05, 1.05]) {
    for (let f = -3; f <= 3; f++) {
      const fin = new THREE.Mesh(new RoundedBoxGeometry(0.28, 1.18, 0.04, 2, 0.005), mats.transformerOilGrey);
      fin.position.set(sx, 0.96, f * 0.14);
      fin.castShadow = true;
      group.add(fin);
    }
  }

  // Overhead Cylindrical Oil Conservator Drum mounted cleanly on rear bracket (zero bushing collision)
  const conservator = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.35, 24), mats.galvanizedSteel);
  conservator.rotation.z = Math.PI / 2;
  conservator.position.set(-0.22, 2.15, -0.58);
  group.add(conservator);

  // Exposed Laminated Core + Primary (Low-Turns) vs Secondary (Many-Turns) Copper Windings
  const coreYokeTop = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.16, 0.24), mats.brushedDarkMetal);
  coreYokeTop.position.set(0, 1.46, 0.22);
  const coreYokeBot = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.16, 0.24), mats.brushedDarkMetal);
  coreYokeBot.position.set(0, 0.48, 0.22);
  group.add(coreYokeTop, coreYokeBot);

  for (const lx of [-0.48, 0.48]) {
    const limb = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.86, 0.22), mats.brushedDarkMetal);
    limb.position.set(lx, 0.97, 0.22);
    group.add(limb);
  }

  // Primary coil (fewer, thicker brass/copper turns on left limb)
  for (let i = 0; i < 5; i++) {
    const turn = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.028, 10, 24), mats.champagneBrass);
    turn.rotation.x = Math.PI / 2;
    turn.position.set(-0.48, 0.66 + i * 0.15, 0.22);
    group.add(turn);
  }
  // Secondary coil (dense high-turns copper winding on right limb)
  for (let i = 0; i < 11; i++) {
    const turn = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.017, 10, 24), mats.copperWinding);
    turn.rotation.x = Math.PI / 2;
    turn.position.set(0.48, 0.60 + i * 0.072, 0.22);
    group.add(turn);
  }

  // Subtle animated magnetic flux ring connecting primary -> secondary inside window
  const fluxRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.012, 8, 40), mats.electricGlow);
  fluxRing.position.set(0, 0.97, 0.22);
  fluxRing.scale.set(1.25, 1.12, 1);
  group.add(fluxRing);

  // 3 Tall Porcelain HV Bushings on Front-Center Top Cover (unobstructed silhouette!)
  const bushGeo = createRibbedBushingGeo(0.62, 0.068);
  for (const bx of [-0.48, 0, 0.48]) {
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.18, 16), mats.transformerOilGrey);
    turret.position.set(bx, 1.78, -0.02);
    const bush = new THREE.Mesh(bushGeo, mats.hvCeramic);
    bush.position.set(bx, 1.86, -0.02);
    bush.rotation.z = bx * -0.15;
    group.add(turret, bush);
  }

  // Clean Step-Up Voltage Indicator Board angled cleanly on front plinth base (never collides with top editorial HUD!)
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 220;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const meterFrame = new THREE.Mesh(new RoundedBoxGeometry(1.48, 0.44, 0.04, 3, 0.01), mats.titaniumFrame);
  meterFrame.position.set(0, 0.43, 0.78);
  meterFrame.rotation.x = -0.32;
  group.add(meterFrame);
  const meterMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.40, 0.39), new THREE.MeshBasicMaterial({ map: tex }));
  meterMesh.position.set(0, 0.435, 0.802);
  meterMesh.rotation.x = -0.32;
  group.add(meterMesh);

  let lastK = -1;
  function updateVoltage(progress = 0) {
    const k = Math.round(progress * 30);
    if (k === lastK) return;
    lastK = k;

    ctx.fillStyle = '#0e1522';
    ctx.fillRect(0, 0, 768, 220);
    ctx.strokeStyle = '#D6B779';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 760, 212);

    ctx.fillStyle = '#D6B779';
    ctx.font = 'bold 22px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STEP-UP TRANSFORMER · VOLTAGE RISE', 384, 46);

    const kv = Math.round(11 + (400 - 11) * progress);
    ctx.fillStyle = '#F5F3EE';
    ctx.font = 'bold 58px Arial, sans-serif';
    ctx.fillText(`11–25 kV  →  ${kv} kV`, 384, 124);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(64, 158, 640, 22);
    ctx.fillStyle = '#3B82F6';
    ctx.fillRect(64, 158, Math.round(640 * progress), 22);

    tex.needsUpdate = true;
    fluxRing.material.emissiveIntensity = 1.0 + 0.8 * Math.sin(progress * Math.PI * 4);
  }
  updateVoltage(0);

  return { group, updateVoltage };
}

/**
 * Scene 05: Steel Lattice 400 kV Transmission Pylons & Catenary Conductors
 */
export function createTransmissionCorridorV2(mats) {
  const group = new THREE.Group();

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 110),
    new THREE.MeshStandardMaterial({ color: 0x3b4432, roughness: 0.95 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  const pylonPositionsZ = [4, -14, -32, -50, -68];
  const armTips = [];

  for (const pz of pylonPositionsZ) {
    const pylon = new THREE.Group();
    pylon.position.set(0, 0, pz);

    // Tapered 4-leg lattice tower structure
    for (const [lx, lz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) {
      const legGeo = new THREE.CylinderGeometry(0.055, 0.09, 9.6, 8);
      const leg = new THREE.Mesh(legGeo, mats.galvanizedSteel);
      leg.position.set(lx * 0.62, 4.75, lz * 0.62);
      leg.rotation.z = lx > 0 ? 0.082 : -0.082;
      leg.rotation.x = lz > 0 ? -0.082 : 0.082;
      pylon.add(leg);
    }
    // Horizontal cross-braces
    for (let y = 1.4; y <= 8.4; y += 1.75) {
      const w = 1.75 - (y / 9.6) * 1.1;
      const brace = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, w), mats.galvanizedSteel);
      brace.position.y = y;
      pylon.add(brace);
    }
    // 2 Crossarms holding insulator strings
    const tipsZ = [];
    for (const [ay, span] of [[6.4, 2.3], [8.3, 1.8]]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(span * 2, 0.12, 0.18), mats.galvanizedSteel);
      arm.position.y = ay;
      pylon.add(arm);
      for (const side of [-span, span]) {
        const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.55, 10), mats.hvCeramic);
        ins.position.set(side, ay - 0.30, 0);
        pylon.add(ins);
        tipsZ.push(new THREE.Vector3(side, ay - 0.58, pz));
      }
    }
    group.add(pylon);
    armTips.push(tipsZ);
  }

  // Realistic sagging catenary conductors + subtle animated energy pulse rings along spans
  const pulseSpheres = [];
  for (let i = 0; i < armTips.length - 1; i++) {
    for (let c = 0; c < armTips[i].length; c++) {
      const p0 = armTips[i][c];
      const p1 = armTips[i + 1][c];
      const mid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
      mid.y -= 0.72; // natural catenary sag
      const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
      const wire = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 18, 0.025, 6, false),
        mats.brushedDarkMetal
      );
      group.add(wire);

      if (c === 0 || c === 1) {
        const stream = createElectronStreamTube(curve, {
          tubularSegments: 24,
          radius: 0.072,
          speed: 1.35,
          pulseCount: 2.5,
          phaseOffset: (i * 0.21 + c * 0.35) % 1,
          coreColor: 0xffffff,
          streamColor: 0x38bdf8,
          edgeColor: 0x1d4ed8,
          intensity: 1.35,
          helixFreq: 72.0,
        });
        group.add(stream.mesh);
        pulseSpheres.push(stream);
      }
    }
  }

  // Clean I²R High Voltage Comparison HUD Panel suspended nicely in right foreground frame
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 240;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0e1522';
  ctx.fillRect(0, 0, 768, 240);
  ctx.strokeStyle = '#3B82F6';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 760, 232);
  ctx.fillStyle = '#D6B779';
  ctx.font = 'bold 24px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WHY HIGH VOLTAGE?  (P = V × I)', 384, 52);
  ctx.fillStyle = '#93C5FD';
  ctx.font = 'bold 34px Arial, sans-serif';
  ctx.fillText('HIGH VOLTAGE (400 kV)   +   LOWER CURRENT', 384, 124);
  ctx.fillStyle = '#22C55E';
  ctx.font = 'bold 28px Arial, sans-serif';
  ctx.fillText('→  Lower Resistive Losses (I²R) Over Long Distance', 384, 192);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const infoBoard = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 0.83), new THREE.MeshBasicMaterial({ map: tex }));
  infoBoard.position.set(0.2, 9.0, -14);
  group.add(infoBoard);

  function animate(p) {
    infoBoard.position.z = -14 - p * 22;
    pulseSpheres.forEach((es) => es.setTime(p * 6.5));
  }

  return { group, animate };
}

/**
 * Scene 06: Architectural 3D Survey of India Interconnected National Grid
 */
function buildIndiaSurfaceTexture(hubs) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Deep midnight-navy topographic relief gradient
  const bg = ctx.createRadialGradient(512, 512, 40, 512, 512, 540);
  bg.addColorStop(0, '#1f3b68');
  bg.addColorStop(0.58, '#162847');
  bg.addColorStop(1, '#0e1a30');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 1024);

  // Crisp subtle 5-deg latitude/longitude coordinate graticule
  ctx.strokeStyle = 'rgba(96, 165, 250, 0.16)';
  ctx.lineWidth = 1.4;
  for (let i = 1; i < 12; i++) {
    const pos = (i / 12) * 1024;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, 1024);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(1024, pos);
    ctx.stroke();
  }

  // Soft regional dispatch zone halos beneath each hub
  hubs.forEach((h) => {
    const hx = ((h.x + 1.55) / 3.1) * 1024;
    const hy = ((1.55 - h.y) / 3.1) * 1024;
    const g = ctx.createRadialGradient(hx, hy, 4, hx, hy, 110);
    g.addColorStop(0, 'rgba(59, 130, 246, 0.34)');
    g.addColorStop(0.5, 'rgba(59, 130, 246, 0.10)');
    g.addColorStop(1, 'rgba(59, 130, 246, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(hx, hy, 110, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(214, 183, 121, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(hx, hy, 36, 0, Math.PI * 2);
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function buildTableReticleTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 1024, 1024);

  const cx = 512, cy = 512;
  const rad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 500);
  rad.addColorStop(0, 'rgba(20, 34, 56, 0.55)');
  rad.addColorStop(0.65, 'rgba(16, 24, 38, 0.28)');
  rad.addColorStop(1, 'rgba(11, 16, 24, 0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle concentric telemetry rings
  [185, 290, 395, 470].forEach((r, idx) => {
    ctx.strokeStyle = idx === 2 ? 'rgba(214, 183, 121, 0.22)' : 'rgba(59, 130, 246, 0.16)';
    ctx.lineWidth = idx === 2 ? 1.8 : 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Subtle compass azimuth tick marks around outer control ring
  for (let deg = 0; deg < 360; deg += 5) {
    const a = (deg * Math.PI) / 180;
    const major = deg % 30 === 0;
    const r0 = major ? 452 : 462;
    const r1 = 470;
    ctx.strokeStyle = major ? 'rgba(214, 183, 121, 0.38)' : 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = major ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGoldRimGeometry(pts, yBottom, height, halfWidth = 0.011) {
  const n = pts.length;
  const inner = [];
  const outer = [];
  for (let i = 0; i < n; i++) {
    const pPrev = pts[(i - 1 + n) % n];
    const pCurr = pts[i];
    const pNext = pts[(i + 1) % n];
    const e1x = pCurr[0] - pPrev[0], e1y = pCurr[1] - pPrev[1];
    const l1 = Math.hypot(e1x, e1y) || 1;
    const n1x = -e1y / l1, n1y = e1x / l1;

    const e2x = pNext[0] - pCurr[0], e2y = pNext[1] - pCurr[1];
    const l2 = Math.hypot(e2x, e2y) || 1;
    const n2x = -e2y / l2, n2y = e2x / l2;

    let mx = n1x + n2x, my = n1y + n2y;
    const ml = Math.hypot(mx, my);
    if (ml < 1e-4) {
      mx = n2x; my = n2y;
    } else {
      mx /= ml; my /= ml;
    }
    const dot = Math.max(0.42, mx * n2x + my * n2y);
    const miter = Math.min(halfWidth * 1.85, halfWidth / dot);
    inner.push([pCurr[0] - mx * miter, pCurr[1] - my * miter]);
    outer.push([pCurr[0] + mx * miter, pCurr[1] + my * miter]);
  }

  const pos = [];
  const pushTri = (a, b, c) => {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  };
  const yTop = yBottom + height;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    // In Three.js world space after -PI/2 X-rotation: worldX = shapeX, worldZ = -shapeY
    const iA = [inner[i][0], yTop, -inner[i][1]];
    const iB = [inner[j][0], yTop, -inner[j][1]];
    const oA = [outer[i][0], yTop, -outer[i][1]];
    const oB = [outer[j][0], yTop, -outer[j][1]];
    const oAb = [outer[i][0], yBottom, -outer[i][1]];
    const oBb = [outer[j][0], yBottom, -outer[j][1]];
    const iAb = [inner[i][0], yBottom, -inner[i][1]];
    const iBb = [inner[j][0], yBottom, -inner[j][1]];

    // Top flat rim
    pushTri(iA, oA, oB);
    pushTri(iA, oB, iB);
    // Outer wall
    pushTri(oAb, oBb, oB);
    pushTri(oAb, oB, oA);
    // Inner wall
    pushTri(iBb, iAb, iA);
    pushTri(iBb, iA, iB);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  return geo;
}

function buildExtrudedMapLayer(pts, extrudeOpts, mapMat, remapUv = false) {
  const shape = new THREE.Shape();
  pts.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, extrudeOpts);
  if (remapUv) {
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, (pos.getX(i) + 1.55) / 3.1, (pos.getY(i) + 1.55) / 3.1);
    }
    uv.needsUpdate = true;
  }
  const mesh = new THREE.Mesh(geo, mapMat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  return mesh;
}

export function createNationalGridMapV2(mats) {
  const group = new THREE.Group();

  // Matte obsidian architectural desk surface + subtle telemetry coordinate reticle
  const tableMat = new THREE.MeshStandardMaterial({ color: 0x0b1018, roughness: 0.78, metalness: 0.25 });
  const table = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), tableMat);
  table.rotation.x = -Math.PI / 2;
  table.receiveShadow = true;
  group.add(table);

  const reticle = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 4.4),
    new THREE.MeshBasicMaterial({ map: buildTableReticleTexture(), transparent: true, depthWrite: false })
  );
  reticle.rotation.x = -Math.PI / 2;
  reticle.position.y = 0.004;
  group.add(reticle);

  const pedestalMat = new THREE.MeshStandardMaterial({
    color: 0x0c1422,
    roughness: 0.56,
    metalness: 0.48,
    envMapIntensity: 0.85,
  });
  const topTex = buildIndiaSurfaceTexture(INDIA_GRID_HUBS);
  const topMat = new THREE.MeshPhysicalMaterial({
    map: topTex,
    roughness: 0.36,
    metalness: 0.28,
    clearcoat: 0.35,
    clearcoatRoughness: 0.28,
    envMapIntensity: 1.05,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xd6b779,
    roughness: 0.28,
    metalness: 0.88,
    envMapIntensity: 1.35,
  });

  // 1. Mainland India — stepped architectural base plinth + mapped relief slab + inlaid champagne-gold border
  const basePedestal = buildExtrudedMapLayer(
    INDIA_MAINLAND_PTS,
    { depth: 0.085, bevelEnabled: true, bevelSize: 0.028, bevelThickness: 0.018, curveSegments: 1 },
    pedestalMat,
    false
  );
  basePedestal.position.y = 0.025;
  group.add(basePedestal);

  const reliefSlab = buildExtrudedMapLayer(
    INDIA_MAINLAND_PTS,
    { depth: 0.068, bevelEnabled: true, bevelSize: 0.007, bevelThickness: 0.012, curveSegments: 1 },
    topMat,
    true
  );
  reliefSlab.position.y = 0.125;
  group.add(reliefSlab);

  const mainRim = new THREE.Mesh(createGoldRimGeometry(INDIA_MAINLAND_PTS, 0.194, 0.022, 0.010), goldTrimMat);
  mainRim.castShadow = true;
  group.add(mainRim);

  // 2. Andaman & Nicobar Islands in matching relief + champagne-gold rim
  INDIA_ISLANDS_PTS.forEach((islePts) => {
    const isleBase = buildExtrudedMapLayer(
      islePts,
      { depth: 0.06, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, curveSegments: 1 },
      pedestalMat,
      false
    );
    isleBase.position.y = 0.025;
    const isleTop = buildExtrudedMapLayer(
      islePts,
      { depth: 0.05, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.008, curveSegments: 1 },
      topMat,
      true
    );
    isleTop.position.y = 0.10;
    const isleRim = new THREE.Mesh(createGoldRimGeometry(islePts, 0.152, 0.016, 0.006), goldTrimMat);
    group.add(isleBase, isleTop, isleRim);
  });

  // 3. Real Geographic Regional Grid Hubs (Obsidian plinth + electric-blue status ring + precision brass turret)
  const mapTopY = 0.206;
  const hubWorldPts = [];
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.72 });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    emissive: 0x3b82f6,
    emissiveIntensity: 1.55,
    roughness: 0.18,
    metalness: 0.2,
  });

  INDIA_GRID_HUBS.forEach((h) => {
    const wx = h.x;
    const wz = -h.y; // +Y in 2D map -> -Z North in world space
    hubWorldPts.push(new THREE.Vector3(wx, mapTopY + 0.095, wz));

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 0.016, 8), pedestalMat);
    plinth.position.set(wx, mapTopY + 0.008, wz);

    const statusHalo = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.0045, 8, 28), ringMat);
    statusHalo.rotation.x = Math.PI / 2;
    statusHalo.position.set(wx, mapTopY + 0.006, wz);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.036, 0.038, 16), goldTrimMat);
    collar.position.set(wx, mapTopY + 0.035, wz);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.011, 0.056, 12), mats.galvanizedSteel);
    mast.position.set(wx, mapTopY + 0.072, wz);

    const nodeCap = new THREE.Mesh(new THREE.OctahedronGeometry(0.019, 1), beaconMat);
    nodeCap.position.set(wx, mapTopY + 0.102, wz);

    group.add(plinth, statusHalo, collar, mast, nodeCap);
  });

  // 4. Synchronous National HVDC / 765 kV Transmission Mesh + Directional Flow Pulses
  // Indices: 0 North, 1 West, 2 Central(Raipur), 3 East, 4 North-East, 5 South-Central(Hyd), 6 Deep South
  const links = [
    [0, 1], [0, 2], [0, 3], [1, 2], [1, 5], [2, 3], [3, 4], [2, 5], [5, 6],
  ];
  const coreArcMat = new THREE.MeshStandardMaterial({
    color: 0xbfdbfe,
    emissive: 0x3b82f6,
    emissiveIntensity: 1.25,
    roughness: 0.2,
    metalness: 0.15,
  });
  const sheathMat = new THREE.MeshBasicMaterial({
    color: 0x60a5fa,
    transparent: true,
    opacity: 0.24,
  });
  const surfaceTraceMat = new THREE.MeshBasicMaterial({
    color: 0x60a5fa,
    transparent: true,
    opacity: 0.32,
  });
  const pulseMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xd6b779,
    emissiveIntensity: 1.9,
    roughness: 0.18,
    metalness: 0.1,
  });

  const streams = [];
  links.forEach(([a, b], idx) => {
    const pA = hubWorldPts[a];
    const pB = hubWorldPts[b];
    const dist = pA.distanceTo(pB);

    // Subtle ground corridor trace directly across the map surface
    const gA = new THREE.Vector3(pA.x, mapTopY + 0.004, pA.z);
    const gB = new THREE.Vector3(pB.x, mapTopY + 0.004, pB.z);
    const groundCurve = new THREE.LineCurve3(gA, gB);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(groundCurve, 4, 0.004, 6, false), surfaceTraceMat));

    // Elevated parabolic HV corridor arc
    const mid = new THREE.Vector3().addVectors(pA, pB).multiplyScalar(0.5);
    mid.y = mapTopY + 0.14 + dist * 0.22;
    const curve = new THREE.QuadraticBezierCurve3(pA, mid, pB);

    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.0085, 8, false), coreArcMat));
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.017, 8, false), sheathMat));

    // Continuous coaxial electron flow stream along each national HVDC corridor
    const stream = createElectronStreamTube(curve, {
      tubularSegments: 36,
      radius: 0.025,
      speed: 1.25,
      pulseCount: 2.2,
      phaseOffset: (idx * 0.17) % 1,
      coreColor: 0xffffff,
      streamColor: 0xfde047,
      edgeColor: 0x3b82f6,
      intensity: 1.4,
      helixFreq: 54.0,
    });
    group.add(stream.mesh);
    streams.push(stream);
  });

  function animate(p) {
    streams.forEach((es) => es.setTime(p * 6.6));
  }

  return { group, animate };
}
