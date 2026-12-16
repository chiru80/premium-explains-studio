/**
 * PREMIUM EXPLAINS — Engine 3.0 Residential Metering/Wiring & Electrical Safety Scenes
 * Replaces V2 disconnected-cable meter and bare-box safety bay with physically connected
 * residential service-drop -> smart kWh meter -> sequential MCB -> cutaway home wiring,
 * and a fenced HV transformer/live-line safety bay with warning beacons & lineman PPE stand.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  addHexBolt,
  createPorcelainBushingGeo,
  createStrutBatcher,
} from '../three/machined-geometry.js';
import { clamp, lerp, smoothstep, TAU } from '../animation/easing-core.js';

function addTubeCurve(group, pts, radius, mat, radialSegs = 8) {
  const curve = new THREE.CatmullRomCurve3(pts);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 26, radius, radialSegs, false), mat));
  return curve;
}

/**
 * Scene 11: Engine 3.0 Service Line -> Weatherhead Conduit -> Digital kWh Meter -> MCB Panel -> Home Wiring
 */
export function createMeterPanelV3(mats) {
  const group = new THREE.Group();

  // Residential exterior utility alcove: tiled veranda floor, painted plaster wall, concrete plinth & roof eaves
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), mats.rawConcrete);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xd6c7b4, roughness: 0.86, metalness: 0.02 });
  const wall = new THREE.Mesh(new THREE.BoxGeometry(10, 5.2, 0.24), wallMat);
  wall.position.set(0, 2.6, -0.52);
  wall.receiveShadow = true;
  group.add(wall);

  // Lower stone/plaster skirting dado band
  const dado = new THREE.Mesh(new THREE.BoxGeometry(10, 0.92, 0.28), new THREE.MeshStandardMaterial({ color: 0x8d867b, roughness: 0.9 }));
  dado.position.set(0, 0.46, -0.52);
  dado.receiveShadow = true;
  group.add(dado);

  // Protective corrugated weather awning above meter/MCB bay (raised to y=2.76 so 3-stage banner sits cleanly underneath)
  const awning = new THREE.Mesh(new RoundedBoxGeometry(3.0, 0.08, 0.72, 2, 0.015), mats.navySteel);
  awning.position.set(0.15, 2.78, -0.14);
  awning.rotation.x = 0.14;
  awning.castShadow = true;
  group.add(awning);

  // Recessed Cutaway Home-Wiring Cavity on Right Wall (shows color-coded Phase/Neutral/Earth conduits going into house)
  const cavityBack = new THREE.Mesh(new RoundedBoxGeometry(0.68, 1.48, 0.06, 2, 0.01), mats.castIron);
  cavityBack.position.set(1.06, 2.15, -0.39);
  group.add(cavityBack);
  const cavityRim = new THREE.Mesh(new RoundedBoxGeometry(0.76, 1.56, 0.03, 2, 0.01), mats.rawConcrete);
  cavityRim.position.set(1.06, 2.15, -0.405);
  group.add(cavityRim);

  // Color-coded insulated home circuit wires inside wall cavity (Red Phase, Blue Neutral, Green Earth)
  const phaseWireMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42 });
  const neutralWireMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.42 });
  const earthWireMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.42 });

  // 1. Overhead Weatherproof Service Drop Cable -> Galvanized Weatherhead Bracket -> PVC Conduit -> Meter
  const anchorHook = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 8, 18), mats.galvanizedSteel);
  anchorHook.position.set(-1.12, 2.18, -0.34);
  const weatherHead = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.04, 0.12, 14), mats.galvanizedSteel);
  weatherHead.position.set(-0.78, 2.12, -0.36);
  group.add(anchorHook, weatherHead);

  // Service drop cable curving smoothly from street pole into weatherhead, then inside conduit straight into meter!
  const cService = addTubeCurve(
    group,
    [
      new THREE.Vector3(-2.35, 2.88, 0.45),
      new THREE.Vector3(-1.42, 2.34, -0.05),
      new THREE.Vector3(-1.12, 2.18, -0.34),
      new THREE.Vector3(-0.78, 2.16, -0.36),
    ],
    0.024,
    mats.darkRubber
  );
  // Rigid galvanized/PVC drop conduit directly from weatherhead down into meter top gland
  const cDropGland = addTubeCurve(
    group,
    [
      new THREE.Vector3(-0.78, 2.10, -0.36),
      new THREE.Vector3(-0.70, 1.96, -0.35),
      new THREE.Vector3(-0.60, 1.88, -0.34),
    ],
    0.022,
    mats.galvanizedSteel
  );
  for (const cy of [2.04, 1.95]) {
    const clampRing = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.05), mats.castIron);
    clampRing.position.set(-0.73, cy, -0.36);
    group.add(clampRing);
  }

  // 2. Detailed 3D Digital Smart kWh Energy Meter on Left-Center Wall (x = -0.56, y = 1.56)
  const meterBackplate = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.72, 0.04, 2, 0.01), mats.rawConcrete);
  meterBackplate.position.set(-0.56, 1.56, -0.38);
  const meterBody = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.62, 0.14, 3, 0.018), mats.castIron);
  meterBody.position.set(-0.56, 1.56, -0.32);
  meterBody.castShadow = true;
  // Terminal block shroud at bottom of meter + seal bolts
  const termBlock = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.12, 0.12, 2, 0.01), mats.darkRubber);
  termBlock.position.set(-0.56, 1.24, -0.31);
  group.add(meterBackplate, meterBody, termBlock);
  for (const bx of [-0.71, -0.41]) {
    addHexBolt(group, mats.machinedShaft, mats.darkRubber, bx, 1.24, -0.24, 0.5);
  }

  const mCanvas = document.createElement('canvas');
  mCanvas.width = 420;
  mCanvas.height = 540;
  const mctx = mCanvas.getContext('2d');
  const mTex = new THREE.CanvasTexture(mCanvas);
  mTex.colorSpace = THREE.SRGBColorSpace;
  const mFace = new THREE.Mesh(new THREE.PlaneGeometry(0.39, 0.48), new THREE.MeshBasicMaterial({ map: mTex }));
  mFace.position.set(-0.56, 1.59, -0.247);
  group.add(mFace);

  // Subtle clear glass meter bezel
  const glassCover = new THREE.Mesh(
    new RoundedBoxGeometry(0.42, 0.52, 0.02, 2, 0.008),
    new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, roughness: 0.08, transmission: 0.65, transparent: true, opacity: 0.25 })
  );
  glassCover.position.set(-0.56, 1.59, -0.238);
  group.add(glassCover);

  // 3. Conduit Bridge from Meter Bottom Terminal -> Main MCB Distribution Board (x = 0.28, y = 1.56)
  const cMeterToMcb = addTubeCurve(
    group,
    [
      new THREE.Vector3(-0.46, 1.22, -0.32),
      new THREE.Vector3(-0.46, 1.12, -0.34),
      new THREE.Vector3(0.18, 1.12, -0.34),
      new THREE.Vector3(0.18, 1.26, -0.33),
    ],
    0.020,
    mats.galvanizedSteel
  );

  // 4. Detailed Multi-Circuit MCB Distribution Board with Open Hinged Cover & Sequential Breakers
  const mcbBox = new THREE.Mesh(new RoundedBoxGeometry(0.64, 0.60, 0.14, 3, 0.018), mats.galvanizedSteel);
  mcbBox.position.set(0.28, 1.56, -0.33);
  mcbBox.castShadow = true;
  const mcbInterior = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.50, 0.04, 2, 0.01), mats.castIron);
  mcbInterior.position.set(0.28, 1.56, -0.265);
  const dinRail = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.035, 0.02), mats.machinedShaft);
  dinRail.position.set(0.28, 1.56, -0.245);
  group.add(mcbBox, mcbInterior, dinRail);

  // Hinged transparent smoked-tint door swung cleanly open at top
  const mcbDoor = new THREE.Mesh(
    new RoundedBoxGeometry(0.58, 0.42, 0.016, 2, 0.006),
    new THREE.MeshPhysicalMaterial({ color: 0x93c5fd, roughness: 0.12, transparent: true, opacity: 0.32 })
  );
  mcbDoor.position.set(0.28, 1.98, -0.14);
  mcbDoor.rotation.x = -1.08;
  group.add(mcbDoor);

  // 5 MCB Breakers (Main Isolator + 4 Branch Circuits) that toggle ON sequentially
  const breakerToggles = [];
  const breakerSpecs = [
    { x: 0.08, label: 'MAIN', mat: mats.electricPulse, delay: 0.34 },
    { x: 0.18, label: 'LIGHT', mat: mats.champagneBrass, delay: 0.42 },
    { x: 0.28, label: 'FAN', mat: mats.champagneBrass, delay: 0.48 },
    { x: 0.38, label: 'PLUG', mat: mats.champagneBrass, delay: 0.54 },
    { x: 0.48, label: 'HOME', mat: mats.champagneBrass, delay: 0.60 },
  ];
  breakerSpecs.forEach((bs, idx) => {
    const body = new THREE.Mesh(
      new RoundedBoxGeometry(0.082, 0.22, 0.06, 2, 0.006),
      idx === 0 ? mats.navySteel : mats.rawConcrete
    );
    body.position.set(bs.x, 1.56, -0.225);
    const pivot = new THREE.Group();
    pivot.position.set(bs.x, 1.56, -0.195);
    const toggle = new THREE.Mesh(
      new RoundedBoxGeometry(0.056, 0.032, 0.038, 2, 0.004),
      idx === 0 ? new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 }) : mats.navySteel
    );
    toggle.position.z = 0.014;
    pivot.add(toggle);
    // Small green/red status dot above each breaker
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.016, 0.01), mats.goldPulse.clone());
    led.position.set(bs.x, 1.63, -0.192);
    group.add(body, pivot, led);
    breakerToggles.push({ pivot, led, delay: bs.delay });
  });

  // 5. Outgoing Home Wiring Conduits from MCB Box -> Cutaway Wall Cavity -> Upward/Rightward into Home Rooms!
  const cBranchMain = addTubeCurve(
    group,
    [
      new THREE.Vector3(0.48, 1.84, -0.32),
      new THREE.Vector3(0.48, 2.08, -0.34),
      new THREE.Vector3(0.92, 2.08, -0.35),
    ],
    0.018,
    mats.copperWire
  );
  const cCavityRed = addTubeCurve(
    group,
    [
      new THREE.Vector3(0.92, 2.08, -0.35),
      new THREE.Vector3(0.98, 2.38, -0.35),
      new THREE.Vector3(0.98, 2.95, -0.35),
    ],
    0.014,
    phaseWireMat
  );
  const cCavityBlue = addTubeCurve(
    group,
    [
      new THREE.Vector3(0.92, 2.04, -0.35),
      new THREE.Vector3(1.06, 2.28, -0.35),
      new THREE.Vector3(1.06, 2.95, -0.35),
    ],
    0.014,
    neutralWireMat
  );
  const cCavityGreen = addTubeCurve(
    group,
    [
      new THREE.Vector3(0.92, 2.00, -0.35),
      new THREE.Vector3(1.14, 2.18, -0.35),
      new THREE.Vector3(1.14, 2.95, -0.35),
    ],
    0.014,
    earthWireMat
  );

  // Energy flow packets traveling sequentially: Service Drop -> Meter -> MCB -> Home Wiring
  const pulses = [];
  for (const [idx, crv, colMat, phaseStart, speed] of [
    [0, cService, mats.electricPulse, 0.0, 2.4],
    [1, cDropGland, mats.electricPulse, 0.12, 2.8],
    [2, cMeterToMcb, mats.goldPulse, 0.25, 2.4],
    [3, cBranchMain, mats.goldPulse, 0.42, 2.4],
    [4, cCavityRed, mats.goldPulse, 0.52, 2.4],
    [5, cCavityBlue, mats.electricPulse, 0.56, 2.4],
  ]) {
    for (let k = 0; k < 2; k++) {
      const pkt = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), colMat);
      group.add(pkt);
      pulses.push({ mesh: pkt, curve: crv, offset: phaseStart + k * 0.5, speed, minP: phaseStart * 0.7 });
    }
  }

  // Grounded 3-Stage Flow Banner mounted cleanly ABOVE the meter/MCB bay under the awning (zero subtitle collision!)
  const bCanvas = document.createElement('canvas');
  bCanvas.width = 920;
  bCanvas.height = 160;
  const bctx = bCanvas.getContext('2d');
  const bTex = new THREE.CanvasTexture(bCanvas);
  bTex.colorSpace = THREE.SRGBColorSpace;
  const bannerFrame = new THREE.Mesh(new RoundedBoxGeometry(1.52, 0.28, 0.04, 3, 0.01), mats.castIron);
  bannerFrame.position.set(0.08, 2.42, -0.34);
  const bannerMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 0.24), new THREE.MeshBasicMaterial({ map: bTex }));
  bannerMesh.position.set(0.08, 2.42, -0.318);
  group.add(bannerFrame, bannerMesh);

  let lastMeterTick = -1;
  let lastBannerTick = -1;

  function drawMeter(p) {
    const tick = Math.round(p * 18);
    if (tick === lastMeterTick) return;
    lastMeterTick = tick;

    mctx.fillStyle = '#0f172a';
    mctx.fillRect(0, 0, 420, 540);
    mctx.fillStyle = '#1e293b';
    mctx.fillRect(26, 28, 368, 56);
    mctx.fillStyle = '#D6B779';
    mctx.font = 'bold 22px Arial, sans-serif';
    mctx.textAlign = 'center';
    mctx.fillText('SMART kWh ENERGY METER', 210, 64);

    // Backlit LCD reading
    mctx.fillStyle = '#a7f3d0';
    mctx.fillRect(36, 114, 348, 165);
    mctx.fillStyle = '#064e3b';
    mctx.font = 'bold 62px monospace';
    mctx.fillText((482.1 + p * 0.7).toFixed(1), 210, 198);
    mctx.font = 'bold 24px Arial, sans-serif';
    mctx.fillText('kWh  ·  230V  ·  50 Hz', 210, 248);

    // Active Pulse LED
    const pulseOn = tick % 2 === 0;
    mctx.fillStyle = pulseOn ? '#22C55E' : '#14532d';
    mctx.beginPath();
    mctx.arc(130, 355, 18, 0, Math.PI * 2);
    mctx.fill();
    mctx.fillStyle = '#F5F3EE';
    mctx.font = 'bold 20px Arial, sans-serif';
    mctx.textAlign = 'left';
    mctx.fillText('PULSE', 164, 362);

    mctx.fillStyle = '#38BDF8';
    mctx.fillRect(36, 412, 348, 54);
    mctx.fillStyle = '#0f172a';
    mctx.textAlign = 'center';
    mctx.font = 'bold 22px Arial, sans-serif';
    mctx.fillText(p > 0.25 ? 'LOAD CONNECTED · OK' : 'INCOMING LINE ACTIVE', 210, 447);

    mTex.needsUpdate = true;
  }

  function drawBanner(p) {
    const tk = Math.round(p * 24);
    if (tk === lastBannerTick) return;
    lastBannerTick = tk;

    bctx.fillStyle = '#0d1524';
    bctx.fillRect(0, 0, 920, 160);
    bctx.strokeStyle = '#D6B779';
    bctx.lineWidth = 4;
    bctx.strokeRect(4, 4, 912, 152);

    const pills = [
      { label: '1. SERVICE LINE', x: 155, on: p >= 0.0 },
      { label: '2. kWh METER', x: 460, on: p >= 0.22 },
      { label: '3. HOME WIRING', x: 765, on: p >= 0.48 },
    ];
    pills.forEach((pl, idx) => {
      bctx.fillStyle = pl.on ? '#172844' : '#111827';
      bctx.strokeStyle = pl.on ? '#22C55E' : '#334155';
      bctx.lineWidth = pl.on ? 4 : 2;
      bctx.beginPath();
      bctx.roundRect(pl.x - 120, 28, 240, 102, 14);
      bctx.fill();
      bctx.stroke();

      bctx.fillStyle = pl.on ? '#F5F3EE' : '#64748B';
      bctx.font = 'bold 24px Arial, sans-serif';
      bctx.textAlign = 'center';
      bctx.fillText(pl.label, pl.x, 88);

      if (idx < 2) {
        bctx.fillStyle = '#D6B779';
        bctx.font = 'bold 34px Arial, sans-serif';
        bctx.fillText('→', pl.x + 152, 90);
      }
    });
    bTex.needsUpdate = true;
  }

  drawMeter(0);
  drawBanner(0);

  function animate(p) {
    drawMeter(p);
    drawBanner(p);
    breakerToggles.forEach((bt) => {
      const onP = smoothstep(bt.delay, bt.delay + 0.08, p);
      bt.pivot.rotation.x = lerp(-0.55, 0.55, onP);
      bt.led.material.color.setHex(onP > 0.5 ? 0x22c55e : 0x475569);
    });
    pulses.forEach(({ mesh, curve, offset, speed, minP }) => {
      mesh.visible = p >= minP;
      if (mesh.visible) {
        mesh.position.copy(curve.getPoint((p * speed + offset) % 1));
      }
    });
  }

  return { group, animate };
}

