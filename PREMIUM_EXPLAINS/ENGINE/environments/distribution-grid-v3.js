/**
 * PREMIUM EXPLAINS — Engine 3.0 Receiving Substation, 11 kV Distribution Feeder & Street Pole Transformer
 * Replaces V2 primitive-box placeholders with machined industrial geometry, physical yard/street context,
 * dynamic animated voltage step-down readouts, and energized conductor flow pulses.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  addHexBolt,
  createBeveledRingGeo,
  createPorcelainBushingGeo,
  createStrutBatcher,
} from '../three/machined-geometry.js';
import { clamp, createRng, lerp, TAU } from '../animation/easing-core.js';

function addCatenaryLine(group, p0, p1, sag, radius, mat) {
  const mid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
  mid.y -= sag;
  const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, radius, 7, false), mat));
  return curve;
}

function createLatticePortalGantry(struts, xSpan, height, zPos) {
  const halfX = xSpan * 0.5;
  const colW = 0.24;
  // Two lattice tower legs
  for (const side of [-1, 1]) {
    const cx = side * halfX;
    const corners = [
      [-colW, -colW], [colW, -colW], [colW, colW], [-colW, colW],
    ];
    const tiers = [0, 1.35, 2.7, 4.05, height];
    for (let t = 0; t < tiers.length - 1; t++) {
      const y0 = tiers[t], y1 = tiers[t + 1];
      for (let f = 0; f < 4; f++) {
        const nf = (f + 1) % 4;
        const a0 = new THREE.Vector3(cx + corners[f][0], y0, zPos + corners[f][1]);
        const a1 = new THREE.Vector3(cx + corners[f][0], y1, zPos + corners[f][1]);
        const b0 = new THREE.Vector3(cx + corners[nf][0], y0, zPos + corners[nf][1]);
        const b1 = new THREE.Vector3(cx + corners[nf][0], y1, zPos + corners[nf][1]);
        struts.addStrut(a0, a1, 0.048);
        struts.addStrut(a1, b1, 0.032);
        struts.addStrut(a0, b1, 0.025);
        struts.addStrut(b0, a1, 0.025);
      }
    }
  }
  // Overhead lattice truss beam
  const beamBot = height - 0.55;
  const beamTop = height;
  const segs = 7;
  for (const bz of [-colW, colW]) {
    struts.addStrut(new THREE.Vector3(-halfX - 0.35, beamBot, zPos + bz), new THREE.Vector3(halfX + 0.35, beamBot, zPos + bz), 0.045);
    struts.addStrut(new THREE.Vector3(-halfX - 0.35, beamTop, zPos + bz), new THREE.Vector3(halfX + 0.35, beamTop, zPos + bz), 0.045);
    for (let s = 0; s < segs; s++) {
      const x0 = lerp(-halfX, halfX, s / segs);
      const x1 = lerp(-halfX, halfX, (s + 1) / segs);
      struts.addStrut(new THREE.Vector3(x0, beamBot, zPos + bz), new THREE.Vector3(x1, beamTop, zPos + bz), 0.026);
      struts.addStrut(new THREE.Vector3(x0, beamTop, zPos + bz), new THREE.Vector3(x1, beamBot, zPos + bz), 0.026);
    }
  }
}

/**
 * Scene 07: Engine 3.0 Receiving Substation Switchyard
 * Multi-stage step-down architecture (400/220 kV -> 132 kV -> 33/11 kV) with animated breakers,
 * spinning cooling fans, live energy routing, and ground-mounted SCADA step-down kiosk.
 */
