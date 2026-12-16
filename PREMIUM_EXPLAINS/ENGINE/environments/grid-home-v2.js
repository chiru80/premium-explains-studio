/**
 * Engine 2.0: Receiving Substation, Distribution Feeder, Street Pole Transformer,
 * Household 230V Supply, Digital Electricity Meter, Home Switch Room & Electrical Safety Bay.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createElectronStreamTube } from '../three/electron-flow.js';

function createBushing(mats, height = 0.42, r = 0.045) {
  const pts = [new THREE.Vector2(0.01, 0), new THREE.Vector2(r, 0)];
  for (let i = 0; i < 5; i++) {
    pts.push(new THREE.Vector2(r * 0.65, (i / 5) * height));
    pts.push(new THREE.Vector2(r * (1 - i * 0.05), ((i + 0.5) / 5) * height));
    pts.push(new THREE.Vector2(r * 0.65, ((i + 1) / 5) * height));
  }
  pts.push(new THREE.Vector2(0.012, height + 0.05));
  return new THREE.Mesh(new THREE.LatheGeometry(pts, 16), mats.hvCeramic);
}

/**
 * Scene 07: Receiving Substation Switchyard (Gantry Frames, Breakers, Step-Down Transformers)
 */
export function createReceivingSubstationV2(mats) {
  const group = new THREE.Group();

  const yard = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), mats.wornConcrete);
  yard.rotation.x = -Math.PI / 2;
  yard.receiveShadow = true;
  group.add(yard);

  // Steel Portal Gantry Frames (clear open span without center pole blocking view) & Aluminum Busbars
  for (const gz of [-6.0, -2.5, 1.0]) {
    for (const gx of [-2.4, 2.4]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.8, 0.14), mats.galvanizedSteel);
      col.position.set(gx, 1.9, gz);
      col.castShadow = true;
      group.add(col);
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.14, 0.16), mats.galvanizedSteel);
    beam.position.set(0, 3.65, gz);
    group.add(beam);
  }
  for (const bx of [-1.4, 0, 1.4]) {
    const bus = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 9.5, 10), mats.galvanizedSteel);
    bus.rotation.x = Math.PI / 2;
    bus.position.set(bx, 3.45, -2.5);
    group.add(bus);
  }

  // Two Switchyard Step-Down Power Transformers & Breaker Columns
  for (const tx of [-1.25, 1.25]) {
    const tank = new THREE.Mesh(new RoundedBoxGeometry(1.15, 1.05, 1.45, 3, 0.03), mats.transformerOilGrey);
    tank.position.set(tx, 0.56, -0.8);
    tank.castShadow = true;
    group.add(tank);

    for (let b = -1; b <= 1; b++) {
      const bush = createBushing(mats, 0.50, 0.048);
      bush.position.set(tx + b * 0.30, 1.08, -0.8);
      group.add(bush);
    }
    const breaker = new THREE.Mesh(new RoundedBoxGeometry(0.28, 1.35, 0.28, 2, 0.02), mats.galvanizedSteel);
    breaker.position.set(tx, 0.68, 1.0);
    group.add(breaker);
  }

  // Substation Step-Down Voltage Telemetry Sign cleanly above switchyard deck
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 200;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0e1522';
  ctx.fillRect(0, 0, 768, 200);
  ctx.strokeStyle = '#3B82F6';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 760, 192);
  ctx.fillStyle = '#D6B779';
  ctx.font = 'bold 24px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('RECEIVING SUBSTATION · STEP-DOWN', 384, 52);
  ctx.fillStyle = '#F5F3EE';
  ctx.font = 'bold 44px Arial, sans-serif';
  ctx.fillText('400 / 220 kV   →   33 kV / 11 kV', 384, 134);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  // Clean Step-Down Voltage Indicator mounted between substation transformers (fits cleanly in 9:16)
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 0.40), new THREE.MeshBasicMaterial({ map: tex }));
  sign.position.set(0, 1.72, -0.75);
  group.add(sign);

  return { group };
}

/**
 * Scene 08: Medium-Voltage (11 kV) Distribution Feeder Corridor toward Town
 */
