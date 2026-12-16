/**
 * PREMIUM EXPLAINS — Engine 3.0 Power Grid & Industrial Cutaway Environment Library
 * Verified against 8-second prototype (PROTO_V3_8S.mp4) and ready for reuse in future episodes.
 * Exports:
 *  - createIndustrialMaterials(texLoader, baseTexPath)
 *  - createIndianPowerStationV3(mats)
 *  - createTurbineGeneratorV3(mats)
 *  - createStepUpTransformerV3(mats)
 *  - createTransmissionCorridorV3(mats)
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  addHexBolt,
  createBeveledRingGeo,
  createPorcelainBushingGeo,
  createStrutBatcher,
  getProceduralGrainTexture,
  HelicalWindingCurve,
} from '../three/machined-geometry.js';
import { createRng, fbm2D, lerp, smoothstep, TAU } from '../animation/easing-core.js';
import { createElectronStreamTube } from '../three/electron-flow.js';

export async function createIndustrialMaterials(texLoader, baseTexPath = './assets/pe/ASSETS/textures') {
  async function loadPbr(folder, repeat = [2, 2]) {
    const loadMap = async (file, isColor = false) => {
      const tex = await texLoader.loadAsync(`${baseTexPath}/${folder}/${file}`);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeat[0], repeat[1]);
      tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      return tex;
    };
    const [map, normalMap, roughnessMap] = await Promise.all([
      loadMap('diff.jpg', true),
      loadMap('nor.jpg', false),
      loadMap('rough.jpg', false),
    ]);
    return { map, normalMap, roughnessMap };
  }

  const [concreteSet, ironSet, plateSet] = await Promise.all([
    loadPbr('concrete_floor_worn_001', [4, 4]),
    loadPbr('corrugated_iron_02', [4, 2]),
    loadPbr('blue_metal_plate', [2, 2]),
  ]);

  const brushedBump = getProceduralGrainTexture('brushed', 73, [3, 3]);
  const concreteBump = getProceduralGrainTexture('concrete', 204, [6, 6]);

  return {
    wornConcrete: new THREE.MeshStandardMaterial({ ...concreteSet, color: 0xbcb8af, roughness: 0.88, metalness: 0.04, envMapIntensity: 0.65 }),
    rawConcrete: new THREE.MeshStandardMaterial({ color: 0x9e9b93, roughness: 0.86, metalness: 0.03, bumpMap: concreteBump, bumpScale: 0.018, envMapIntensity: 0.55 }),
    asphaltRoad: new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.9, metalness: 0.04, bumpMap: concreteBump, bumpScale: 0.015 }),
    corrugatedCladding: new THREE.MeshStandardMaterial({ ...ironSet, color: 0x5c6979, roughness: 0.44, metalness: 0.68, envMapIntensity: 0.95 }),
    navySteel: new THREE.MeshStandardMaterial({ ...plateSet, color: 0x22334c, roughness: 0.36, metalness: 0.72, envMapIntensity: 1.0 }),
    galvanizedSteel: new THREE.MeshStandardMaterial({ color: 0xa7b2be, roughness: 0.34, metalness: 0.82, bumpMap: brushedBump, bumpScale: 0.008, envMapIntensity: 1.05 }),
    machinedShaft: new THREE.MeshStandardMaterial({ color: 0xd9dde2, roughness: 0.16, metalness: 0.94, bumpMap: brushedBump, bumpScale: 0.004, envMapIntensity: 1.25 }),
    castIron: new THREE.MeshStandardMaterial({ color: 0x2f3742, roughness: 0.48, metalness: 0.68, bumpMap: concreteBump, bumpScale: 0.01, envMapIntensity: 0.85 }),
    cutawayHousing: new THREE.MeshStandardMaterial({ color: 0x3b4858, roughness: 0.38, metalness: 0.66, side: THREE.DoubleSide, envMapIntensity: 0.95 }),
    transformerGrey: new THREE.MeshStandardMaterial({ color: 0x4b5664, roughness: 0.42, metalness: 0.56, envMapIntensity: 0.92 }),
    laminatedIron: new THREE.MeshStandardMaterial({ color: 0x5f6873, roughness: 0.38, metalness: 0.78, bumpMap: brushedBump, bumpScale: 0.009, envMapIntensity: 0.95 }),
    copperWire: new THREE.MeshStandardMaterial({ color: 0xc87237, roughness: 0.24, metalness: 0.88, envMapIntensity: 1.15 }),
    copperDark: new THREE.MeshStandardMaterial({ color: 0x9b4f21, roughness: 0.3, metalness: 0.84, envMapIntensity: 1.0 }),
    champagneBrass: new THREE.MeshStandardMaterial({ color: 0xd6b779, roughness: 0.24, metalness: 0.88, envMapIntensity: 1.15 }),
    porcelainBushing: new THREE.MeshPhysicalMaterial({ color: 0x6d2e1c, roughness: 0.18, metalness: 0.04, clearcoat: 0.85, clearcoatRoughness: 0.12, envMapIntensity: 1.1 }),
    glassInsulator: new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, roughness: 0.1, metalness: 0.05, transmission: 0.55, transparent: true, opacity: 0.86, ior: 1.5, envMapIntensity: 1.2 }),
    aviationOrange: new THREE.MeshStandardMaterial({ color: 0xd9480f, roughness: 0.45, metalness: 0.12 }),
    aviationWhite: new THREE.MeshStandardMaterial({ color: 0xf1efe9, roughness: 0.52, metalness: 0.06 }),
    darkRubber: new THREE.MeshStandardMaterial({ color: 0x16191f, roughness: 0.62, metalness: 0.14 }),
    electricPulse: new THREE.MeshBasicMaterial({ color: 0x60a5fa, toneMapped: false }),
    goldPulse: new THREE.MeshBasicMaterial({ color: 0xf3d48c, toneMapped: false }),
    beaconRed: new THREE.MeshBasicMaterial({ color: 0xff3b30, toneMapped: false }),
  };
}

function createHyperbolicShellGeo(rBase = 1.65, rWaist = 0.92, rTop = 1.14, height = 5.2, yStart = 0.72) {
  // Open-throated double-walled hyperbolic cooling tower shell (never a flat solid cap)
  const pts = [];
  const steps = 26;
  const rAt = (t) => {
    const u = (t - 0.68) / 0.68;
    return rWaist + (t < 0.68 ? (rBase - rWaist) * (u * u) : (rTop - rWaist) * Math.pow((t - 0.68) / 0.32, 1.45));
  };
  // Outer wall bottom -> top
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push(new THREE.Vector2(rAt(t), yStart + t * (height - yStart)));
  }
  // Top cornice rim -> inner wall descending back down
  pts.push(new THREE.Vector2(rTop + 0.06, height));
  pts.push(new THREE.Vector2(rTop + 0.06, height - 0.14));
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    pts.push(new THREE.Vector2(Math.max(0.25, rAt(t) - 0.11), yStart + t * (height - yStart)));
  }
  pts.push(new THREE.Vector2(rBase, yStart));
  return new THREE.LatheGeometry(pts, 44);
}

export function createIndianPowerStationV3(mats) {
  const group = new THREE.Group();

  // Warm sunlit terrain horizon with subtle undulating hills outside plant perimeter
  const terrainGeo = new THREE.PlaneGeometry(180, 180, 56, 56);
  terrainGeo.rotateX(-Math.PI / 2);
  const tPos = terrainGeo.attributes.position;
  for (let i = 0; i < tPos.count; i++) {
    const x = tPos.getX(i);
    const z = tPos.getZ(i);
    const dist = Math.hypot(x, z);
    const flatMask = smoothstep(16, 38, dist);
    const h = (fbm2D(x * 0.03, z * 0.03, 3, 41) * 2.8 + 0.9) * flatMask;
    tPos.setY(i, h - 0.05);
  }
  terrainGeo.computeVertexNormals();
  const terrain = new THREE.Mesh(terrainGeo, new THREE.MeshStandardMaterial({ color: 0x625e4a, roughness: 0.96, metalness: 0.0 }));
  terrain.receiveShadow = true;
  group.add(terrain);

  // Concrete plant pad + paved internal roads with subtle road edge markings
  const apron = new THREE.Mesh(new RoundedBoxGeometry(28, 0.18, 26, 2, 0.03), mats.wornConcrete);
  apron.position.set(-0.5, -0.02, -2.5);
  apron.receiveShadow = true;
  group.add(apron);

  const mainRoad = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.04, 25), mats.asphaltRoad);
  mainRoad.position.set(2.3, 0.075, -1.5);
  mainRoad.receiveShadow = true;
  group.add(mainRoad);

  const crossRoad = new THREE.Mesh(new THREE.BoxGeometry(24, 0.04, 1.9), mats.asphaltRoad);
  crossRoad.position.set(-0.5, 0.076, 4.4);
  crossRoad.receiveShadow = true;
  group.add(crossRoad);

  // Bright industrial cladding & concrete tones so buildings never read as dark flat boxes
  const lightCladdingMat = new THREE.MeshStandardMaterial({
    map: mats.corrugatedCladding.map,
    normalMap: mats.corrugatedCladding.normalMap,
    roughnessMap: mats.corrugatedCladding.roughnessMap,
    color: 0x9aa6b4,
    roughness: 0.48,
    metalness: 0.52,
    envMapIntensity: 0.95,
  });
  const warmConcreteMat = new THREE.MeshStandardMaterial({
    color: 0xc9c3b6,
    roughness: 0.86,
    metalness: 0.04,
    envMapIntensity: 0.65,
  });
  const coalMat = new THREE.MeshStandardMaterial({ color: 0x1d2026, roughness: 0.92, metalness: 0.08 });

  // Coal Stockpile Yard (left foreground/midground) feeding inclined coal conveyor into boiler
  const coalGeo = new THREE.ConeGeometry(2.3, 1.15, 18);
  const coalPile = new THREE.Mesh(coalGeo, coalMat);
  coalPile.scale.set(1.3, 1.0, 0.9);
  coalPile.position.set(-8.6, 0.52, -0.4);
  coalPile.castShadow = true;
  coalPile.receiveShadow = true;
  group.add(coalPile);

  const boilerX = -2.8;
  const boilerZ = -3.8;
  const boilerCore = new THREE.Mesh(new RoundedBoxGeometry(4.4, 5.2, 3.6, 2, 0.04), lightCladdingMat);
  boilerCore.position.set(boilerX, 2.68, boilerZ);
  boilerCore.castShadow = true;
  boilerCore.receiveShadow = true;
  group.add(boilerCore);

  // Boiler upper drum penthouse & maintenance catwalk deck
  const steamPenthouse = new THREE.Mesh(new RoundedBoxGeometry(3.3, 1.15, 2.6, 2, 0.03), mats.navySteel);
  steamPenthouse.position.set(boilerX, 5.82, boilerZ);
  steamPenthouse.castShadow = true;
  group.add(steamPenthouse);

  const catwalk = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.08, 4.3), mats.galvanizedSteel);
  catwalk.position.set(boilerX, 3.65, boilerZ);
  group.add(catwalk);

  const plantStruts = createStrutBatcher(group, mats.galvanizedSteel, 800);
  const bx0 = boilerX - 2.42, bx1 = boilerX + 2.42;
  const bz0 = boilerZ - 2.02, bz1 = boilerZ + 2.02;
  const levels = [0.08, 1.85, 3.65, 5.35];
  for (const cx of [bx0, boilerX, bx1]) {
    for (const cz of [bz0, bz1]) {
      plantStruts.addStrut(new THREE.Vector3(cx, 0.08, cz), new THREE.Vector3(cx, 5.45, cz), 0.11);
    }
  }
  for (let l = 0; l < levels.length - 1; l++) {
    const y0 = levels[l], y1 = levels[l + 1];
    for (const cz of [bz0, bz1]) {
      plantStruts.addStrut(new THREE.Vector3(bx0, y1, cz), new THREE.Vector3(bx1, y1, cz), 0.075);
      plantStruts.addStrut(new THREE.Vector3(bx0, y0, cz), new THREE.Vector3(boilerX, y1, cz), 0.045);
      plantStruts.addStrut(new THREE.Vector3(boilerX, y0, cz), new THREE.Vector3(bx0, y1, cz), 0.045);
      plantStruts.addStrut(new THREE.Vector3(boilerX, y0, cz), new THREE.Vector3(bx1, y1, cz), 0.045);
      plantStruts.addStrut(new THREE.Vector3(bx1, y0, cz), new THREE.Vector3(boilerX, y1, cz), 0.045);
    }
    for (const cx of [bx0, bx1]) {
      plantStruts.addStrut(new THREE.Vector3(cx, y1, bz0), new THREE.Vector3(cx, y1, bz1), 0.075);
      plantStruts.addStrut(new THREE.Vector3(cx, y0, bz0), new THREE.Vector3(cx, y1, bz1), 0.045);
      plantStruts.addStrut(new THREE.Vector3(cx, y0, bz1), new THREE.Vector3(cx, y1, bz0), 0.045);
    }
  }

  // Inclined Coal Conveyor Bridge from coal yard to boiler bunker
  const cStart = new THREE.Vector3(-8.4, 0.55, -0.5);
  const cEnd = new THREE.Vector3(boilerX - 2.1, 4.75, -2.8);
  for (const offY of [0, 0.58]) {
    for (const offZ of [-0.28, 0.28]) {
      plantStruts.addStrut(cStart.clone().add(new THREE.Vector3(0, offY, offZ)), cEnd.clone().add(new THREE.Vector3(0, offY, offZ)), 0.055);
    }
  }
  for (let s = 0; s < 8; s++) {
    const p0 = new THREE.Vector3().lerpVectors(cStart, cEnd, s / 8);
    const p1 = new THREE.Vector3().lerpVectors(cStart, cEnd, (s + 1) / 8);
    for (const offZ of [-0.28, 0.28]) {
      plantStruts.addStrut(p0.clone().add(new THREE.Vector3(0, 0, offZ)), p1.clone().add(new THREE.Vector3(0, 0.58, offZ)), 0.036);
      plantStruts.addStrut(p0.clone().add(new THREE.Vector3(0, 0.58, offZ)), p1.clone().add(new THREE.Vector3(0, 0, offZ)), 0.036);
    }
  }
  // Support bents under conveyor
  for (const u of [0.32, 0.68]) {
    const pt = new THREE.Vector3().lerpVectors(cStart, cEnd, u);
    plantStruts.addStrut(new THREE.Vector3(pt.x, 0.08, pt.z - 0.26), pt.clone().add(new THREE.Vector3(0, 0, -0.26)), 0.065);
    plantStruts.addStrut(new THREE.Vector3(pt.x, 0.08, pt.z + 0.26), pt.clone().add(new THREE.Vector3(0, 0, 0.26)), 0.065);
  }
  const convHood = new THREE.Mesh(new THREE.BoxGeometry(7.7, 0.42, 0.64), mats.navySteel);
  convHood.position.lerpVectors(cStart, cEnd, 0.5).add(new THREE.Vector3(0, 0.36, 0));
  convHood.lookAt(cEnd.clone().add(new THREE.Vector3(0, 0.36, 0)));
  convHood.rotateY(Math.PI / 2);
  convHood.castShadow = true;
  group.add(convHood);

  // Main Turbine & Generator Hall (light ribbed cladding + pitched roof monitor + recessed mullions)
  const turbHall = new THREE.Mesh(new RoundedBoxGeometry(6.8, 2.45, 3.5, 2, 0.04), lightCladdingMat);
  turbHall.position.set(-1.3, 1.30, 0.9);
  turbHall.castShadow = true;
  turbHall.receiveShadow = true;
  group.add(turbHall);

  const roofMonitor = new THREE.Mesh(new RoundedBoxGeometry(5.8, 0.48, 1.45, 2, 0.02), mats.navySteel);
  roofMonitor.position.set(-1.3, 2.72, 0.9);
  roofMonitor.castShadow = true;
  group.add(roofMonitor);

  // External structural buttress columns along turbine hall facade
  for (let w = -3; w <= 3; w++) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.45, 0.18), mats.navySteel);
    col.position.set(-1.3 + w * 1.04, 1.30, 2.68);
    group.add(col);
  }
  const winMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xd6b779, emissiveIntensity: 0.28, roughness: 0.25 });
  for (let w = -3; w <= 2; w++) {
    const wx = -1.3 + (w + 0.5) * 1.04;
    const bay = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.42, 0.08), winMat);
    bay.position.set(wx, 1.92, 2.66);
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.50, 0.05), mats.castIron);
    mullion.position.set(wx, 1.92, 2.63);
    group.add(mullion, bay);
  }

  // Insulated High-Pressure Steam Pipes connecting boiler to turbine hall
  for (let i = 0; i < 3; i++) {
    const pStart = new THREE.Vector3(boilerX + 0.7 + i * 0.48, 3.75 - i * 0.25, boilerZ + 1.82);
    const pEnd = new THREE.Vector3(-1.8 + i * 0.55, 2.42, 0.1);
    const pCurve = new THREE.CatmullRomCurve3([pStart, new THREE.Vector3(boilerX + 0.7 + i * 0.48, 3.15 - i * 0.22, -1.1), pEnd]);
    const steamPipe = new THREE.Mesh(new THREE.TubeGeometry(pCurve, 20, 0.12, 14, false), mats.galvanizedSteel);
    steamPipe.castShadow = true;
    const collarA = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.10, 16), mats.castIron);
    collarA.rotation.x = Math.PI / 2;
    collarA.position.copy(pStart);
    const collarB = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.10, 16), mats.castIron);
    collarB.position.copy(pEnd);
    group.add(steamPipe, collarA, collarB);
  }

  // Twin Open-Throat Hyperbolic Cooling Towers with diagonal V-columns & soft multi-puff vapor clouds
  const towerGeo = createHyperbolicShellGeo(1.80, 1.02, 1.26, 5.7, 0.80);
  const darkThroatMat = new THREE.MeshStandardMaterial({ color: 0x1e2530, roughness: 0.95 });
  const vaporPuffs = [];
  for (const [tIdx, [tx, tz]] of [[4.2, -4.4], [0.5, -7.4]].entries()) {
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.94, 2.00, 0.34, 40), warmConcreteMat);
    basin.position.set(tx, 0.22, tz);
    basin.receiveShadow = true;
    group.add(basin);

    const waterDisk = new THREE.Mesh(new THREE.CircleGeometry(1.78, 36), new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.15, metalness: 0.25 }));
    waterDisk.rotation.x = -Math.PI / 2;
    waterDisk.position.set(tx, 0.40, tz);
    group.add(waterDisk);

    // Dark interior recessed throat baffle so towers never look like flat-capped cylinders
    const innerBaffle = new THREE.Mesh(new THREE.CircleGeometry(1.12, 32), darkThroatMat);
    innerBaffle.rotation.x = -Math.PI / 2;
    innerBaffle.position.set(tx, 5.25, tz);
    group.add(innerBaffle);

    const colCount = 16;
    for (let c = 0; c < colCount; c++) {
      const a0 = (c / colCount) * TAU;
      const a1 = ((c + 0.5) / colCount) * TAU;
      const a2 = ((c + 1) / colCount) * TAU;
      const bot = new THREE.Vector3(tx + Math.cos(a1) * 1.86, 0.28, tz + Math.sin(a1) * 1.86);
      plantStruts.addStrut(bot, new THREE.Vector3(tx + Math.cos(a0) * 1.70, 0.88, tz + Math.sin(a0) * 1.70), 0.082);
      plantStruts.addStrut(bot, new THREE.Vector3(tx + Math.cos(a2) * 1.70, 0.88, tz + Math.sin(a2) * 1.70), 0.082);
    }

    const shell = new THREE.Mesh(towerGeo, warmConcreteMat);
    shell.position.set(tx, 0, tz);
    shell.castShadow = true;
    shell.receiveShadow = true;
    group.add(shell);

    const ringBand = new THREE.Mesh(new THREE.CylinderGeometry(1.29, 1.25, 0.28, 40, 1, true), mats.aviationOrange);
    ringBand.position.set(tx, 5.42, tz);
    group.add(ringBand);

    // Soft overlapping volumetric steam puffs (no hard geometric cone edges!)
    const rngSteam = createRng(700 + tIdx * 37);
    for (let k = 0; k < 14; k++) {
      const puffMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uOpacity: { value: 0.20 }, uColor: { value: new THREE.Color(0xf1f5f9) } },
        vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          varying vec2 vUv; uniform float uOpacity; uniform vec3 uColor;
          void main() {
            float d = length(vUv - vec2(0.5)) * 2.0;
            float a = smoothstep(1.0, 0.15, d);
            gl_FragColor = vec4(uColor, a * a * uOpacity);
          }
        `,
      });
      const size = 1.65 + rngSteam() * 1.4;
      const puff = new THREE.Mesh(new THREE.PlaneGeometry(size, size), puffMat);
      puff.rotation.y = -0.35 + (rngSteam() - 0.5) * 0.4;
      group.add(puff);
      vaporPuffs.push({
        mesh: puff,
        mat: puffMat,
        tx,
        tz,
        phase: k / 14,
        driftX: 0.4 + rngSteam() * 1.3,
        offZ: (rngSteam() - 0.5) * 0.8,
        baseScale: 0.8 + rngSteam() * 0.65,
      });
    }
  }

  // Tall Flue Chimneys with aviation stripes and blinking beacons
  const beacons = [];
  for (const [sx, sz, sh] of [[-5.6, -5.6, 9.2], [-3.8, -7.6, 8.6]]) {
    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.58, sh, 28), warmConcreteMat);
    chimney.position.set(sx, sh * 0.5 + 0.06, sz);
    chimney.castShadow = true;
    group.add(chimney);

    for (let b = 0; b < 3; b++) {
      const yB = sh - 0.5 - b * 0.72;
      const rB = lerp(0.33, 0.58, 1 - yB / sh) + 0.015;
      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(rB, rB + 0.01, 0.36, 28), b % 2 === 0 ? mats.aviationOrange : mats.aviationWhite);
      stripe.position.set(sx, yB, sz);
      group.add(stripe);
    }

    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), mats.beaconRed.clone());
    beacon.position.set(sx, sh + 0.14, sz);
    group.add(beacon);
    beacons.push(beacon);
  }

  // Outgoing Generator Step-Up Switchyard Bay + Gantry + Transmission Takeoff
  const yardPad = new THREE.Mesh(new RoundedBoxGeometry(4.4, 0.14, 3.6, 2, 0.02), mats.rawConcrete);
  yardPad.position.set(4.5, 0.10, 1.5);
  yardPad.receiveShadow = true;
  group.add(yardPad);

  const yardXfmr = new THREE.Mesh(new RoundedBoxGeometry(1.25, 1.15, 0.95, 2, 0.02), mats.transformerGrey);
  yardXfmr.position.set(3.8, 0.72, 1.1);
  yardXfmr.castShadow = true;
  group.add(yardXfmr);
  const bushGeo = createPorcelainBushingGeo(0.55, 0.05, 7);
  const outStreams = [];
  const gX = 5.1, gZ = 1.8;
  for (const px of [gX - 1.4, gX + 1.4]) {
    plantStruts.addStrut(new THREE.Vector3(px, 0.12, gZ), new THREE.Vector3(px, 3.1, gZ), 0.10);
  }
  plantStruts.addStrut(new THREE.Vector3(gX - 1.6, 3.05, gZ), new THREE.Vector3(gX + 1.6, 3.05, gZ), 0.10);

  for (let b = -1; b <= 1; b++) {
    const bush = new THREE.Mesh(bushGeo, mats.porcelainBushing);
    bush.position.set(3.8 + b * 0.34, 1.30, 1.1);
    group.add(bush);
    const p0 = new THREE.Vector3(3.8 + b * 0.34, 1.86, 1.1);
    const p1 = new THREE.Vector3(gX + b * 0.9, 3.02, gZ);
    const p2 = new THREE.Vector3(8.5 + b * 0.9, 3.85, 4.2);
    const lineCurve = new THREE.CatmullRomCurve3([p0, new THREE.Vector3(4.4 + b * 0.6, 2.35, 1.45), p1, p2]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(lineCurve, 22, 0.02, 8, false), mats.galvanizedSteel));
    const stream = createElectronStreamTube(lineCurve, {
      tubularSegments: 28,
      radius: 0.056,
      speed: 1.35,
      pulseCount: 2.5,
      phaseOffset: (b + 1) * 0.3,
      coreColor: 0xffffff,
      streamColor: b === 0 ? 0xfbbf24 : 0x38bdf8,
      edgeColor: b === 0 ? 0xd97706 : 0x1d4ed8,
      intensity: 1.3,
      helixFreq: 68.0,
    });
    group.add(stream.mesh);
    outStreams.push(stream);
  }

  plantStruts.finalize();

  function animate(p) {
    vaporPuffs.forEach((vp) => {
      const u = (p * 0.85 + vp.phase) % 1;
      vp.mesh.position.set(
        vp.tx + vp.driftX * u,
        5.55 + u * 3.4,
        vp.tz + vp.offZ * u
      );
      vp.mesh.scale.setScalar(vp.baseScale * (0.75 + u * 1.45));
      vp.mat.uniforms.uOpacity.value = Math.sin(u * Math.PI) * 0.18;
    });
    beacons.forEach((b, idx) => {
      const blink = 0.55 + 0.45 * Math.sin(p * Math.PI * 6 + idx);
      b.material.color.setRGB(1.0 * blink, 0.18 * blink, 0.14 * blink);
    });
    outStreams.forEach((es) => es.setTime(p * 6.0));
  }

  return { group, animate };
}

export function createTurbineGeneratorV3(mats) {
  const group = new THREE.Group();
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), mats.castIron);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const plinth = new THREE.Mesh(new RoundedBoxGeometry(4.4, 0.62, 1.9, 3, 0.03), mats.rawConcrete);
  plinth.position.set(0, 0.31, 0);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  const basePlate = new THREE.Mesh(new RoundedBoxGeometry(4.15, 0.1, 1.62, 2, 0.02), mats.castIron);
  basePlate.position.set(0, 0.67, 0);
  basePlate.castShadow = true;
  group.add(basePlate);

  for (let bx = -1.85; bx <= 1.85; bx += 0.74) {
    for (const bz of [-0.68, 0.68]) {
      addHexBolt(group, mats.machinedShaft, mats.darkRubber, bx, 0.73, bz, 0.9);
    }
  }

  const axisY = 1.42;
  const rotorPivot = new THREE.Group();
  rotorPivot.position.set(0, axisY, 0);
  group.add(rotorPivot);

  const mainShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 4.1, 36), mats.machinedShaft);
  mainShaft.rotation.z = Math.PI / 2;
  mainShaft.castShadow = true;
  rotorPivot.add(mainShaft);

  const coupling = new THREE.Mesh(createBeveledRingGeo(0.11, 0.25, -0.07, 0.07, 0.015, 36), mats.galvanizedSteel);
  coupling.rotation.y = Math.PI / 2;
  coupling.position.x = -0.04;
  coupling.castShadow = true;
  rotorPivot.add(coupling);

  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.018, 0);
  bladeShape.quadraticCurveTo(0.012, 0.07, 0.018, 0.15);
  bladeShape.lineTo(0.005, 0.16);
  bladeShape.quadraticCurveTo(-0.014, 0.08, -0.018, 0);
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.036, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 2 });
  bladeGeo.center();

  const stageSpecs = [
    { x: -1.58, hubR: 0.27, bladeScale: 0.85, count: 22 },
    { x: -1.28, hubR: 0.34, bladeScale: 1.05, count: 24 },
    { x: -0.96, hubR: 0.42, bladeScale: 1.28, count: 26 },
    { x: -0.62, hubR: 0.50, bladeScale: 1.52, count: 28 },
    { x: -0.28, hubR: 0.58, bladeScale: 1.75, count: 30 },
  ];

  stageSpecs.forEach((st, sIdx) => {
    const disc = new THREE.Mesh(createBeveledRingGeo(0.112, st.hubR, -0.042, 0.042, 0.012, 48), sIdx % 2 === 0 ? mats.galvanizedSteel : mats.castIron);
    disc.rotation.y = Math.PI / 2;
    disc.position.x = st.x;
    disc.castShadow = true;
    rotorPivot.add(disc);

    const bladeMat = sIdx < 2 ? mats.champagneBrass : mats.machinedShaft;
    for (let b = 0; b < st.count; b++) {
      const ang = (b / st.count) * TAU;
      const blade = new THREE.Mesh(bladeGeo, bladeMat);
      blade.position.set(st.x, Math.cos(ang) * (st.hubR + 0.07 * st.bladeScale), Math.sin(ang) * (st.hubR + 0.07 * st.bladeScale));
      blade.scale.set(1, st.bladeScale, 1);
      blade.rotation.set(ang, 0.48, 0.14);
      blade.castShadow = true;
      rotorPivot.add(blade);
    }
  });

  const turbCasingPts = [[0.44, -1.78], [0.54, -1.78], [0.88, -0.14], [0.80, -0.14], [0.44, -1.78]].map(([r, y]) => new THREE.Vector2(r, y));
  const turbShellGeo = new THREE.LatheGeometry(turbCasingPts, 40, Math.PI * 0.48, Math.PI * 1.14);
  turbShellGeo.rotateZ(-Math.PI / 2);
  const turbShell = new THREE.Mesh(turbShellGeo, mats.cutawayHousing);
  turbShell.position.set(0, axisY, 0);
  turbShell.castShadow = true;
  turbShell.receiveShadow = true;
  group.add(turbShell);

  const flange = new THREE.Mesh(new RoundedBoxGeometry(1.7, 0.055, 0.22, 2, 0.01), mats.galvanizedSteel);
  flange.position.set(-0.96, axisY + 0.02, 0.68);
  flange.rotation.y = -0.22;
  group.add(flange);
  for (let i = 0; i < 6; i++) {
    addHexBolt(group, mats.machinedShaft, mats.darkRubber, -1.62 + i * 0.27, axisY + 0.055, 0.56 + i * 0.045, 0.72);
  }

  const inletCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.55, axisY + 1.55, -0.45),
    new THREE.Vector3(-1.55, axisY + 0.92, -0.12),
    new THREE.Vector3(-1.55, axisY + 0.45, 0.0),
  ]);
  const inletPipe = new THREE.Mesh(new THREE.TubeGeometry(inletCurve, 20, 0.14, 18, false), mats.galvanizedSteel);
  inletPipe.castShadow = true;
  group.add(inletPipe);

  const steamRings = [];
  for (let i = 0; i < 5; i++) {
    const sr = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.014, 8, 24), new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.45 }));
    sr.rotation.y = Math.PI / 2;
    group.add(sr);
    steamRings.push(sr);
  }

  const genCenter = 1.02;
  for (const px of [-1.86, 0.08, 1.88]) {
    const ped = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.75, 0.44, 2, 0.02), mats.castIron);
    ped.position.set(px, 1.06, 0);
    ped.castShadow = true;
    const collar = new THREE.Mesh(createBeveledRingGeo(0.118, 0.19, -0.08, 0.08, 0.012, 32), mats.galvanizedSteel);
    collar.rotation.y = Math.PI / 2;
    collar.position.set(px, axisY, 0);
    group.add(ped, collar);
  }

  const rotorDrum = new THREE.Mesh(createBeveledRingGeo(0.115, 0.34, -0.54, 0.54, 0.02, 36), mats.laminatedIron);
  rotorDrum.rotation.y = Math.PI / 2;
  rotorDrum.position.x = genCenter;
  rotorPivot.add(rotorDrum);

  for (let p = 0; p < 6; p++) {
    const ang = (p / 6) * TAU;
    const poleBody = new THREE.Mesh(new RoundedBoxGeometry(0.98, 0.12, 0.14, 2, 0.015), mats.castIron);
    poleBody.position.set(genCenter, Math.cos(ang) * 0.36, Math.sin(ang) * 0.36);
    poleBody.rotation.x = ang;
    const poleCoil = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.055, 0.18, 2, 0.01), mats.copperDark);
    poleCoil.position.set(genCenter, Math.cos(ang) * 0.33, Math.sin(ang) * 0.33);
    poleCoil.rotation.x = ang;
    rotorPivot.add(poleBody, poleCoil);
  }

  const statorOuterGeo = new THREE.CylinderGeometry(0.84, 0.84, 1.28, 44, 1, false, Math.PI * 0.46, Math.PI * 1.18);
  statorOuterGeo.rotateZ(Math.PI / 2);
  const statorOuter = new THREE.Mesh(statorOuterGeo, mats.navySteel);
  statorOuter.position.set(genCenter, axisY, 0);
  statorOuter.castShadow = true;
  statorOuter.receiveShadow = true;
  group.add(statorOuter);

  const toothCount = 12;
  const coilCurve = new HelicalWindingCurve({ turns: 7, halfW: 0.52, halfD: 0.095, y0: -0.09, y1: 0.09, cornerR: 0.032 });
  const coilTubeGeo = new THREE.TubeGeometry(coilCurve, 210, 0.017, 8, false);

  for (let c = 0; c < toothCount; c++) {
    const ang = (c / toothCount) * TAU;
    if (ang > 0.25 && ang < 2.05) continue;
    const toothHolder = new THREE.Group();
    toothHolder.position.set(genCenter, axisY, 0);
    toothHolder.rotation.x = ang;
    const tooth = new THREE.Mesh(new RoundedBoxGeometry(1.08, 0.14, 0.15, 2, 0.01), mats.laminatedIron);
    tooth.position.set(0, 0.62, 0);
    const coilMesh = new THREE.Mesh(coilTubeGeo, c % 2 === 0 ? mats.copperWire : mats.champagneBrass);
    coilMesh.position.set(0, 0.59, 0);
    coilMesh.castShadow = true;
    toothHolder.add(tooth, coilMesh);
    group.add(toothHolder);
  }

  const fluxArcs = [];
  for (let f = 0; f < 3; f++) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.011, 8, 36), mats.electricPulse);
    arc.rotation.y = Math.PI / 2;
    arc.position.set(genCenter - 0.32 + f * 0.32, axisY, 0);
    group.add(arc);
    fluxArcs.push(arc);
  }

  const busStreams = [];
  for (let b = -1; b <= 1; b++) {
    const busCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(genCenter + 0.52, axisY + 0.55, b * 0.22),
      new THREE.Vector3(2.25, axisY + 0.55, b * 0.22),
      new THREE.Vector3(3.6, axisY + 0.55, b * 0.22),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(busCurve, 16, 0.032, 10, false), mats.copperWire));
    const stream = createElectronStreamTube(busCurve, {
      tubularSegments: 24,
      radius: 0.068,
      speed: 1.45,
      pulseCount: 2.6,
      phaseOffset: (b + 1) * 0.28,
      coreColor: 0xffffff,
      streamColor: b === 0 ? 0xfbbf24 : 0x38bdf8,
      edgeColor: b === 0 ? 0xd97706 : 0x1d4ed8,
      intensity: 1.35,
      helixFreq: 56.0,
    });
    group.add(stream.mesh);
    busStreams.push(stream);
  }

  function animate(p) {
    rotorPivot.rotation.x = p * Math.PI * 10;
    steamRings.forEach((sr, idx) => {
      const u = (p * 1.9 + idx * 0.2) % 1;
      sr.position.set(lerp(-1.68, -0.25, u), axisY + 0.18 * Math.sin(u * Math.PI), 0);
      sr.scale.setScalar(0.9 + u * 2.2);
      sr.material.opacity = Math.sin(u * Math.PI) * 0.42;
    });
    fluxArcs.forEach((a, idx) => { a.scale.setScalar(0.96 + 0.06 * Math.sin(p * Math.PI * 8 + idx * 1.1)); });
    busStreams.forEach((es) => es.setTime(p * 7.0));
  }

  return { group, animate };
}

export function createStepUpTransformerV3(mats) {
  const group = new THREE.Group();
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), mats.rawConcrete);
  pad.rotation.x = -Math.PI / 2;
  pad.receiveShadow = true;
  group.add(pad);

  const bund = new THREE.Mesh(new RoundedBoxGeometry(3.8, 0.24, 2.8, 2, 0.03), mats.wornConcrete);
  bund.position.set(0, 0.12, 0);
  bund.receiveShadow = true;
  group.add(bund);

  const blastWall = new THREE.Mesh(new RoundedBoxGeometry(5.6, 3.6, 0.26, 2, 0.03), mats.rawConcrete);
  blastWall.position.set(0, 1.8, -2.5);
  blastWall.receiveShadow = true;
  blastWall.castShadow = true;
  group.add(blastWall);

  const yardStruts = createStrutBatcher(group, mats.galvanizedSteel, 120);
  for (const gx of [-2.4, 2.4]) yardStruts.addStrut(new THREE.Vector3(gx, 0, -1.6), new THREE.Vector3(gx, 4.4, -1.6), 0.12);
  yardStruts.addStrut(new THREE.Vector3(-2.6, 4.25, -1.6), new THREE.Vector3(2.6, 4.25, -1.6), 0.11);
  yardStruts.addStrut(new THREE.Vector3(-2.4, 3.6, -1.6), new THREE.Vector3(-1.7, 4.25, -1.6), 0.06);
  yardStruts.addStrut(new THREE.Vector3(2.4, 3.6, -1.6), new THREE.Vector3(1.7, 4.25, -1.6), 0.06);
  yardStruts.finalize();

  const tankRear = new THREE.Mesh(new RoundedBoxGeometry(2.15, 1.65, 0.88, 3, 0.03), mats.transformerGrey);
  tankRear.position.set(0, 1.06, -0.28);
  tankRear.castShadow = true;
  tankRear.receiveShadow = true;
  group.add(tankRear);

  const cutawayFrame = new THREE.Mesh(new RoundedBoxGeometry(2.18, 1.68, 0.16, 2, 0.02), mats.castIron);
  cutawayFrame.position.set(0, 1.06, 0.22);
  cutawayFrame.castShadow = true;
  group.add(cutawayFrame);

  const topCover = new THREE.Mesh(new RoundedBoxGeometry(2.26, 0.10, 1.38, 2, 0.02), mats.navySteel);
  topCover.position.set(0, 1.92, -0.06);
  topCover.castShadow = true;
  group.add(topCover);
  for (let bx = -0.96; bx <= 0.96; bx += 0.32) addHexBolt(group, mats.machinedShaft, mats.darkRubber, bx, 1.98, 0.55, 0.72);

  const fans = [];
  for (const side of [-1, 1]) {
    const rx = side * 1.32;
    for (let f = -4; f <= 4; f++) {
      const fin = new THREE.Mesh(new RoundedBoxGeometry(0.36, 1.24, 0.032, 2, 0.005), mats.transformerGrey);
      fin.position.set(rx, 1.06, -0.1 + f * 0.11);
      fin.castShadow = true;
      group.add(fin);
    }
    for (const my of [1.62, 0.50]) {
      const man = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.98, 14), mats.galvanizedSteel);
      man.rotation.x = Math.PI / 2;
      man.position.set(rx, my, -0.1);
      group.add(man);
    }
    const shroud = new THREE.Mesh(createBeveledRingGeo(0.20, 0.24, -0.05, 0.05, 0.01, 24), mats.castIron);
    shroud.rotation.y = Math.PI / 2;
    shroud.position.set(rx + side * 0.21, 1.05, -0.1);
    group.add(shroud);
    const fanHub = new THREE.Group();
    fanHub.position.set(rx + side * 0.21, 1.05, -0.1);
    for (let b = 0; b < 5; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.17, 0.045), mats.champagneBrass);
      const a = (b / 5) * TAU;
      blade.position.set(0, Math.cos(a) * 0.1, Math.sin(a) * 0.1);
      blade.rotation.set(a, 0.4, 0);
      fanHub.add(blade);
    }
    group.add(fanHub);
    fans.push(fanHub);
  }

  const consDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.45, 28), mats.galvanizedSteel);
  consDrum.rotation.z = Math.PI / 2;
  consDrum.position.set(-0.35, 2.46, -0.58);
  consDrum.castShadow = true;
  group.add(consDrum);
  for (const bx of [-0.82, 0.12]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.54, 0.06), mats.castIron);
    leg.position.set(bx, 2.18, -0.58);
    group.add(leg);
  }

  const yokeTop = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.18, 0.26), mats.laminatedIron);
  yokeTop.position.set(0, 1.62, 0.24);
  const yokeBot = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.18, 0.26), mats.laminatedIron);
  yokeBot.position.set(0, 0.48, 0.24);
  group.add(yokeTop, yokeBot);

  for (const lx of [-0.58, 0, 0.58]) {
    const limb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.02, 0.22), mats.laminatedIron);
    limb.position.set(lx, 1.05, 0.24);
    group.add(limb);
    for (let i = 0; i < 6; i++) {
      const lvTurn = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.022, 10, 26), mats.champagneBrass);
      lvTurn.rotation.x = Math.PI / 2;
      lvTurn.position.set(lx, 0.68 + i * 0.145, 0.24);
      group.add(lvTurn);
    }
    for (let j = 0; j < 13; j++) {
      const hvTurn = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.013, 8, 28), mats.copperWire);
      hvTurn.rotation.x = Math.PI / 2;
      hvTurn.position.set(lx, 0.61 + j * 0.072, 0.24);
      group.add(hvTurn);
    }
  }

  const fluxRings = [];
  for (const fx of [-0.29, 0.29]) {
    const fr = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.013, 8, 32), mats.electricPulse);
    fr.position.set(fx, 1.05, 0.24);
    fr.scale.set(0.85, 1.38, 1);
    group.add(fr);
    fluxRings.push(fr);
  }

  const bushGeo = createPorcelainBushingGeo(0.95, 0.082, 11);
  const hvPulses = [];
  for (const [idx, bx] of [-0.58, 0, 0.58].entries()) {
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.135, 0.24, 20), mats.transformerGrey);
    turret.position.set(bx, 2.06, 0.02);
    const bush = new THREE.Mesh(bushGeo, mats.porcelainBushing);
    bush.position.set(bx, 2.16, 0.02);
    bush.rotation.z = bx * -0.14;
    bush.castShadow = true;
    const corona = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.015, 10, 24), mats.machinedShaft);
    corona.rotation.x = Math.PI / 2;
    corona.position.set(bx + bx * 0.14, 3.16, 0.02);
    group.add(turret, bush, corona);

    const tip = new THREE.Vector3(bx + bx * 0.14, 3.22, 0.02);
    const gantryPt = new THREE.Vector3(bx * 1.45, 4.18, -1.6);
    const midSag = new THREE.Vector3().lerpVectors(tip, gantryPt, 0.45).add(new THREE.Vector3(0, -0.22, 0));
    const outCurve = new THREE.CatmullRomCurve3([tip, midSag, gantryPt, new THREE.Vector3(bx * 1.65, 4.35, -7.0)]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(outCurve, 28, 0.02, 8, false), mats.galvanizedSteel));
    const hvStream = createElectronStreamTube(outCurve, {
      tubularSegments: 36,
      radius: 0.056,
      speed: 1.65,
      pulseCount: 3.4,
      phaseOffset: idx * 0.24,
      coreColor: 0xffffff,
      streamColor: idx === 1 ? 0xfbbf24 : 0x38bdf8,
      edgeColor: idx === 1 ? 0xd97706 : 0x1d4ed8,
      intensity: 1.45,
      helixFreq: 86.0,
    });
    group.add(hvStream.mesh);
    hvPulses.push(hvStream);
  }

  const lvPulses = [];
  for (let b = -1; b <= 1; b++) {
    const inCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.4, 1.05 + b * 0.18, 0.92),
      new THREE.Vector3(-2.3, 1.05 + b * 0.18, 0.88),
      new THREE.Vector3(-1.32, 0.96 + b * 0.16, 0.56),
      new THREE.Vector3(-0.74, 0.88 + b * 0.14, 0.30),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(inCurve, 22, 0.032, 10, false), mats.copperWire));
    const lvStream = createElectronStreamTube(inCurve, {
      tubularSegments: 28,
      radius: 0.068,
      speed: 1.05,
      pulseCount: 2.0,
      phaseOffset: (b + 1) * 0.3,
      coreColor: 0xfef08a,
      streamColor: 0x60a5fa,
      edgeColor: 0x1d4ed8,
      intensity: 1.2,
      helixFreq: 56.0,
    });
    group.add(lvStream.mesh);
    lvPulses.push(lvStream);
  }

  function animate(p) {
    fans.forEach((f, idx) => { f.rotation.x = p * Math.PI * 14 * (idx === 0 ? 1 : -1); });
    fluxRings.forEach((fr, idx) => {
      const s = 0.94 + 0.08 * Math.sin(p * Math.PI * 10 + idx);
      fr.scale.set(0.85 * s, 1.38 * s, 1);
    });
    lvPulses.forEach((es) => es.setTime(p * 6.0));
    hvPulses.forEach((es) => es.setTime(p * 6.0));
  }

  return { group, animate };
}

export function createTransmissionCorridorV3(mats) {
  const group = new THREE.Group();

  function terrainY(x, z) {
    const corridorFlat = smoothstep(6.8, 19.0, Math.abs(x));
    return (fbm2D(x * 0.028, z * 0.022, 4, 91) * 3.6 + 0.5) * corridorFlat;
  }

  const groundGeo = new THREE.PlaneGeometry(140, 220, 64, 72);
  groundGeo.rotateX(-Math.PI / 2);
  const gPos = groundGeo.attributes.position;
  for (let i = 0; i < gPos.count; i++) {
    gPos.setY(i, terrainY(gPos.getX(i), gPos.getZ(i) - 55));
  }
  groundGeo.computeVertexNormals();
  const ground = new THREE.Mesh(groundGeo, new THREE.MeshStandardMaterial({ color: 0x4b553a, roughness: 0.96, metalness: 0.0 }));
  ground.position.z = -55;
  ground.receiveShadow = true;
  group.add(ground);

  const track = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 200), new THREE.MeshStandardMaterial({ color: 0x70634e, roughness: 0.95 }));
  track.rotation.x = -Math.PI / 2;
  track.position.set(4.6, 0.02, -55);
  track.receiveShadow = true;
  group.add(track);

  const rng = createRng(512);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3b2c, roughness: 0.94 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x35472a, roughness: 0.92 });
  const treeCount = 44;
  const trunkInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.11, 0.16, 1.3, 7), trunkMat, treeCount);
  const canopyInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.15, 0.72, 0.82, 9), canopyMat, treeCount);
  trunkInst.castShadow = true;
  canopyInst.castShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < treeCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const tx = side * (9.5 + rng() * 26);
    const tz = 10 - rng() * 140;
    const ty = terrainY(tx, tz);
    const s = 0.75 + rng() * 0.95;
    dummy.position.set(tx, ty + 0.55 * s, tz);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);
    dummy.position.set(tx, ty + 1.35 * s, tz);
    dummy.scale.set(s * 1.1, s, s * 1.1);
    dummy.updateMatrix();
    canopyInst.setMatrixAt(i, dummy.matrix);
  }
  trunkInst.instanceMatrix.needsUpdate = true;
  canopyInst.instanceMatrix.needsUpdate = true;
  group.add(trunkInst, canopyInst);

  const pylonZs = [8, -18, -44, -70, -96, -122];
  const towerStruts = createStrutBatcher(group, mats.galvanizedSteel, 2400);
  const conductorAnchors = [];
  const tiers = [[0.0, 1.45], [2.6, 1.05], [5.2, 0.78], [7.8, 0.55], [10.2, 0.46], [12.4, 0.40], [14.2, 0.28]];

  for (const pz of pylonZs) {
    for (const [sx, sz] of [[-1.45, -1.45], [1.45, -1.45], [-1.45, 1.45], [1.45, 1.45]]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.42), mats.rawConcrete);
      pier.position.set(sx, 0.22, pz + sz);
      group.add(pier);
    }

    for (let t = 0; t < tiers.length - 1; t++) {
      const [y0, w0] = tiers[t], [y1, w1] = tiers[t + 1];
      const c0 = [new THREE.Vector3(-w0, y0, pz - w0), new THREE.Vector3(w0, y0, pz - w0), new THREE.Vector3(w0, y0, pz + w0), new THREE.Vector3(-w0, y0, pz + w0)];
      const c1 = [new THREE.Vector3(-w1, y1, pz - w1), new THREE.Vector3(w1, y1, pz - w1), new THREE.Vector3(w1, y1, pz + w1), new THREE.Vector3(-w1, y1, pz + w1)];
      for (let f = 0; f < 4; f++) {
        const nf = (f + 1) % 4;
        towerStruts.addStrut(c0[f], c1[f], 0.085);
        towerStruts.addStrut(c1[f], c1[nf], 0.05);
        towerStruts.addStrut(c0[f], c1[nf], 0.038);
        towerStruts.addStrut(c0[nf], c1[f], 0.038);
      }
    }

    const peakPt = new THREE.Vector3(0, 15.8, pz);
    const [topY, topW] = tiers[tiers.length - 1];
    for (const [sx, sz] of [[-topW, -topW], [topW, -topW], [topW, topW], [-topW, topW]]) {
      towerStruts.addStrut(new THREE.Vector3(sx, topY, pz + sz), peakPt, 0.055);
    }

    const tips = [peakPt];
    for (const arm of [{ y: 8.6, span: 3.1, wBase: 0.52 }, { y: 11.0, span: 3.4, wBase: 0.44 }, { y: 13.2, span: 2.7, wBase: 0.36 }]) {
      for (const side of [-1, 1]) {
        const tip = new THREE.Vector3(side * arm.span, arm.y, pz);
        towerStruts.addStrut(new THREE.Vector3(side * arm.wBase, arm.y + 0.65, pz - arm.wBase), tip, 0.055);
        towerStruts.addStrut(new THREE.Vector3(side * arm.wBase, arm.y + 0.65, pz + arm.wBase), tip, 0.055);
        towerStruts.addStrut(new THREE.Vector3(side * arm.wBase, arm.y, pz - arm.wBase), tip, 0.055);
        towerStruts.addStrut(new THREE.Vector3(side * arm.wBase, arm.y, pz + arm.wBase), tip, 0.055);
        for (let d = 0; d < 6; d++) {
          const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.055, 14), mats.glassInsulator);
          disc.position.set(tip.x, tip.y - 0.14 - d * 0.13, tip.z);
          group.add(disc);
        }
        tips.push(new THREE.Vector3(tip.x, tip.y - 0.92, tip.z));
      }
    }
    conductorAnchors.push(tips);
  }
  towerStruts.finalize();

  const pulses = [];
  for (let i = 0; i < conductorAnchors.length - 1; i++) {
    for (let c = 0; c < conductorAnchors[i].length; c++) {
      const p0 = conductorAnchors[i][c], p1 = conductorAnchors[i + 1][c];
      const mid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
      mid.y -= c === 0 ? 0.58 : 1.05;
      const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, c === 0 ? 0.018 : 0.028, 6, false), mats.castIron));

      if (c > 0 && i < 6) {
        const stream = createElectronStreamTube(curve, {
          tubularSegments: 32,
          radius: 0.092,
          speed: 1.45,
          pulseCount: 2.8,
          phaseOffset: (i * 0.22 + c * 0.19) % 1,
          coreColor: 0xffffff,
          streamColor: c % 2 === 0 ? 0xfbbf24 : 0x38bdf8,
          edgeColor: c % 2 === 0 ? 0xd97706 : 0x1d4ed8,
          intensity: 1.45,
          helixFreq: 84.0,
        });
        group.add(stream.mesh);
        pulses.push(stream);
      }
    }
  }

  function animate(p) {
    pulses.forEach((es) => es.setTime(p * 8.3));
  }

  return { group, animate };
}