export function createReceivingSubstationV3(mats) {
  const group = new THREE.Group();

  // Crushed-stone switchyard gravel bed + paved access apron + perimeter fence
  const gravelMat = new THREE.MeshStandardMaterial({ color: 0x5c5b57, roughness: 0.96, metalness: 0.02 });
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(54, 54), gravelMat);
  yard.rotation.x = -Math.PI / 2;
  yard.receiveShadow = true;
  group.add(yard);

  // Perimeter asphalt walkway & concrete cable trench running down center
  const walkway = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.04, 22), mats.asphaltRoad);
  walkway.position.set(0, 0.02, -1.5);
  walkway.receiveShadow = true;
  group.add(walkway);

  const trenchCover = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.055, 20), mats.rawConcrete);
  trenchCover.position.set(0, 0.03, -1.5);
  group.add(trenchCover);

  // Background Substation Control House
  const ctrlHouse = new THREE.Mesh(new RoundedBoxGeometry(6.8, 2.7, 3.4, 2, 0.04), mats.rawConcrete);
  ctrlHouse.position.set(-4.2, 1.35, -10.5);
  ctrlHouse.castShadow = true;
  ctrlHouse.receiveShadow = true;
  group.add(ctrlHouse);
  const ctrlRoof = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.18, 3.7), mats.navySteel);
  ctrlRoof.position.set(-4.2, 2.78, -10.5);
  group.add(ctrlRoof);
  const ctrlWin = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.65, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xd6b779, emissiveIntensity: 0.35, roughness: 0.25 })
  );
  ctrlWin.position.set(-4.2, 1.72, -8.78);
  group.add(ctrlWin);

  // Lattice steel portal gantries across 3 switchyard bays (400kV rear, 132kV mid, 33/11kV front)
  const yardStruts = createStrutBatcher(group, mats.galvanizedSteel, 1400);
  for (const gz of [-7.2, -2.8, 1.8]) {
    createLatticePortalGantry(yardStruts, 6.2, 5.1, gz);
  }

  // Perimeter steel security fence posts along left/right edges
  for (let fz = -9; fz <= 5; fz += 2.8) {
    for (const fx of [-5.8, 5.8]) {
      yardStruts.addStrut(new THREE.Vector3(fx, 0, fz), new THREE.Vector3(fx, 1.85, fz), 0.04);
    }
  }
  for (const fx of [-5.8, 5.8]) {
    yardStruts.addStrut(new THREE.Vector3(fx, 1.75, -9), new THREE.Vector3(fx, 1.75, 5), 0.025);
    yardStruts.addStrut(new THREE.Vector3(fx, 0.95, -9), new THREE.Vector3(fx, 0.95, 5), 0.022);
  }

  // Overhead tubular aluminum busbars spanning the 3 gantries + suspension insulators
  const phaseXs = [-1.65, 0, 1.65];
  const insGeo = createPorcelainBushingGeo(0.52, 0.044, 7);
  for (const bx of phaseXs) {
    const bus = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 12.0, 12), mats.machinedShaft);
    bus.rotation.x = Math.PI / 2;
    bus.position.set(bx, 4.18, -2.7);
    group.add(bus);

    for (const gz of [-7.2, -2.8, 1.8]) {
      const susp = new THREE.Mesh(insGeo, mats.porcelainBushing);
      susp.rotation.x = Math.PI;
      susp.position.set(bx, 4.68, gz);
      group.add(susp);
    }
  }

  // Build 2 Detailed Step-Down Switchyard Power Transformers (Bay 1 Left: 400->132 kV, Bay 2 Right: 132->33/11 kV)
  const fans = [];
  const hvBushGeo = createPorcelainBushingGeo(0.72, 0.056, 9);
  const mvBushGeo = createPorcelainBushingGeo(0.46, 0.042, 6);
  const tankSteelMat = new THREE.MeshStandardMaterial({
    color: 0x627487,
    roughness: 0.42,
    metalness: 0.52,
    envMapIntensity: 0.95,
  });

  const transformerConfigs = [
    { x: -1.48, z: -1.25, scale: 1.0, label: 'STAGE 1: 400 → 132 kV' },
    { x: 1.48, z: -0.75, scale: 0.94, label: 'STAGE 2: 132 → 33 / 11 kV' },
  ];

  const hvTerminalPts = [[], []];
  const mvTerminalPts = [[], []];

  transformerConfigs.forEach((cfg, idx) => {
    const xf = new THREE.Group();
    xf.position.set(cfg.x, 0, cfg.z);
    xf.scale.setScalar(cfg.scale);
    group.add(xf);

    // Concrete bund plinth
    const pad = new THREE.Mesh(new RoundedBoxGeometry(2.25, 0.20, 2.0, 2, 0.025), mats.wornConcrete);
    pad.position.y = 0.10;
    pad.receiveShadow = true;
    xf.add(pad);

    // Main steel tank + top bolted cover
    const tank = new THREE.Mesh(new RoundedBoxGeometry(1.36, 1.22, 1.08, 3, 0.03), tankSteelMat);
    tank.position.set(0, 0.82, 0);
    tank.castShadow = true;
    tank.receiveShadow = true;
    xf.add(tank);

    const cover = new THREE.Mesh(new RoundedBoxGeometry(1.50, 0.08, 1.20, 2, 0.015), mats.castIron);
    cover.position.set(0, 1.46, 0);
    xf.add(cover);
    for (let bx = -0.58; bx <= 0.58; bx += 0.38) {
      addHexBolt(xf, mats.machinedShaft, mats.darkRubber, bx, 1.51, 0.52, 0.65);
    }

    // Side Radiator Cooling Fin Banks + Spinning Cooling Fans
    for (const side of [-1, 1]) {
      for (let f = -2; f <= 2; f++) {
        const fin = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.92, 0.03, 2, 0.005), mats.transformerGrey);
        fin.position.set(side * 0.88, 0.82, f * 0.14);
        fin.castShadow = true;
        xf.add(fin);
      }
      const shroud = new THREE.Mesh(createBeveledRingGeo(0.16, 0.20, -0.04, 0.04, 0.01, 20), mats.castIron);
      shroud.rotation.y = Math.PI / 2;
      shroud.position.set(side * 1.03, 0.82, 0);
      xf.add(shroud);

      const fanHub = new THREE.Group();
      fanHub.position.set(side * 1.03, 0.82, 0);
      for (let b = 0; b < 5; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.14, 0.036), mats.champagneBrass);
        const a = (b / 5) * TAU;
        blade.position.set(0, Math.cos(a) * 0.08, Math.sin(a) * 0.08);
        blade.rotation.set(a, 0.4, 0);
        fanHub.add(blade);
      }
      xf.add(fanHub);
      fans.push(fanHub);
    }

    // Overhead Oil Conservator Tank + Breather Jar
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.10, 22), mats.galvanizedSteel);
    drum.rotation.z = Math.PI / 2;
    drum.position.set(-0.15, 1.88, -0.40);
    drum.castShadow = true;
    xf.add(drum);
    for (const lx of [-0.46, 0.16]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.05), mats.castIron);
      leg.position.set(lx, 1.66, -0.40);
      xf.add(leg);
    }

    // 3 Tall HV Bushings (rear row) + 3 MV Bushings (front row) with corona rings
    for (const [bIdx, bx] of [-0.42, 0, 0.42].entries()) {
      const hv = new THREE.Mesh(hvBushGeo, mats.porcelainBushing);
      hv.position.set(bx, 1.50, -0.14);
      hv.rotation.x = -0.10;
      hv.castShadow = true;
      const corona = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 8, 20), mats.machinedShaft);
      corona.rotation.x = Math.PI / 2;
      corona.position.set(bx, 2.22, -0.21);
      xf.add(hv, corona);

      const hvWorld = new THREE.Vector3(cfg.x + bx * cfg.scale, 2.24 * cfg.scale, cfg.z - 0.21 * cfg.scale);
      hvTerminalPts[idx].push(hvWorld);

      const mv = new THREE.Mesh(mvBushGeo, mats.porcelainBushing);
      mv.position.set(bx, 1.50, 0.26);
      mv.rotation.x = 0.14;
      mv.castShadow = true;
      xf.add(mv);
      const mvWorld = new THREE.Vector3(cfg.x + bx * cfg.scale, 1.96 * cfg.scale, cfg.z + 0.34 * cfg.scale);
      mvTerminalPts[idx].push(mvWorld);
    }
  });

  // SF6 Circuit Breaker & Post Insulator Columns (positioned cleanly behind SCADA kiosk so zero sightline obstruction)
  const breakerPostGeo = createPorcelainBushingGeo(0.88, 0.065, 10);
  const postInsGeo = createPorcelainBushingGeo(0.55, 0.042, 6);
  const pulsePaths = [];
  for (const [bIdx, bx] of phaseXs.entries()) {
    // Rear 400kV breaker column feeding Stage 1 transformer
    const pedRear = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.92, 0.24, 2, 0.02), mats.galvanizedSteel);
    pedRear.position.set(bx, 0.46, -4.8);
    const colRear = new THREE.Mesh(breakerPostGeo, mats.porcelainBushing);
    colRear.position.set(bx, 0.92, -4.8);
    const headRear = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.16, 0.48, 2, 0.02), mats.machinedShaft);
    headRear.position.set(bx, 1.84, -4.8);
    group.add(pedRear, colRear, headRear);

    // Jumper overhead bus -> rear breaker -> Stage 1 HV bushing
    const cBus = addCatenaryLine(group, new THREE.Vector3(bx, 4.18, -4.8), new THREE.Vector3(bx, 1.88, -4.8), 0.08, 0.02, mats.galvanizedSteel);
    const cIn1 = addCatenaryLine(group, new THREE.Vector3(bx, 1.84, -4.58), hvTerminalPts[0][bIdx], 0.22, 0.02, mats.copperWire);

    // Inter-stage post insulator stand supporting overhead copper bus between Stage 1 and Stage 2
    const midX = -0.15 + bIdx * 0.22;
    const midZ = -2.25;
    const postStand = new THREE.Mesh(new RoundedBoxGeometry(0.14, 2.05, 0.14, 2, 0.015), mats.galvanizedSteel);
    postStand.position.set(midX, 1.025, midZ);
    const postIns = new THREE.Mesh(postInsGeo, mats.porcelainBushing);
    postIns.position.set(midX, 2.05, midZ);
    const postCap = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.08, 0.16, 2, 0.01), mats.machinedShaft);
    postCap.position.set(midX, 2.62, midZ);
    group.add(postStand, postIns, postCap);

    const crossMid = new THREE.Vector3(midX, 2.64, midZ);
    const cBridge1 = addCatenaryLine(group, mvTerminalPts[0][bIdx], crossMid, 0.12, 0.018, mats.copperWire);
    const cBridge2 = addCatenaryLine(group, crossMid, hvTerminalPts[1][bIdx], 0.14, 0.018, mats.copperWire);

    // Front 33/11kV breaker column behind/lateral to kiosk (never blocking center kiosk)
    const frontX = bx === 0 ? 0.92 : bx;
    const frontZ = bx === 0 ? 0.55 : 0.95;
    const pedFront = new THREE.Mesh(new RoundedBoxGeometry(0.20, 0.78, 0.20, 2, 0.02), mats.galvanizedSteel);
    pedFront.position.set(frontX, 0.39, frontZ);
    const colFront = new THREE.Mesh(breakerPostGeo, mats.porcelainBushing);
    colFront.position.set(frontX, 0.78, frontZ);
    colFront.scale.setScalar(0.84);
    const headFront = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.14, 0.40, 2, 0.02), mats.machinedShaft);
    headFront.position.set(frontX, 1.54, frontZ);
    group.add(pedFront, colFront, headFront);

    const cOut2 = addCatenaryLine(group, mvTerminalPts[1][bIdx], new THREE.Vector3(frontX, 1.54, frontZ - 0.16), 0.14, 0.018, mats.copperWire);
    const cExit = addCatenaryLine(group, new THREE.Vector3(frontX, 1.56, frontZ + 0.16), new THREE.Vector3(bx, 3.85, 2.4), 0.12, 0.018, mats.galvanizedSteel);

    for (const [sIdx, crv, mat] of [
      [0, cBus, mats.electricPulse],
      [1, cIn1, mats.electricPulse],
      [2, cBridge1, mats.goldPulse],
      [3, cBridge2, mats.goldPulse],
      [4, cOut2, mats.goldPulse],
      [5, cExit, mats.goldPulse],
    ]) {
      const pkt = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), mat);
      group.add(pkt);
      pulsePaths.push({ mesh: pkt, curve: crv, offset: bIdx * 0.27 + sIdx * 0.15 });
    }
  }

  // Physically Grounded SCADA Step-Down Telemetry Pylon in unobstructed center bay (raised above subtitle zone)
  const kioskBase = new THREE.Mesh(new RoundedBoxGeometry(1.24, 0.14, 0.38, 2, 0.02), mats.rawConcrete);
  kioskBase.position.set(0, 0.07, 1.75);
  group.add(kioskBase);
  for (const px of [-0.46, 0.46]) {
    yardStruts.addStrut(new THREE.Vector3(px, 0.14, 1.75), new THREE.Vector3(px, 1.52, 1.75), 0.038);
  }
  const boardFrame = new THREE.Mesh(new RoundedBoxGeometry(1.28, 0.46, 0.07, 3, 0.015), mats.castIron);
  boardFrame.position.set(0, 1.48, 1.75);
  boardFrame.rotation.x = -0.10;
  boardFrame.castShadow = true;
  group.add(boardFrame);

  const sCanvas = document.createElement('canvas');
  sCanvas.width = 880;
  sCanvas.height = 320;
  const sctx = sCanvas.getContext('2d');
  const sTex = new THREE.CanvasTexture(sCanvas);
  sTex.colorSpace = THREE.SRGBColorSpace;
  const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(1.20, 0.41), new THREE.MeshBasicMaterial({ map: sTex }));
  boardFace.position.set(0, 1.485, 1.79);
  boardFace.rotation.x = -0.10;
  group.add(boardFace);

  yardStruts.finalize();

  let lastKey = -1;
  function drawTelemetry(p) {
    const step = Math.round(p * 30);
    if (step === lastKey) return;
    lastKey = step;

    sctx.fillStyle = '#0d1524';
    sctx.fillRect(0, 0, 880, 320);
    sctx.strokeStyle = '#D6B779';
    sctx.lineWidth = 4;
    sctx.strokeRect(4, 4, 872, 312);

    sctx.fillStyle = '#D6B779';
    sctx.font = 'bold 24px Arial, sans-serif';
    sctx.textAlign = 'center';
    sctx.fillText('RECEIVING SUBSTATION · STEP-DOWN STAGES', 440, 44);

    // 3 progressive stages lighting up sequentially with p
    const stages = [
      { label: '400 / 220 kV', sub: 'EHV IN', tMin: 0.0, col: '#60A5FA', x: 160 },
      { label: '132 / 66 kV', sub: 'STAGE 1', tMin: 0.32, col: '#38BDF8', x: 440 },
      { label: '33 / 11 kV', sub: 'FEEDER OUT', tMin: 0.62, col: '#22C55E', x: 720 },
    ];
    stages.forEach((st, idx) => {
      const active = p >= st.tMin;
      sctx.fillStyle = active ? '#172844' : '#101827';
      sctx.strokeStyle = active ? st.col : '#334155';
      sctx.lineWidth = active ? 4 : 2;
      sctx.beginPath();
      sctx.roundRect(st.x - 115, 84, 230, 134, 14);
      sctx.fill();
      sctx.stroke();

      sctx.fillStyle = active ? st.col : '#64748B';
      sctx.font = 'bold 20px Arial, sans-serif';
      sctx.fillText(st.sub, st.x, 120);

      sctx.fillStyle = active ? '#F5F3EE' : '#94A3B8';
      sctx.font = 'bold 34px Arial, sans-serif';
      sctx.fillText(st.label, st.x, 174);

      if (idx < 2) {
        sctx.fillStyle = p >= stages[idx + 1].tMin ? '#D6B779' : '#475569';
        sctx.font = 'bold 38px Arial, sans-serif';
        sctx.fillText('→', st.x + 140, 162);
      }
    });

    // Bottom progress bar
    sctx.fillStyle = '#1e293b';
    sctx.fillRect(60, 256, 760, 22);
    const grad = sctx.createLinearGradient(60, 0, 820, 0);
    grad.addColorStop(0, '#3B82F6');
    grad.addColorStop(0.5, '#38BDF8');
    grad.addColorStop(1, '#22C55E');
    sctx.fillStyle = grad;
    sctx.fillRect(60, 256, Math.round(760 * clamp(p * 1.1)), 22);

    sTex.needsUpdate = true;
  }
  drawTelemetry(0);

  function animate(p) {
    fans.forEach((f, idx) => {
      f.rotation.x = p * Math.PI * 16 * (idx % 2 === 0 ? 1 : -1);
    });
    pulsePaths.forEach(({ mesh, curve, offset }) => {
      mesh.position.copy(curve.getPoint((p * 2.2 + offset) % 1));
    });
    drawTelemetry(p);
  }

  return { group, animate };
}