export function createDistributionFeederV2(mats) {
  const group = new THREE.Group();

  const earth = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 70),
    new THREE.MeshStandardMaterial({ color: 0x4c4a3e, roughness: 0.96 })
  );
  earth.rotation.x = -Math.PI / 2;
  group.add(earth);

  const road = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 70), mats.brushedDarkMetal);
  road.rotation.x = -Math.PI / 2;
  road.position.y = 0.015;
  group.add(road);

  // Repeating Concrete 11 kV Distribution Poles + Crossarms + Triple Conductors
  const spanTips = [];
  for (let pz = 4; pz >= -44; pz -= 9.5) {
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.22, 5.4, 0.22), mats.wornConcrete);
    pole.position.set(-2.3, 2.7, pz);
    pole.castShadow = true;
    group.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.09, 0.11), mats.galvanizedSteel);
    arm.position.set(-2.3, 5.15, pz);
    group.add(arm);

    const tips = [];
    for (const ox of [-0.62, 0, 0.62]) {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.16, 10), mats.hvCeramic);
      pin.position.set(-2.3 + ox, 5.26, pz);
      group.add(pin);
      tips.push(new THREE.Vector3(-2.3 + ox, 5.34, pz));
    }
    spanTips.push(tips);

    // Indian town low-rise homes flanking road with parapet & recessed window bands
    for (const bx of [3.4, -5.8]) {
      const h = 2.6 + (Math.abs(pz + bx) % 2.4);
      const bldg = new THREE.Mesh(
        new RoundedBoxGeometry(2.8, h, 3.2, 2, 0.04),
        bx > 0 ? mats.shopPlaster : mats.wornConcrete
      );
      bldg.position.set(bx, h * 0.5, pz - 2.0);
      group.add(bldg);
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.16, 3.32), mats.titaniumFrame);
      parapet.position.set(bx, h + 0.08, pz - 2.0);
      group.add(parapet);
      const winBand = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.45, 2.2),
        new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xd6b779, emissiveIntensity: 0.35, roughness: 0.25 })
      );
      winBand.position.set(bx + (bx > 0 ? -1.42 : 1.42), h * 0.62, pz - 2.0);
      group.add(winBand);
    }
  }

  const feederStreams = [];
  for (let i = 0; i < spanTips.length - 1; i++) {
    for (let c = 0; c < 3; c++) {
      const p0 = spanTips[i][c];
      const p1 = spanTips[i + 1][c];
      const mid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
      mid.y -= 0.28;
      const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.016, 6, false), mats.brushedDarkMetal));
      const stream = createElectronStreamTube(curve, {
        tubularSegments: 24,
        radius: 0.048,
        speed: 1.25,
        pulseCount: 2.4,
        phaseOffset: (i * 0.21 + c * 0.31) % 1,
        coreColor: 0xffffff,
        streamColor: c === 1 ? 0xfbbf24 : 0x60a5fa,
        edgeColor: c === 1 ? 0xd97706 : 0x1d4ed8,
        intensity: 1.25,
        helixFreq: 64.0,
      });
      group.add(stream.mesh);
      feederStreams.push(stream);
    }
  }

  function animate(p) {
    feederStreams.forEach((es) => es.setTime(p * 6.0));
  }

  return { group, animate };
}

/**
 * Scene 09: Authentic Indian Street Twin-Pole Distribution Transformer (11 kV -> 230 V)
 */
