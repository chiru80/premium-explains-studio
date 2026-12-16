/**
 * Continuous Single-World 3D Scene for Engine 2.5 Prototype:
 * Home Living-Room Switch Cutaway -> Village Street Pole -> River Crossing Pylons ->
 * Massive Power Station Campus with 1.8m Engineers -> Live Turbine Hall Cutaway.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  applyBuildingCutaway,
  createContinuousLandscape,
  createScaleWorkerGroup,
} from './assets/pe/ENGINE/environments/coastal-terrain-builder.js';
import { createWorldSpaceArrows } from './assets/pe/ENGINE/typography/spatial-callouts.js';
import { clamp, easeOutCubic, lerp, subRange } from './assets/pe/ENGINE/animation/easing-core.js';

function createHyperbolicTowerGeo(rBase = 2.6, rWaist = 1.5, rTop = 1.85, height = 16.5) {
  const pts = [];
  const steps = 22;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = t * height;
    const u = (t - 0.68) / 0.68;
    const r = rWaist + (t < 0.68 ? (rBase - rWaist) * (u * u) : (rTop - rWaist) * ((t - 0.68) / 0.32) ** 1.45);
    pts.push(new THREE.Vector2(r, y));
  }
  return new THREE.LatheGeometry(pts, 28);
}

export function createContinuousPowerWorld(mats, indMats) {
  const root = new THREE.Group();

  // 1. Continuous Open-World Landscape (river valley z=16, flat plant pad -22..22 / -28..-2, home pad -6..6 / 34..44)
  const terrain = createContinuousLandscape(THREE, {
    width: 170,
    depth: 170,
    segments: 100,
    riverZ: 16,
    riverWidth: 13,
    flatZone: { minX: -20, maxX: 20, minZ: -28, maxZ: -2 },
    seed: 912,
  });
  root.add(terrain.group);

  // Flattened concrete town pad around the village house (x:-6..7, z:31..43)
  const villageApron = new THREE.Mesh(new THREE.BoxGeometry(13, 0.14, 12.5), mats.wornConcrete);
  villageApron.position.set(0.5, 0.02, 37.0);
  villageApron.receiveShadow = true;
  root.add(villageApron);

  // Subtle asphalt rural road passing in front of the house (z = 32)
  const road = new THREE.Mesh(new THREE.BoxGeometry(64, 0.06, 4.2), indMats.asphaltRoad);
  road.position.set(0, 0.05, 31.8);
  road.receiveShadow = true;
  root.add(road);

  // =========================================================================
  // 2. ZONE A: REALISTIC INDIAN HOME CUTAWAY (x = 0, z = 37.8)
  // =========================================================================
  const homeGroup = new THREE.Group();
  homeGroup.position.set(0, 0.09, 37.8);
  root.add(homeGroup);

  const floor = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.12, 3.8), mats.shopTile);
  floor.position.y = 0.06;
  floor.receiveShadow = true;
  homeGroup.add(floor);

  const exteriorPlaster = mats.shopPlaster.clone();
  exteriorPlaster.color.setHex(0xe8dfd1);

  // North wall (z = -1.75 in home local -> world z = 36.05) with window cutout & right switch wall
  const northLeft = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.95, 0.22), mats.shopPlaster);
  northLeft.position.set(-1.72, 1.54, -1.75);
  const northBottom = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.05, 0.22), mats.shopPlaster);
  northBottom.position.set(-0.27, 0.58, -1.75);
  const northTop = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.62, 0.22), mats.shopPlaster);
  northTop.position.set(-0.27, 2.71, -1.75);
  const northRight = new THREE.Mesh(new THREE.BoxGeometry(1.70, 2.95, 0.22), mats.shopPlaster);
  northRight.position.set(1.45, 1.54, -1.75);
  [northLeft, northBottom, northTop, northRight].forEach((m) => {
    m.castShadow = true;
    m.receiveShadow = true;
    homeGroup.add(m);
  });

  // Teakwood window frame + vertical grill bars looking north toward the river & power plant!
  const winFrameTop = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.08, 0.26), mats.walnutWood);
  winFrameTop.position.set(-0.27, 2.38, -1.75);
  const winFrameBot = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.09, 0.28), mats.walnutWood);
  winFrameBot.position.set(-0.27, 1.12, -1.75);
  homeGroup.add(winFrameTop, winFrameBot);
  [-1.14, -0.27, 0.60].forEach((wx) => {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.28, 0.26), mats.walnutWood);
    mullion.position.set(wx, 1.75, -1.75);
    homeGroup.add(mullion);
  });

  // West cutaway side wall + partial East wall (open South face so camera dolly-out exits smoothly!)
  const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.95, 3.8), mats.shopPlaster);
  westWall.position.set(-2.19, 1.54, 0);
  westWall.castShadow = true;
  westWall.receiveShadow = true;
  const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.95, 2.6), mats.shopPlaster);
  eastWall.position.set(2.19, 1.54, -0.58);
  eastWall.castShadow = true;
  eastWall.receiveShadow = true;
  homeGroup.add(westWall, eastWall);

  // Pitched terracotta-tiled porch roof over North section (open rear so camera cranes cleanly!)
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x8f432c, roughness: 0.78, metalness: 0.08 });
  const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.16, 2.8), roofMat);
  roofSlab.position.set(0, 3.22, -0.8);
  roofSlab.rotation.x = 0.18;
  roofSlab.castShadow = true;
  homeGroup.add(roofSlab);

  // Modular Wall Switch Plate on inner face of northRight
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xd9d5cc, roughness: 0.42, metalness: 0.06 });
  const rockerMat = new THREE.MeshStandardMaterial({ color: 0x1e242e, roughness: 0.28, metalness: 0.35 });
  const switchPlate = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.32, 0.032, 4, 0.012), plateMat);
  switchPlate.position.set(0.75, 1.38, -1.62);
  switchPlate.castShadow = true;
  const rockerPivot = new THREE.Group();
  rockerPivot.position.set(0.75, 1.38, -1.595);
  const rocker = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.15, 0.028, 3, 0.008), rockerMat);
  rockerPivot.add(rocker);
  const switchLedMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, toneMapped: false });
  const switchLed = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.012, 0.006), switchLedMat);
  switchLed.position.set(0, 0.045, 0.015);
  rockerPivot.add(switchLed);
  homeGroup.add(switchPlate, rockerPivot);

  // Warm Pendant Ceiling Bulb inside the room
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.72, 8), indMats.darkRubber);
  cord.position.set(0.0, 2.75, -0.5);
  const bulbGlassMat = new THREE.MeshStandardMaterial({
    color: 0xfff8eb,
    emissive: 0xffd27a,
    emissiveIntensity: 0.05,
    roughness: 0.22,
  });
  const bulbMesh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 16), bulbGlassMat);
  bulbMesh.position.set(0.0, 2.32, -0.5);
  const bulbLight = new THREE.PointLight(0xffd796, 0.0, 9.5, 1.6);
  bulbLight.position.set(0.0, 2.25, -0.45);
  homeGroup.add(cord, bulbMesh, bulbLight);

  // House meter box outside right side & street concrete distribution pole
  const poleMat = indMats.rawConcrete;
  const streetPole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 7.6, 12), poleMat);
  streetPole.position.set(3.2, 3.8, 32.8);
  streetPole.castShadow = true;
  const crossArm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.12), indMats.galvanizedSteel);
  crossArm.position.set(3.2, 7.1, 32.8);
  root.add(streetPole, crossArm);

  // =========================================================================
  // 3. ZONE B: RIVER CROSSING TOWERS & CATENARY CONDUCTORS (z = 24.5 & 7.0)
  // =========================================================================
  function buildPylon(px, pz) {
    const p = new THREE.Group();
    p.position.set(px, 0, pz);
    const towerH = 12.2;
    const baseSpread = 1.45;
    const topSpread = 0.42;
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    corners.forEach(([sx, sz]) => {
      const p0 = new THREE.Vector3(sx * baseSpread, 0, sz * baseSpread);
      const p1 = new THREE.Vector3(sx * topSpread, towerH, sz * topSpread);
      const len = p0.distanceTo(p1);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, len, 8), indMats.galvanizedSteel);
      leg.position.addVectors(p0, p1).multiplyScalar(0.5);
      leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3().subVectors(p1, p0).normalize());
      leg.castShadow = true;
      p.add(leg);
    });
    // Two cross-arms
    [8.6, 11.1].forEach((cy, idx) => {
      const span = idx === 0 ? 3.8 : 2.9;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(span, 0.18, 0.22), indMats.galvanizedSteel);
      arm.position.y = cy;
      arm.castShadow = true;
      p.add(arm);
    });
    root.add(p);
  }
  buildPylon(-1.8, 24.2);
  buildPylon(-2.2, 7.2);

  // Conductors spanning Power Plant Switchyard (z=-3.0) -> North Pylon -> South Pylon -> Street Pole (32.8) -> House Gable (36.1)
  const wireMat = new THREE.MeshStandardMaterial({ color: 0x1e252e, roughness: 0.4, metalness: 0.75 });
  const wirePaths = [];
  [-1.1, 0, 1.1].forEach((xOff, idx) => {
    const waypoints = [
      new THREE.Vector3(-0.5 + xOff * 0.9, 6.2, -3.0),
      new THREE.Vector3(-2.2 + xOff * 1.1, 11.1, 7.2),
      new THREE.Vector3(-1.8 + xOff * 1.1, 11.1, 24.2),
      new THREE.Vector3(3.2 + xOff * 0.4, 7.1, 32.8),
      new THREE.Vector3(1.8, 3.05, 36.1),
    ];
    for (let s = 0; s < waypoints.length - 1; s++) {
      const a = waypoints[s];
      const b = waypoints[s + 1];
      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
      mid.y -= s === 1 ? 1.45 : 0.75; // realistic catenary sag!
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.024, 5, false), wireMat);
      root.add(wire);
      if (idx === 1) wirePaths.push(curve);
    }
  });

  // Subtle flowing energy packets along central feeder conductor during beat 2 (3.5s -> 7.2s)
  const linePulseMat = new THREE.MeshBasicMaterial({ color: 0xfde047, toneMapped: false });
  const linePulses = [];
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), linePulseMat);
    root.add(m);
    linePulses.push(m);
  }

  // =========================================================================
  // 4. ZONE C: MASSIVE POWER GENERATION CAMPUS (x = -14..+14, z = -26..-3)
  // =========================================================================
  const plantGroup = new THREE.Group();
  root.add(plantGroup);

  const plantApron = new THREE.Mesh(new THREE.BoxGeometry(38, 0.16, 25), mats.wornConcrete);
  plantApron.position.set(-1, 0.02, -14.5);
  plantApron.receiveShadow = true;
  plantGroup.add(plantApron);

  // Twin 16.5m Hyperbolic Cooling Towers with concrete ring apron + rising misty steam plumes
  const towerGeo = createHyperbolicTowerGeo(2.8, 1.55, 1.95, 16.5);
  const concreteTowerMat = new THREE.MeshStandardMaterial({ color: 0x9fa6af, roughness: 0.88, metalness: 0.04, envMapIntensity: 0.45 });
  const steamMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    transparent: true,
    opacity: 0.38,
    roughness: 1.0,
    depthWrite: false,
  });
  const steamPuffs = [];
  [[-9.5, -18.5], [-16.0, -21.5]].forEach(([tx, tz], ti) => {
    const curb = new THREE.Mesh(new THREE.CylinderGeometry(3.05, 3.2, 0.36, 24), concreteTowerMat);
    curb.position.set(tx, 0.18, tz);
    curb.receiveShadow = true;
    const tower = new THREE.Mesh(towerGeo, concreteTowerMat);
    tower.position.set(tx, 0.9, tz);
    tower.castShadow = true;
    tower.receiveShadow = true;
    plantGroup.add(curb, tower);

    // Structural V-struts around tower base
    for (let s = 0; s < 10; s++) {
      const ang = (s / 10) * Math.PI * 2;
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 1.2, 6), indMats.rawConcrete);
      strut.position.set(tx + Math.cos(ang) * 2.55, 0.55, tz + Math.sin(ang) * 2.55);
      strut.rotation.z = Math.sin(ang) * 0.25;
      plantGroup.add(strut);
    }

    for (let p = 0; p < 5; p++) {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35 + p * 0.25, 1), steamMat);
      plantGroup.add(puff);
      steamPuffs.push({ mesh: puff, tx, tz, phase: p * 0.2 + ti * 0.11 });
    }
  });

  // 26m Flue Stack with red/white warning bands
  const stackMat = indMats.rawConcrete;
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.15, 25.0, 20), stackMat);
  stack.position.set(-1.5, 12.5, -21.5);
  stack.castShadow = true;
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 2.2, 20), indMats.aviationOrange);
  stripe.position.set(-1.5, 22.0, -21.5);
  plantGroup.add(stack, stripe);

  // Switchyard Portal Gantry in front of Turbine Hall (z = -3.0) feeding overhead lines
  const gantry = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 0.30), indMats.galvanizedSteel);
  gantry.position.set(-0.5, 6.2, -3.0);
  [-3.2, 2.2].forEach((gx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 6.3, 10), indMats.galvanizedSteel);
    leg.position.set(gx, 3.15, -3.0);
    leg.castShadow = true;
    plantGroup.add(leg);
  });
  plantGroup.add(gantry);

  // =========================================================================
  // 5. ZONE D: TURBINE HALL + IN-WORLD DISSOLVING WALL CUTAWAY (x=6.0, z=-13.0)
  // =========================================================================
  const hallGroup = new THREE.Group();
  hallGroup.position.set(6.0, 0.10, -13.0);
  plantGroup.add(hallGroup);

  // Rear, Left, Right structural walls (sunlit industrial slate blue exterior + crisp light grey interior bay)
  const exteriorWallMat = new THREE.MeshStandardMaterial({ color: 0x3b6496, roughness: 0.45, metalness: 0.45, envMapIntensity: 0.85 });
  const interiorLinerMat = new THREE.MeshStandardMaterial({ color: 0x627386, roughness: 0.58, metalness: 0.25, envMapIntensity: 0.75 });
  const roofPanelMat = new THREE.MeshStandardMaterial({ color: 0xd0d6de, roughness: 0.42, metalness: 0.45, envMapIntensity: 0.9 });

  const hallBack = new THREE.Mesh(new THREE.BoxGeometry(10.8, 5.8, 0.35), exteriorWallMat);
  hallBack.position.set(0, 2.9, -4.6);
  hallBack.castShadow = true;
  hallBack.receiveShadow = true;
  const interiorLiner = new THREE.Mesh(new THREE.BoxGeometry(10.3, 5.4, 0.12), interiorLinerMat);
  interiorLiner.position.set(0, 2.8, -4.35);
  interiorLiner.receiveShadow = true;
  const hallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.8, 9.2), exteriorWallMat);
  hallLeft.position.set(-5.25, 2.9, 0);
  hallLeft.castShadow = true;
  hallLeft.receiveShadow = true;
  const hallRight = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.8, 9.2), exteriorWallMat);
  hallRight.position.set(5.25, 2.9, 0);
  hallRight.castShadow = true;
  hallRight.receiveShadow = true;
  hallGroup.add(hallBack, interiorLiner, hallLeft, hallRight);

  // Removable / Sliding Cutaway Front Wall + Front Roof Bays
  const cutawayWallMat = exteriorWallMat.clone();
  const cutawayRoofMat = roofPanelMat.clone();
  const cutawayPanels = [];

  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(10.8, 5.8, 0.35), cutawayWallMat);
  frontWall.position.set(0, 2.9, 4.6);
  frontWall.castShadow = true;
  const dadoStripe = new THREE.Mesh(new THREE.BoxGeometry(10.9, 1.4, 0.40), concreteTowerMat.clone());
  dadoStripe.position.set(0, 0.7, 4.6);
  const frontRoof = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.35, 5.2), cutawayRoofMat);
  frontRoof.position.set(0, 5.95, 2.1);
  frontRoof.castShadow = true;
  const rearRoof = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.35, 4.6), roofPanelMat);
  rearRoof.position.set(0, 5.95, -2.5);
  rearRoof.castShadow = true;
  hallGroup.add(frontWall, dadoStripe, frontRoof, rearRoof);
  cutawayPanels.push(frontWall, dadoStripe, frontRoof);

  // Balanced warm industrial ceiling bay lights (no concrete blowout!)
  const bayLight = new THREE.PointLight(0xfff0d6, 7.5, 22.0, 1.4);
  bayLight.position.set(-1.5, 4.8, 1.0);
  const bayLightRight = new THREE.PointLight(0xfff0d6, 7.0, 22.0, 1.4);
  bayLightRight.position.set(2.8, 4.8, 1.0);
  hallGroup.add(bayLight, bayLightRight);

  // Dark slate-concrete Turbine Pedestal & Live Rotating Multi-Stage Turbine + Exposed Copper Generator!
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x3b424d, roughness: 0.85, metalness: 0.08, envMapIntensity: 0.45 });
  const deck = new THREE.Mesh(new RoundedBoxGeometry(7.8, 1.25, 3.2, 3, 0.06), deckMat);
  deck.position.set(0, 0.625, 0);
  deck.receiveShadow = true;
  hallGroup.add(deck);

  const turbineRotorGroup = new THREE.Group();
  turbineRotorGroup.position.set(-1.35, 2.25, 0);
  hallGroup.add(turbineRotorGroup);

  const mainShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 6.2, 20), indMats.machinedShaft);
  mainShaft.rotation.z = Math.PI / 2;
  mainShaft.position.x = 1.35;
  mainShaft.castShadow = true;
  turbineRotorGroup.add(mainShaft);

  // 4 Tapered Multi-Blade Impulse Turbine Discs
  [-1.35, -0.55, 0.25, 1.05].forEach((rx, stage) => {
    const r = 0.62 + stage * 0.15;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.62, r * 0.62, 0.24, 24), indMats.champagneBrass);
    hub.rotation.z = Math.PI / 2;
    hub.position.x = rx;
    turbineRotorGroup.add(hub);
    const bladeCount = 18;
    for (let b = 0; b < bladeCount; b++) {
      const ang = (b / bladeCount) * Math.PI * 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, r * 0.42, 0.038), indMats.machinedShaft);
      blade.position.set(rx, Math.cos(ang) * r * 0.80, Math.sin(ang) * r * 0.80);
      blade.rotation.x = ang;
      blade.rotation.y = 0.38;
      turbineRotorGroup.add(blade);
    }
  });

  // Coupled Copper-Wound Synchronous Generator Frame (cutaway facing +Z camera so copper windings gleam!)
  const genYoke = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.18, 2.35, 28, 1, true, Math.PI * 0.65, Math.PI * 1.15),
    indMats.cutawayHousing
  );
  genYoke.rotation.z = Math.PI / 2;
  genYoke.position.set(2.35, 2.25, 0);
  hallGroup.add(genYoke);

  for (let c = 0; c < 14; c++) {
    const ang = (c / 14) * Math.PI * 2;
    const coil = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.16, 0.22), indMats.copperWire);
    coil.position.set(2.35, 2.25 + Math.cos(ang) * 0.86, Math.sin(ang) * 0.86);
    coil.rotation.x = ang;
    hallGroup.add(coil);
  }

  // World-Space 3D Telemetry Arrows (Torque ring around turbine + intake flow into blades!)
  const worldArrows = createWorldSpaceArrows(THREE, [
    { type: 'torque', pos: [5.45, 2.35, -11.3], rotY: -0.22, scale: 0.92, color: 0x60a5fa, start: 10.9, end: 14.95, spinSpeed: 2.8 },
    { type: 'forward', pos: [4.35, 2.35, -11.9], rotY: Math.PI * 0.5, scale: 0.85, color: 0xfde047, start: 10.7, end: 14.4, amp: 0.16 },
  ]);
  root.add(worldArrows.group);

  // =========================================================================
  // 6. HUMAN-SCALE ENGINEERS (1.8m) FOR SCALE CONTRAST ON CONCRETE APRON
  // =========================================================================
  const w1 = createScaleWorkerGroup(THREE, { vestColor: 0xf59e0b, suitColor: 0x1d4ed8, waveRightArm: true });
  w1.group.position.set(3.2, 0.10, -6.5);
  w1.group.rotation.y = 0.25;
  const w2 = createScaleWorkerGroup(THREE, { vestColor: 0x22c55e, suitColor: 0x1e3a8a });
  w2.group.position.set(4.5, 0.10, -7.1);
  w2.group.rotation.y = -0.35;
  const w3 = createScaleWorkerGroup(THREE, { vestColor: 0xf59e0b, suitColor: 0x334155 });
  w3.group.position.set(9.2, 0.10, -7.4);
  w3.group.rotation.y = -0.2;
  plantGroup.add(w1.group, w2.group, w3.group);

  function animate(t) {
    terrain.updateWater(t);

    // Beat 1 Switch toggle (1.05 -> 1.32s)
    const swP = clamp(subRange(t, 1.05, 1.32));
    const swEase = easeOutCubic(swP);
    rockerPivot.rotation.x = lerp(-0.22, 0.22, swEase);
    bulbLight.intensity = lerp(0.0, 7.2, swEase);
    bulbGlassMat.emissiveIntensity = lerp(0.04, 1.85, swEase);
    switchLedMat.color.setHex(swEase > 0.5 ? 0x22c55e : 0xf59e0b);

    // Beat 2 Flowing energy beacons back along power line conductors toward plant
    linePulses.forEach((m, idx) => {
      if (t < 1.3) { m.visible = false; return; }
      m.visible = true;
      // travel across the 4 line segments toward home
      const prog = ((t * 0.55 + idx * 0.16) % 1) * wirePaths.length;
      const segIdx = Math.min(wirePaths.length - 1, Math.floor(prog));
      const localU = prog - segIdx;
      m.position.copy(wirePaths[segIdx].getPointAt(localU));
    });

    // Cooling tower rising steam puffs
    steamPuffs.forEach(({ mesh, tx, tz, phase }) => {
      const cycle = (t * 0.22 + phase) % 1;
      mesh.position.set(tx + Math.sin(cycle * 4 + phase) * 0.5, 17.2 + cycle * 6.5, tz - cycle * 1.2);
      const s = 0.65 + cycle * 1.45;
      mesh.scale.setScalar(s);
    });

    // Subtle human waving arm for scale anchor life
    w1.rightArm.rotation.z = -2.35 + Math.sin(t * 5.2) * 0.22;

    // Beat 4 Turbine Hall wall-dissolve cutaway (10.1 -> 11.25s) & continuous turbine rotation
    const cutP = clamp(subRange(t, 10.1, 11.25));
    applyBuildingCutaway(cutawayPanels, easeOutCubic(cutP), { slideY: 5.5, slideX: 0 });
    turbineRotorGroup.rotation.x = t * 6.5;

    worldArrows.update(t);
  }

  return { root, animate };
}