/**
 * Scene 08: Engine 3.0 Medium-Voltage (11 kV) Distribution Feeder toward Indian Town
 */
export function createDistributionFeederV3(mats) {
  const group = new THREE.Group();

  const earth = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 110),
    new THREE.MeshStandardMaterial({ color: 0x52573f, roughness: 0.96 })
  );
  earth.rotation.x = -Math.PI / 2;
  earth.position.z = -24;
  earth.receiveShadow = true;
  group.add(earth);

  // Asphalt road + concrete sidewalks & yellow road centerline dashes
  const road = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 100), mats.asphaltRoad);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0.4, 0.02, -24);
  road.receiveShadow = true;
  group.add(road);

  const dashMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.7 });
  for (let dz = 6; dz >= -62; dz -= 3.5) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 1.6), dashMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(0.4, 0.03, dz);
    group.add(dash);
  }

  const poleStruts = createStrutBatcher(group, mats.galvanizedSteel, 500);
  const spanTips = [];
  const rng = createRng(808);
  const wallMats = [
    new THREE.MeshStandardMaterial({ color: 0xd8c8b0, roughness: 0.86 }),
    new THREE.MeshStandardMaterial({ color: 0xc5d0d8, roughness: 0.84 }),
    new THREE.MeshStandardMaterial({ color: 0xd8b89e, roughness: 0.85 }),
  ];

  // Street trees (InstancedMesh)
  const treeCount = 26;
  const trunkInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.14, 1.4, 7), mats.castIron, treeCount);
  const crownInst = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(0.95, 1),
    new THREE.MeshStandardMaterial({ color: 0x3b532f, roughness: 0.9 }),
    treeCount
  );
  const dummy = new THREE.Object3D();
  for (let i = 0; i < treeCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const tx = side * (3.9 + rng() * 3.5);
    const tz = 4 - i * 2.6;
    const s = 0.75 + rng() * 0.65;
    dummy.position.set(tx, 0.7 * s, tz);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);
    dummy.position.set(tx, 1.85 * s, tz);
    dummy.scale.set(s * 1.15, s * 0.95, s * 1.15);
    dummy.updateMatrix();
    crownInst.setMatrixAt(i, dummy.matrix);
  }
  trunkInst.instanceMatrix.needsUpdate = true;
  crownInst.instanceMatrix.needsUpdate = true;
  group.add(trunkInst, crownInst);

  // 11 kV Concrete Distribution Poles with diagonal crossarm braces + pin insulators + town buildings
  const pinGeo = createPorcelainBushingGeo(0.22, 0.036, 4);
  for (let idx = 0; idx < 7; idx++) {
    const pz = 6 - idx * 9.5;
    const px = -2.25;
    const pole = new THREE.Mesh(new RoundedBoxGeometry(0.22, 5.8, 0.24, 2, 0.02), mats.rawConcrete);
    pole.position.set(px, 2.9, pz);
    pole.castShadow = true;
    group.add(pole);

    // Galvanized V-channel crossarm + diagonal struts
    poleStruts.addStrut(new THREE.Vector3(px - 0.88, 5.45, pz), new THREE.Vector3(px + 0.88, 5.45, pz), 0.045);
    poleStruts.addStrut(new THREE.Vector3(px, 4.92, pz), new THREE.Vector3(px - 0.62, 5.45, pz), 0.024);
    poleStruts.addStrut(new THREE.Vector3(px, 4.92, pz), new THREE.Vector3(px + 0.62, 5.45, pz), 0.024);

    // Streetlight arm extending over road
    poleStruts.addStrut(new THREE.Vector3(px, 4.35, pz), new THREE.Vector3(px + 1.05, 4.55, pz), 0.026);
    const lamp = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.08, 0.14),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde68a, emissiveIntensity: 0.7 })
    );
    lamp.position.set(px + 1.05, 4.52, pz);
    group.add(lamp);

    const tips = [];
    for (const ox of [-0.68, 0, 0.68]) {
      const pin = new THREE.Mesh(pinGeo, mats.porcelainBushing);
      pin.position.set(px + ox, 5.48, pz);
      group.add(pin);
      tips.push(new THREE.Vector3(px + ox, 5.71, pz));
    }
    spanTips.push(tips);

    // Realistic Indian town houses with terraces, parapet walls & recessed windows
    for (const [bSide, bx] of [[1, 4.6], [-1, -6.2]]) {
      const h = 2.7 + rng() * 2.1;
      const wMat = wallMats[Math.floor(rng() * wallMats.length)];
      const bldg = new THREE.Mesh(new RoundedBoxGeometry(3.2, h, 3.6, 2, 0.04), wMat);
      bldg.position.set(bx, h * 0.5, pz - 2.2);
      bldg.castShadow = true;
      bldg.receiveShadow = true;
      group.add(bldg);

      const parapet = new THREE.Mesh(new THREE.BoxGeometry(3.38, 0.24, 3.78), mats.navySteel);
      parapet.position.set(bx, h + 0.12, pz - 2.2);
      group.add(parapet);

      const faceX = bx + (bSide > 0 ? -1.62 : 1.62);
      for (const wz of [-0.9, 0.6]) {
        const win = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 0.56, 0.72),
          new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xd6b779, emissiveIntensity: 0.45, roughness: 0.25 })
        );
        win.position.set(faceX, h * 0.58, pz - 2.2 + wz);
        group.add(win);
      }
    }
  }

  poleStruts.finalize();

  const pulses = [];
  for (let i = 0; i < spanTips.length - 1; i++) {
    for (let c = 0; c < 3; c++) {
      const crv = addCatenaryLine(group, spanTips[i][c], spanTips[i + 1][c], 0.34, 0.018, mats.castIron);
      const pkt = new THREE.Mesh(
        new THREE.SphereGeometry(0.068, 10, 10),
        c === 1 ? mats.goldPulse : mats.electricPulse
      );
      group.add(pkt);
      pulses.push({ mesh: pkt, curve: crv, offset: (i * 0.21 + c * 0.33) % 1 });
    }
  }

  function animate(p) {
    pulses.forEach(({ mesh, curve, offset }) => {
      mesh.position.copy(curve.getPoint((p * 1.75 + offset) % 1));
    });
  }

  return { group, animate };
}