export function createLocalTransformerV2(mats) {
  const group = new THREE.Group();

  const street = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), mats.wornConcrete);
  street.rotation.x = -Math.PI / 2;
  street.receiveShadow = true;
  group.add(street);

  // Twin Concrete H-Poles + Channel Mounting Plinth
  for (const px of [-0.68, 0.68]) {
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.19, 4.8, 0.22), mats.wornConcrete);
    pole.position.set(px, 2.4, 0);
    pole.castShadow = true;
    group.add(pole);
  }
  const channel = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.12, 0.28), mats.galvanizedSteel);
  channel.position.set(0, 1.85, 0);
  group.add(channel);
  const topArm = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.10, 0.14), mats.galvanizedSteel);
  topArm.position.set(0, 3.65, 0);
  group.add(topArm);

  // Oil-Cooled Pole-Mounted Distribution Transformer Unit
  const tank = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.96, 0.62, 3, 0.025), mats.transformerOilGrey);
  tank.position.set(0, 2.38, 0);
  tank.castShadow = true;
  group.add(tank);

  // Cooling Radiator Fins on left/right
  for (const fx of [-0.52, 0.52]) {
    for (let f = -2; f <= 2; f++) {
      const fin = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.78, 0.03, 2, 0.005), mats.transformerOilGrey);
      fin.position.set(fx, 2.38, f * 0.11);
      group.add(fin);
    }
  }
  // Conservator Drum + Silica Breather
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.75, 20), mats.galvanizedSteel);
  drum.rotation.z = Math.PI / 2;
  drum.position.set(-0.08, 3.06, -0.18);
  group.add(drum);

  // 3 Top HV Porcelain Bushings (11 kV) + Front LV Bushings (230V/415V)
  for (const bx of [-0.26, 0, 0.26]) {
    const hv = createBushing(mats, 0.34, 0.034);
    hv.position.set(bx, 2.86, 0.10);
    group.add(hv);
  }
  for (const bx of [-0.22, 0.22]) {
    const lv = createBushing(mats, 0.16, 0.024);
    lv.rotation.x = Math.PI / 2;
    lv.position.set(bx, 2.55, 0.31);
    group.add(lv);
  }

  // Clear Voltage Step-Down Plaque mounted cleanly on H-frame lower crossbeam (y = 1.30)
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 200;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0e1522';
  ctx.fillRect(0, 0, 768, 200);
  ctx.strokeStyle = '#D6B779';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 760, 192);
  ctx.fillStyle = '#D6B779';
  ctx.font = 'bold 23px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LOCAL DISTRIBUTION TRANSFORMER', 384, 52);
  ctx.fillStyle = '#F5F3EE';
  ctx.font = 'bold 40px Arial, sans-serif';
  ctx.fillText('11 kV  →  ~230 V (Single-Phase)', 384, 134);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const board = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.37), new THREE.MeshBasicMaterial({ map: tex }));
  board.position.set(0, 1.46, 0.18);
  group.add(board);

  return { group };
}

/**
 * Scene 10: Household Single-Phase (~230 V) Technical Cutaway Board
 */