/**
 * Scene 13: Engine 3.0 High-Voltage Electrical Safety Perimeter, Live Overhead Lines & Lineman PPE Stand
 * Beat 13_a: Live overhead HV lines + fenced transformer bay with DANGER sign & pulsing warning beacon ("never touch")
 * Beat 13_b: Insulated lineman PPE gear + lockout padlock & 3-point safety advisory ("leave work to experts")
 */
export function createElectricalSafetyV3(mats) {
  const group = new THREE.Group();

  // Concrete substation safety apron & gravel perimeter
  const gravel = new THREE.Mesh(
    new THREE.PlaneGeometry(42, 42),
    new THREE.MeshStandardMaterial({ color: 0x575650, roughness: 0.96 })
  );
  gravel.rotation.x = -Math.PI / 2;
  gravel.receiveShadow = true;
  group.add(gravel);

  const concretePad = new THREE.Mesh(new RoundedBoxGeometry(6.5, 0.14, 5.2, 2, 0.02), mats.wornConcrete);
  concretePad.position.set(0, 0.07, -1.3);
  concretePad.receiveShadow = true;
  group.add(concretePad);

  // Yellow hazard perimeter line painted on concrete front apron
  const hazardMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.55 });
  const darkHazardMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.7 });
  for (let hx = -2.2; hx <= 2.2; hx += 0.55) {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.16), Math.round(hx * 2) % 2 === 0 ? hazardMat : darkHazardMat);
    seg.position.set(hx, 0.145, 0.35);
    group.add(seg);
  }

  // Rear High-Voltage Transformer (machined tank + cooling fins + conservator + porcelain bushings + overhead live HV lines)
  const txGroup = new THREE.Group();
  txGroup.position.set(-0.2, 0.14, -2.05);
  group.add(txGroup);

  const tankMat = new THREE.MeshStandardMaterial({ color: 0x5f7185, roughness: 0.42, metalness: 0.5, envMapIntensity: 0.95 });
  const backTank = new THREE.Mesh(new RoundedBoxGeometry(1.72, 1.48, 1.05, 3, 0.03), tankMat);
  backTank.position.set(0, 0.76, 0);
  backTank.castShadow = true;
  txGroup.add(backTank);

  const txLid = new THREE.Mesh(new RoundedBoxGeometry(1.80, 0.08, 1.12, 2, 0.015), mats.castIron);
  txLid.position.set(0, 1.52, 0);
  txGroup.add(txLid);

  for (const side of [-1, 1]) {
    for (let f = -2; f <= 2; f++) {
      const fin = new THREE.Mesh(new RoundedBoxGeometry(0.28, 1.12, 0.032, 2, 0.005), mats.transformerGrey);
      fin.position.set(side * 1.02, 0.76, f * 0.16);
      txGroup.add(fin);
    }
  }
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.15, 20), mats.galvanizedSteel);
  drum.rotation.z = Math.PI / 2;
  drum.position.set(-0.18, 1.92, -0.35);
  txGroup.add(drum);

  const bushGeo = createPorcelainBushingGeo(0.62, 0.052, 8);
  const livePulses = [];
  const gantryStruts = createStrutBatcher(group, mats.galvanizedSteel, 320);

  // Rear HV takeoff portal & live 33kV overhead lines with danger voltage pulses
  for (const gx of [-1.8, 1.4]) {
    gantryStruts.addStrut(new THREE.Vector3(gx, 0.14, -3.4), new THREE.Vector3(gx, 3.85, -3.4), 0.09);
  }
  gantryStruts.addStrut(new THREE.Vector3(-2.0, 3.78, -3.4), new THREE.Vector3(1.6, 3.78, -3.4), 0.09);

  for (const [idx, bx] of [-0.48, 0, 0.48].entries()) {
    const bush = new THREE.Mesh(bushGeo, mats.porcelainBushing);
    bush.position.set(bx, 1.56, 0.06);
    txGroup.add(bush);

    const bTip = new THREE.Vector3(-0.2 + bx, 2.34, -1.99);
    const gPt = new THREE.Vector3(-0.2 + bx * 1.4, 3.76, -3.4);
    const farPt = new THREE.Vector3(-0.2 + bx * 1.4, 3.95, -9.0);
    const c1 = addTubeCurve(group, [bTip, new THREE.Vector3(-0.2 + bx * 1.2, 2.95, -2.7), gPt], 0.018, mats.copperWire);
    const c2 = addTubeCurve(group, [gPt, new THREE.Vector3(-0.2 + bx * 1.4, 3.62, -6.2), farPt], 0.020, mats.galvanizedSteel);

    for (const crv of [c1, c2]) {
      const pkt = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 10), mats.electricPulse);
      group.add(pkt);
      livePulses.push({ mesh: pkt, curve: crv, offset: idx * 0.28 });
    }
  }

  // Yellow-and-Black Safety Barricade Fence in front (z = -0.35) + Pulsing Amber Warning Beacon
  for (const fx of [-1.35, 1.15]) {
    const post = new THREE.Mesh(new RoundedBoxGeometry(0.10, 1.38, 0.10, 2, 0.012), hazardMat);
    post.position.set(fx, 0.83, -0.35);
    post.castShadow = true;
    group.add(post);
  }
  for (const ry of [0.58, 1.24]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.075, 0.075), hazardMat);
    rail.position.set(-0.10, ry, -0.35);
    group.add(rail);
  }
  // Vertical fence mesh pickets between posts
  for (let px = -1.15; px <= 0.95; px += 0.30) {
    gantryStruts.addStrut(new THREE.Vector3(px, 0.58, -0.35), new THREE.Vector3(px, 1.24, -0.35), 0.016);
  }

  // Pulsing Amber/Red Hazard Beacon on Left Fence Post
  const beaconBase = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.08, 14), mats.castIron);
  beaconBase.position.set(-1.35, 1.56, -0.35);
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff9500, toneMapped: false });
  const beaconDome = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 16), beaconMat);
  beaconDome.position.set(-1.35, 1.64, -0.35);
  group.add(beaconBase, beaconDome);

  // High-Contrast Aluminum DANGER HIGH VOLTAGE Plate mounted on safety barricade
  const sCanvas = document.createElement('canvas');
  sCanvas.width = 680;
  sCanvas.height = 440;
  const sctx = sCanvas.getContext('2d');
  sctx.fillStyle = '#FACC15';
  sctx.fillRect(0, 0, 680, 440);
  sctx.fillStyle = '#101216';
  sctx.fillRect(16, 16, 648, 92);
  sctx.fillStyle = '#FACC15';
  sctx.font = 'bold 46px Arial, sans-serif';
  sctx.textAlign = 'center';
  sctx.fillText('DANGER · DO NOT TOUCH', 340, 78);

  sctx.strokeStyle = '#101216';
  sctx.lineWidth = 10;
  sctx.beginPath();
  sctx.moveTo(340, 142);
  sctx.lineTo(270, 260);
  sctx.lineTo(410, 260);
  sctx.closePath();
  sctx.stroke();
  sctx.fillStyle = '#101216';
  sctx.beginPath();
  sctx.moveTo(344, 174);
  sctx.lineTo(324, 214);
  sctx.lineTo(342, 214);
  sctx.lineTo(332, 248);
  sctx.lineTo(360, 206);
  sctx.lineTo(342, 206);
  sctx.closePath();
  sctx.fill();

  sctx.fillStyle = '#101216';
  sctx.font = 'bold 42px Arial, sans-serif';
  sctx.fillText('HIGH VOLTAGE LIVE LINES', 340, 328);
  sctx.font = 'bold 25px Arial, sans-serif';
  sctx.fillText('KEEP SAFE CLEARANCE · EXPERTS ONLY', 340, 382);

  const sTex = new THREE.CanvasTexture(sCanvas);
  sTex.colorSpace = THREE.SRGBColorSpace;
  const plate = new THREE.Mesh(new RoundedBoxGeometry(0.98, 0.64, 0.045, 3, 0.012), mats.castIron);
  plate.position.set(-0.22, 0.94, -0.29);
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.58), new THREE.MeshBasicMaterial({ map: sTex }));
  signFace.position.set(-0.22, 0.94, -0.265);
  group.add(plate, signFace);

  // Lineman Certified PPE & Safety Advisory Stand on Right Foreground (elevated for clean Beat 13_b framing above subtitles)
  const ppeStand = new THREE.Group();
  ppeStand.position.set(1.32, 0.34, 0.35);
  group.add(ppeStand);

  const standPed = new THREE.Mesh(new RoundedBoxGeometry(0.86, 1.04, 0.44, 2, 0.02), mats.navySteel);
  standPed.position.set(0, 0.42, 0);
  standPed.castShadow = true;
  ppeStand.add(standPed);

  // Yellow Certified Safety Hard Hat on stand top left
  const helmetDome = new THREE.Mesh(new THREE.SphereGeometry(0.155, 20, 14, 0, TAU, 0, Math.PI * 0.54), hazardMat);
  helmetDome.position.set(-0.20, 0.96, 0.02);
  const helmetBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.018, 20), hazardMat);
  helmetBrim.position.set(-0.20, 0.96, 0.02);
  ppeStand.add(helmetDome, helmetBrim);

  // Insulated Orange-Rubber Lineman Gloves on stand top right
  const gloveMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.48 });
  for (const gx of [0.10, 0.24]) {
    const glove = new THREE.Mesh(new RoundedBoxGeometry(0.10, 0.045, 0.26, 2, 0.015), gloveMat);
    glove.position.set(gx, 0.97, 0.02);
    glove.rotation.y = gx > 0.15 ? -0.14 : 0.12;
    ppeStand.add(glove);
  }

  // Readable Safety Rules Panel mounted on front of PPE Stand
  const pCanvas = document.createElement('canvas');
  pCanvas.width = 560;
  pCanvas.height = 560;
  const pctx = pCanvas.getContext('2d');
  pctx.fillStyle = '#0d1524';
  pctx.fillRect(0, 0, 560, 560);
  pctx.strokeStyle = '#22C55E';
  pctx.lineWidth = 6;
  pctx.strokeRect(6, 6, 548, 548);
  pctx.fillStyle = '#22C55E';
  pctx.font = 'bold 30px Arial, sans-serif';
  pctx.textAlign = 'center';
  pctx.fillText('AUTHORIZED EXPERTS ONLY', 280, 62);
  pctx.fillStyle = '#F5F3EE';
  pctx.font = 'bold 28px Arial, sans-serif';
  pctx.fillText('1. NEVER TOUCH LINES', 280, 175);
  pctx.fillText('2. STAY BEHIND BARRIER', 280, 290);
  pctx.fillText('3. INSULATED PPE & LOCKOUT', 280, 405);
  pctx.fillStyle = '#D6B779';
  pctx.font = 'bold 24px Arial, sans-serif';
  pctx.fillText('SAFETY FIRST · 11 kV – 400 kV', 280, 500);
  const pTex = new THREE.CanvasTexture(pCanvas);
  pTex.colorSpace = THREE.SRGBColorSpace;
  const pFace = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.76), new THREE.MeshBasicMaterial({ map: pTex }));
  pFace.position.set(0, 0.46, 0.224);
  ppeStand.add(pFace);

  gantryStruts.finalize();

  function animate(p) {
    livePulses.forEach(({ mesh, curve, offset }) => {
      mesh.position.copy(curve.getPoint((p * 2.6 + offset) % 1));
    });
    const strobe = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(p * Math.PI * 12), 2);
    beaconMat.color.setRGB(1.1 * strobe, 0.42 * strobe, 0.05);
  }

  return { group, animate };
}