/**
 * Scene 09: Engine 3.0 Authentic Indian Street Twin-Pole Distribution Transformer (11 kV -> 230 V)
 * Features full street corner environment, H-frame concrete poles with rungs & DO fuse cutouts,
 * multi-fin oil transformer with conservator + breather + LT feeder box, overhead 11 kV incoming
 * lines -> animated step-down telemetry -> outgoing 230 V street drop cables to illuminated home.
 */
export function createLocalTransformerV3(mats) {
  const group = new THREE.Group();

  // Street ground, asphalt road, concrete footpath curb & Indian residential neighborhood backdrop
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), mats.rawConcrete);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  const road = new THREE.Mesh(new THREE.BoxGeometry(28, 0.04, 5.2), mats.asphaltRoad);
  road.position.set(0, 0.02, 2.8);
  road.receiveShadow = true;
  group.add(road);

  const curb = new THREE.Mesh(new THREE.BoxGeometry(28, 0.14, 0.22), mats.wornConcrete);
  curb.position.set(0, 0.07, 0.18);
  group.add(curb);

  // Yellow-black safety curb striping at transformer corner
  const stripeYellow = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.65 });
  for (let sx = -2.4; sx <= 2.4; sx += 0.8) {
    const mark = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.15, 0.24), stripeYellow);
    mark.position.set(sx, 0.075, 0.18);
    group.add(mark);
  }

  // Indian residential compound wall & sunlit neighborhood house behind/right so "మీ వీధిలో కనిపించే" feels real
  const compWall = new THREE.Mesh(
    new RoundedBoxGeometry(16, 1.45, 0.24, 2, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xd6c7b2, roughness: 0.88 })
  );
  compWall.position.set(0, 0.725, -2.9);
  compWall.castShadow = true;
  compWall.receiveShadow = true;
  group.add(compWall);

  const house = new THREE.Mesh(
    new RoundedBoxGeometry(4.8, 3.6, 3.8, 2, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xdfcfb9, roughness: 0.84 })
  );
  house.position.set(4.1, 1.8, -5.2);
  house.castShadow = true;
  group.add(house);
  const hRoof = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.22, 4.1), mats.navySteel);
  hRoof.position.set(4.1, 3.7, -5.2);
  group.add(hRoof);
  for (const wy of [1.45, 2.75]) {
    const win = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.58, 0.1),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xd6b779, emissiveIntensity: 0.55, roughness: 0.2 })
    );
    win.position.set(3.5, wy, -3.28);
    group.add(win);
  }

  // Neighborhood street tree on left
  const treeTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 2.2, 8), mats.castIron);
  treeTrunk.position.set(-3.4, 1.1, -2.1);
  const treeCrown = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1.45, 1),
    new THREE.MeshStandardMaterial({ color: 0x3b532f, roughness: 0.9 })
  );
  treeCrown.position.set(-3.4, 3.1, -2.1);
  treeCrown.castShadow = true;
  group.add(treeTrunk, treeCrown);

  // Twin Pre-stressed Concrete H-Frame Poles + galvanized channels + climbing rungs
  const hStruts = createStrutBatcher(group, mats.galvanizedSteel, 320);
  for (const px of [-0.76, 0.76]) {
    const pole = new THREE.Mesh(new RoundedBoxGeometry(0.21, 5.2, 0.24, 2, 0.02), mats.rawConcrete);
    pole.position.set(px, 2.6, -0.55);
    pole.castShadow = true;
    pole.receiveShadow = true;
    group.add(pole);

    // Concrete plinth collar
    const collar = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.28, 0.34, 2, 0.02), mats.wornConcrete);
    collar.position.set(px, 0.14, -0.55);
    group.add(collar);
  }

  // Horizontal Steel Channels: Top 11 kV arm, DO-Fuse arm, Transformer plinth channel, Lower plaque frame
  hStruts.addStrut(new THREE.Vector3(-1.12, 4.92, -0.55), new THREE.Vector3(1.12, 4.92, -0.55), 0.065);
  hStruts.addStrut(new THREE.Vector3(-1.05, 4.22, -0.55), new THREE.Vector3(1.05, 4.22, -0.55), 0.052);
  hStruts.addStrut(new THREE.Vector3(-0.98, 2.38, -0.55), new THREE.Vector3(0.98, 2.38, -0.55), 0.075);
  hStruts.addStrut(new THREE.Vector3(-0.88, 2.18, -0.55), new THREE.Vector3(0.88, 2.18, -0.55), 0.045);
  // Diagonal anti-sway X-brace between H-poles
  hStruts.addStrut(new THREE.Vector3(-0.76, 0.65, -0.55), new THREE.Vector3(0.76, 1.85, -0.55), 0.024);
  hStruts.addStrut(new THREE.Vector3(0.76, 0.65, -0.55), new THREE.Vector3(-0.76, 1.85, -0.55), 0.024);

  // Oil-Cooled Pole-Mounted Distribution Transformer (raised cleanly to y=2.42 so plaque sits well above subtitle zone)
  const poleTankMat = new THREE.MeshStandardMaterial({
    color: 0x6b7e92,
    roughness: 0.40,
    metalness: 0.48,
    envMapIntensity: 0.98,
  });
  const xfGroup = new THREE.Group();
  xfGroup.position.set(0, 2.42, -0.55);
  group.add(xfGroup);

  const tank = new THREE.Mesh(new RoundedBoxGeometry(1.02, 1.04, 0.68, 3, 0.028), poleTankMat);
  tank.position.set(0, 0.54, 0);
  tank.castShadow = true;
  tank.receiveShadow = true;
  xfGroup.add(tank);

  const lid = new THREE.Mesh(new RoundedBoxGeometry(1.08, 0.065, 0.74, 2, 0.015), mats.castIron);
  lid.position.set(0, 1.08, 0);
  xfGroup.add(lid);
  for (let bx = -0.44; bx <= 0.44; bx += 0.22) {
    addHexBolt(xfGroup, mats.machinedShaft, mats.darkRubber, bx, 1.12, 0.31, 0.55);
  }

  // Prominent multi-tube radiator cooling fins on both sides + manifold headers
  for (const side of [-1, 1]) {
    const rx = side * 0.64;
    for (let f = -2; f <= 2; f++) {
      const fin = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.82, 0.032, 2, 0.005), mats.transformerGrey);
      fin.position.set(rx, 0.54, f * 0.115);
      fin.castShadow = true;
      xfGroup.add(fin);
    }
    for (const my of [0.90, 0.18]) {
      const header = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.58, 12), mats.galvanizedSteel);
      header.rotation.x = Math.PI / 2;
      header.position.set(rx, my, 0);
      xfGroup.add(header);
    }
  }

  // Conservator Drum + Silica Gel Breather Jar
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.82, 22), mats.galvanizedSteel);
  drum.rotation.z = Math.PI / 2;
  drum.position.set(-0.10, 1.38, -0.24);
  drum.castShadow = true;
  xfGroup.add(drum);
  const breather = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.16, 12), mats.electricPulse);
  breather.position.set(0.36, 1.24, -0.24);
  xfGroup.add(breather);

  // Top 3 HV Porcelain Bushings (11 kV) + Drop-Out Fuse Cutouts on upper arm + Incoming 11 kV Overhead Lines
  const hvBushGeo = createPorcelainBushingGeo(0.42, 0.038, 6);
  const lvBushGeo = createPorcelainBushingGeo(0.20, 0.026, 4);
  const doFuseGeo = createPorcelainBushingGeo(0.30, 0.028, 5);
  const inPulses = [];
  const outPulses = [];

  for (const [idx, bx] of [-0.32, 0, 0.32].entries()) {
    const hv = new THREE.Mesh(hvBushGeo, mats.porcelainBushing);
    hv.position.set(bx, 1.11, 0.08);
    hv.castShadow = true;
    xfGroup.add(hv);

    // Top pole-head pin insulator + DO fuse cutout assembly mounted on y=4.22 crossarm
    const topPin = new THREE.Mesh(doFuseGeo, mats.porcelainBushing);
    topPin.position.set(bx * 1.65, 4.96, -0.55);
    const fuseIns = new THREE.Mesh(doFuseGeo, mats.porcelainBushing);
    fuseIns.scale.setScalar(0.65);
    fuseIns.rotation.x = Math.PI * 0.5;
    fuseIns.position.set(bx * 1.52, 4.22, -0.46);
    const fuseBody = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.30, 8), mats.champagneBrass);
    fuseBody.position.set(bx * 1.52, 4.22, -0.28);
    fuseBody.rotation.x = 0.25;
    group.add(topPin, fuseIns, fuseBody);

    // Incoming 11 kV street overhead wire -> top pin -> DO fuse -> transformer HV bushing
    const far11 = new THREE.Vector3(-8.5, 5.25, -1.6 + idx * 0.48);
    const pinPt = new THREE.Vector3(bx * 1.65, 5.24, -0.55);
    const fuseTop = new THREE.Vector3(bx * 1.52, 4.35, -0.32);
    const fuseBot = new THREE.Vector3(bx * 1.52, 4.08, -0.25);
    const hvTip = new THREE.Vector3(bx, 3.96, -0.47);
    const cIn = addCatenaryLine(group, far11, pinPt, 0.24, 0.016, mats.castIron);
    const cTopDrop = addCatenaryLine(group, pinPt, fuseTop, 0.04, 0.014, mats.copperWire);
    const cDrop = addCatenaryLine(group, fuseBot, hvTip, 0.05, 0.014, mats.copperWire);

    for (const crv of [cIn, cTopDrop, cDrop]) {
      const pkt = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), mats.electricPulse);
      group.add(pkt);
      inPulses.push({ mesh: pkt, curve: crv, offset: idx * 0.31 });
    }
  }

  // Front LV Bushings -> Copper riser -> Pole-mounted LT Distribution Box mounted OUTSIDE right H-pole (clear of plaque!)
  const ltBox = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.56, 0.26, 2, 0.02), mats.galvanizedSteel);
  ltBox.position.set(1.06, 2.04, -0.52);
  ltBox.castShadow = true;
  group.add(ltBox);
  hStruts.addStrut(new THREE.Vector3(0.76, 2.04, -0.52), new THREE.Vector3(1.06, 2.04, -0.52), 0.036);

  for (const [idx, bx] of [-0.24, 0.24].entries()) {
    const lv = new THREE.Mesh(lvBushGeo, mats.porcelainBushing);
    lv.rotation.x = Math.PI / 2;
    lv.position.set(bx, 0.72, 0.34);
    xfGroup.add(lv);

    const lvTip = new THREE.Vector3(bx, 3.14, 0.0);
    const boxTop = new THREE.Vector3(0.98 + idx * 0.14, 2.32, -0.52);
    const cLv = new THREE.CatmullRomCurve3([
      lvTip,
      new THREE.Vector3(bx + 0.16, 2.94, 0.06),
      new THREE.Vector3(0.76 + idx * 0.14, 2.52, -0.22),
      boxTop,
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(cLv, 18, 0.014, 7, false), mats.copperWire));
    const pLv = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), mats.goldPulse);
    group.add(pLv);
    outPulses.push({ mesh: pLv, curve: cLv, offset: idx * 0.45 });
  }

  // Outgoing 230V service drop cable from LT distribution box into the Indian neighborhood home
  const cHome = addCatenaryLine(
    group,
    new THREE.Vector3(1.24, 2.16, -0.52),
    new THREE.Vector3(3.8, 3.1, -3.35),
    0.26,
    0.018,
    mats.darkRubber
  );
  for (let k = 0; k < 3; k++) {
    const pHome = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), mats.goldPulse);
    group.add(pHome);
    outPulses.push({ mesh: pHome, curve: cHome, offset: k / 3 });
  }

  // Animated Pole-Mounted Voltage Reduction Plaque centered cleanly between H-poles at y=1.82 (well ABOVE captions!)
  const plaqueFrame = new THREE.Mesh(new RoundedBoxGeometry(1.32, 0.44, 0.05, 3, 0.012), mats.castIron);
  plaqueFrame.position.set(0.0, 1.82, -0.52);
  group.add(plaqueFrame);

  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 240;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const board = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.38), new THREE.MeshBasicMaterial({ map: tex }));
  board.position.set(0.0, 1.82, -0.49);
  group.add(board);

  hStruts.finalize();

  let lastK = -1;
  function drawPlaque(p) {
    const k = Math.round(p * 28);
    if (k === lastK) return;
    lastK = k;

    const u = clamp((p - 0.18) / 0.65);
    const liveVolts = Math.round(lerp(11000, 230, u));

    ctx.fillStyle = '#0d1524';
    ctx.fillRect(0, 0, 768, 240);
    ctx.strokeStyle = '#D6B779';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 760, 232);

    ctx.fillStyle = '#D6B779';
    ctx.font = 'bold 22px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STREET DISTRIBUTION TRANSFORMER', 384, 42);

    ctx.fillStyle = '#60A5FA';
    ctx.font = 'bold 34px Arial, sans-serif';
    ctx.fillText('11,000 V (11 kV)', 185, 114);

    ctx.fillStyle = '#D6B779';
    ctx.font = 'bold 38px Arial, sans-serif';
    ctx.fillText('→', 384, 116);

    ctx.fillStyle = u > 0.85 ? '#22C55E' : '#F5F3EE';
    ctx.font = 'bold 40px Arial, sans-serif';
    ctx.fillText(`${liveVolts.toLocaleString('en-US')} V`, 580, 116);

    ctx.fillStyle = '#93C5FD';
    ctx.font = '600 21px Arial, sans-serif';
    ctx.fillText('STEP-DOWN TO SAFE ~230 V HOME SUPPLY', 384, 166);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(64, 192, 640, 18);
    ctx.fillStyle = u > 0.85 ? '#22C55E' : '#D6B779';
    ctx.fillRect(64, 192, Math.round(640 * u), 18);

    tex.needsUpdate = true;
  }
  drawPlaque(0);

  function animate(p) {
    inPulses.forEach(({ mesh, curve, offset }) => {
      mesh.position.copy(curve.getPoint((p * 2.5 + offset) % 1));
    });
    outPulses.forEach(({ mesh, curve, offset }) => {
      mesh.position.copy(curve.getPoint((p * 1.9 + offset) % 1));
    });
    drawPlaque(p);
  }

  return { group, animate };
}