export function createHouseholdVoltageV2(mats) {
  const group = new THREE.Group();

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), mats.shopTile);
  floor.rotation.x = -Math.PI / 2;
  group.add(floor);

  const wall = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), mats.shopPlaster);
  wall.position.set(0, 2.5, -0.4);
  group.add(wall);

  const frame = new THREE.Mesh(new RoundedBoxGeometry(1.38, 1.05, 0.05, 4, 0.02), mats.titaniumFrame);
  frame.position.set(0, 1.46, -0.35);
  group.add(frame);

  const canvas = document.createElement('canvas');
  canvas.width = 880;
  canvas.height = 670;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 0.96), new THREE.MeshBasicMaterial({ map: tex }));
  screen.position.set(0, 1.46, -0.322);
  group.add(screen);

  let lastK = -1;
  function update(p = 0) {
    const k = Math.round(p * 24);
    if (k === lastK) return;
    lastK = k;

    ctx.fillStyle = '#0e1522';
    ctx.fillRect(0, 0, 880, 670);
    ctx.fillStyle = '#142238';
    ctx.fillRect(0, 0, 880, 98);
    ctx.fillStyle = '#D6B779';
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RESIDENTIAL SINGLE-PHASE SUPPLY', 440, 58);

    // Big APPROX. 230 VOLTS Hero
    ctx.fillStyle = '#F5F3EE';
    ctx.font = 'bold 78px Arial, sans-serif';
    ctx.fillText('APPROX. 230 VOLTS', 440, 212);
    ctx.fillStyle = '#93C5FD';
    ctx.font = '600 26px Arial, sans-serif';
    ctx.fillText('50 Hz Alternating Current · Standard Household Level', 440, 260);

    // Live (Phase) + Neutral + Earth clear conductor diagram
    const lines = [
      ['PHASE / LIVE (L)', '#EF4444', 360],
      ['NEUTRAL (N)', '#3B82F6', 462],
      ['PROTECTIVE EARTH (E)', '#22C55E', 564],
    ];
    lines.forEach(([lbl, col, y], idx) => {
      ctx.fillStyle = '#172033';
      ctx.beginPath();
      ctx.roundRect(64, y - 34, 752, 68, 12);
      ctx.fill();

      ctx.strokeStyle = col;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(96, y);
      ctx.lineTo(420, y);
      ctx.stroke();

      // Subtle traveling energy dot on Phase & Neutral
      if (idx < 2) {
        const dotX = 96 + ((p * 1.4 + idx * 0.35) % 1) * 324;
        ctx.fillStyle = '#FFE29A';
        ctx.beginPath();
        ctx.arc(dotX, y, 8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.textAlign = 'left';
      ctx.fillStyle = '#F5F3EE';
      ctx.font = 'bold 24px Arial, sans-serif';
      ctx.fillText(lbl, 454, y + 9);
    });

    tex.needsUpdate = true;
  }
  update(0);

  return { group, update };
}

/**
 * Scene 11: Service Line -> Digital Electricity Meter -> MCB Panel -> Home Wiring
 */
export function createMeterPanelV2(mats) {
  const group = new THREE.Group();

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), mats.wornConcrete);
  floor.rotation.x = -Math.PI / 2;
  group.add(floor);

  const wall = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), mats.shopPlaster);
  wall.position.set(0, 2.5, -0.4);
  group.add(wall);

  // Incoming Overhead Service Cable entering top-left conduit
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-1.3, 2.9, 0.2),
    new THREE.Vector3(-0.48, 2.45, -0.22),
    new THREE.Vector3(-0.34, 1.92, -0.34)
  );
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.022, 8, false), mats.mattePolymer));

  // Digital Utility kWh Electricity Meter (left side x = -0.34)
  const meterBody = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.56, 0.12, 3, 0.015), mats.titaniumFrame);
  meterBody.position.set(-0.34, 1.56, -0.33);
  meterBody.castShadow = true;
  group.add(meterBody);

  const mCanvas = document.createElement('canvas');
  mCanvas.width = 400;
  mCanvas.height = 520;
  const mctx = mCanvas.getContext('2d');
  const mTex = new THREE.CanvasTexture(mCanvas);
  mTex.colorSpace = THREE.SRGBColorSpace;
  const mFace = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.48), new THREE.MeshBasicMaterial({ map: mTex }));
  mFace.position.set(-0.34, 1.56, -0.268);
  group.add(mFace);

  // Consumer MCB Distribution Box (right side x = 0.34)
  const mcbBox = new THREE.Mesh(new RoundedBoxGeometry(0.44, 0.52, 0.11, 3, 0.015), mats.galvanizedSteel);
  mcbBox.position.set(0.34, 1.56, -0.33);
  group.add(mcbBox);
  for (let b = 0; b < 4; b++) {
    const sw = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.12, 0.04, 2, 0.005), b === 0 ? mats.electricGlow : mats.champagneBrass);
    sw.position.set(0.22 + b * 0.08, 1.56, -0.26);
    group.add(sw);
  }

  // Conduit Bridge Meter -> MCB -> Home Wiring upward
  const linkPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.36, 10), mats.galvanizedSteel);
  linkPipe.rotation.z = Math.PI / 2;
  linkPipe.position.set(0, 1.56, -0.34);
  const upPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 10), mats.champagneBrass);
  upPipe.position.set(0.34, 2.38, -0.34);
  group.add(linkPipe, upPipe);

  // Clean Labels: SERVICE LINE · METER · HOME WIRING
  const lCanvas = document.createElement('canvas');
  lCanvas.width = 768;
  lCanvas.height = 140;
  const lctx = lCanvas.getContext('2d');
  lctx.fillStyle = '#0e1522';
  lctx.fillRect(0, 0, 768, 140);
  lctx.strokeStyle = '#D6B779';
  lctx.lineWidth = 4;
  lctx.strokeRect(4, 4, 760, 132);
  lctx.fillStyle = '#D6B779';
  lctx.font = 'bold 28px Arial, sans-serif';
  lctx.textAlign = 'center';
  lctx.fillText('SERVICE LINE  →  ENERGY METER  →  HOME WIRING', 384, 82);
  const lTex = new THREE.CanvasTexture(lCanvas);
  lTex.colorSpace = THREE.SRGBColorSpace;
  const labelBoard = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.23), new THREE.MeshBasicMaterial({ map: lTex }));
  labelBoard.position.set(0, 1.02, -0.32);
  group.add(labelBoard);

  let lastTick = -1;
  function update(p = 0) {
    const tick = Math.round(p * 12);
    if (tick === lastTick) return;
    lastTick = tick;

    mctx.fillStyle = '#121a26';
    mctx.fillRect(0, 0, 400, 520);
    mctx.fillStyle = '#1e293b';
    mctx.fillRect(28, 36, 344, 62);
    mctx.fillStyle = '#D6B779';
    mctx.font = 'bold 22px Arial, sans-serif';
    mctx.textAlign = 'center';
    mctx.fillText('DIGITAL ENERGY METER', 200, 75);

    mctx.fillStyle = '#a7f3d0';
    mctx.fillRect(42, 136, 316, 140);
    mctx.fillStyle = '#064e3b';
    mctx.font = 'bold 54px monospace';
    mctx.fillText((482.1 + p * 0.4).toFixed(1), 200, 214);
    mctx.font = 'bold 24px Arial, sans-serif';
    mctx.fillText('kWh · 230V AC', 200, 256);

    mctx.fillStyle = tick % 2 === 0 ? '#22C55E' : '#14532d';
    mctx.beginPath();
    mctx.arc(200, 354, 18, 0, Math.PI * 2);
    mctx.fill();
    mctx.fillStyle = '#9CA3AF';
    mctx.font = '600 20px Arial, sans-serif';
    mctx.fillText('CONSUMPTION PULSE', 200, 412);

    mTex.needsUpdate = true;
  }
  update(0);

  return { group, update };
}

/**
 * Scenes 01 & 12: Indian Home Room with Wall Switch, Circuit Conduit & Glass LED Pendant Bulb
 */
export function createHomeSwitchRoomV2(mats) {
  const group = new THREE.Group();

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), mats.walnutWood);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const wall = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), mats.shopPlaster);
  wall.position.set(0, 2.5, -1.2);
  wall.receiveShadow = true;
  group.add(wall);

  // Side wooden credenza shelf & framed home decor for grounded residential feel
  const credenza = new THREE.Mesh(new RoundedBoxGeometry(1.4, 0.72, 0.45, 3, 0.02), mats.walnutWood);
  credenza.position.set(0.65, 0.36, -0.92);
  group.add(credenza);

  // Wall Modular Switch Plate mounted at [0, 1.32, -1.16]
  const plate = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.28, 0.022, 3, 0.008), mats.champagneBrass);
  plate.position.set(0, 1.32, -1.18);
  group.add(plate);
  const innerPlate = new THREE.Mesh(new RoundedBoxGeometry(0.20, 0.24, 0.026, 2, 0.005), mats.shopPlaster);
  innerPlate.position.set(0, 1.32, -1.175);
  group.add(innerPlate);

  const rockerPivot = new THREE.Group();
  rockerPivot.position.set(0, 1.32, -1.158);
  group.add(rockerPivot);
  const rocker = new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.11, 0.028, 2, 0.004), mats.titaniumFrame);
  rockerPivot.add(rocker);

  // Conduit wire running cleanly up wall to Pendant LED Bulb clearly visible in room frame
  const circuitCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.46, -1.16),
    new THREE.Vector3(0, 2.30, -1.16),
    new THREE.Vector3(0, 2.30, -0.78),
    new THREE.Vector3(0, 2.08, -0.78),
  ]);
  const wireMat = new THREE.MeshStandardMaterial({ color: 0x334155, emissive: 0xd6b779, emissiveIntensity: 0 });
  const circuitTube = new THREE.Mesh(new THREE.TubeGeometry(circuitCurve, 24, 0.015, 8, false), wireMat);
  group.add(circuitTube);

  const conduitElectronStream = createElectronStreamTube(circuitCurve, {
    tubularSegments: 28,
    radius: 0.032,
    speed: 1.75,
    pulseCount: 2.4,
    coreColor: 0xffffff,
    streamColor: 0xf59e0b,
    edgeColor: 0xb45309,
    intensity: 0.0,
    helixFreq: 52.0,
  });
  group.add(conduitElectronStream.mesh);

  const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.12, 20), mats.champagneBrass);
  socket.position.set(0, 2.06, -0.78);
  group.add(socket);

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff8e7,
    emissive: 0xffd27d,
    emissiveIntensity: 0.05,
    roughness: 0.18,
  });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.115, 24, 24), bulbMat);
  bulb.position.set(0, 1.91, -0.78);
  group.add(bulb);

  const roomLight = new THREE.PointLight(0xffdfb0, 0.1, 11, 1.4);
  roomLight.position.set(0, 1.88, -0.60);
  group.add(roomLight);

  function setSwitchState(switchOnAmount = 0, showCircuitGlow = 0) {
    // Tilt rocker ON cleanly with warm tungsten bulb glow (restrained bloom)
    rockerPivot.rotation.x = THREE.MathUtils.lerp(-0.24, 0.24, switchOnAmount);
    bulbMat.emissiveIntensity = 0.04 + switchOnAmount * 1.45;
    roomLight.intensity = 0.15 + switchOnAmount * 5.8;
    wireMat.emissiveIntensity = showCircuitGlow * 0.45;
    conduitElectronStream.setTime(showCircuitGlow * 5.5);
    conduitElectronStream.setIntensity(showCircuitGlow * 1.45);
  }

  return { group, setSwitchState };
}

/**
 * Scene 13: Realistic Electrical Safety Barrier & High-Voltage Warning Bay
 */
export function createElectricalSafetyV2(mats) {
  const group = new THREE.Group();

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), mats.wornConcrete);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Rear Transformer Bay behind safety barrier fence
  const backTank = new THREE.Mesh(new RoundedBoxGeometry(1.4, 1.4, 0.8, 3, 0.03), mats.transformerOilGrey);
  backTank.position.set(0, 0.72, -1.65);
  group.add(backTank);
  for (const bx of [-0.36, 0, 0.36]) {
    const bush = createBushing(mats, 0.42, 0.04);
    bush.position.set(bx, 1.42, -1.65);
    group.add(bush);
  }

  // Yellow-and-Black Safety Barrier Fence in foreground (z = -0.35)
  for (const fx of [-0.85, 0.85]) {
    const post = new THREE.Mesh(new RoundedBoxGeometry(0.08, 1.25, 0.08, 2, 0.01), mats.dangerYellow);
    post.position.set(fx, 0.625, -0.35);
    group.add(post);
  }
  for (const ry of [0.55, 1.15]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.06, 0.06), mats.dangerYellow);
    rail.position.set(0, ry, -0.35);
    group.add(rail);
  }

  // High-Contrast Aluminum DANGER HIGH VOLTAGE Warning Plate mounted cleanly on barrier
  const sCanvas = document.createElement('canvas');
  sCanvas.width = 640;
  sCanvas.height = 420;
  const sctx = sCanvas.getContext('2d');
  sctx.fillStyle = '#EAB308';
  sctx.fillRect(0, 0, 640, 420);
  sctx.fillStyle = '#101216';
  sctx.fillRect(16, 16, 608, 92);
  sctx.fillStyle = '#FACC15';
  sctx.font = 'bold 44px Arial, sans-serif';
  sctx.textAlign = 'center';
  sctx.fillText('DANGER', 320, 78);

  // Crisp lightning bolt triangle icon + clear text
  sctx.strokeStyle = '#101216';
  sctx.lineWidth = 10;
  sctx.beginPath();
  sctx.moveTo(320, 140);
  sctx.lineTo(250, 260);
  sctx.lineTo(390, 260);
  sctx.closePath();
  sctx.stroke();
  sctx.fillStyle = '#101216';
  sctx.beginPath();
  sctx.moveTo(324, 174);
  sctx.lineTo(304, 214);
  sctx.lineTo(322, 214);
  sctx.lineTo(312, 248);
  sctx.lineTo(340, 206);
  sctx.lineTo(322, 206);
  sctx.closePath();
  sctx.fill();

  sctx.fillStyle = '#101216';
  sctx.font = 'bold 42px Arial, sans-serif';
  sctx.fillText('HIGH VOLTAGE', 320, 326);
  sctx.font = '700 26px Arial, sans-serif';
  sctx.fillText('KEEP SAFE CLEARANCE · AUTHORIZED ONLY', 320, 376);

  const sTex = new THREE.CanvasTexture(sCanvas);
  sTex.colorSpace = THREE.SRGBColorSpace;
  const plate = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.56, 0.04, 3, 0.01), mats.titaniumFrame);
  plate.position.set(0, 0.90, -0.31);
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(0.80, 0.51), new THREE.MeshBasicMaterial({ map: sTex }));
  signFace.position.set(0, 0.90, -0.288);
  group.add(plate, signFace);

  return { group };
}
