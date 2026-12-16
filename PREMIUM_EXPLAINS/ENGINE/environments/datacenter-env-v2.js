/**
 * Engine 2.0: Photorealistic Data Center & NPCI Central Switch Hall
 * Raised glass-and-metal floor, detailed server cabinets with glass doors & LED blades,
 * overhead cable trays, and central fiber routing bay.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

function createRackFrontTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0d1118';
  ctx.fillRect(0, 0, 256, 512);
  for (let y = 16; y < 496; y += 30) {
    ctx.fillStyle = '#18202c';
    ctx.fillRect(14, y, 228, 22);
    ctx.fillStyle = y % 60 === 16 ? '#3B82F6' : '#22C55E';
    ctx.fillRect(24, y + 7, 10, 7);
    ctx.fillStyle = '#D6B779';
    ctx.fillRect(40, y + 7, 6, 7);
    ctx.fillStyle = '#2b3648';
    for (let x = 64; x < 230; x += 10) {
      ctx.fillRect(x, y + 5, 5, 11);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createDataCenterV2(mats) {
  const group = new THREE.Group();

  // Raised data center floor + central glass-covered optical fiber trench
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 18), mats.brushedDarkMetal);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const trenchGlass = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.02, 16), mats.clearGlass);
  trenchGlass.position.set(0, 0.015, -2.5);
  group.add(trenchGlass);

  for (const fx of [-0.18, 0, 0.18]) {
    const fiber = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 15.5, 10),
      fx === 0 ? mats.goldGlow : mats.electricGlow
    );
    fiber.rotation.x = Math.PI / 2;
    fiber.position.set(fx, -0.02, -2.5);
    group.add(fiber);
  }

  // Ceiling + architectural cable ladders + cool linear lights
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(12, 18), mats.mattePolymer);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 3.6;
  group.add(ceiling);

  const rackTex = createRackFrontTexture();
  const rackFaceMat = new THREE.MeshBasicMaterial({ map: rackTex });

  for (const sx of [-1.14, 1.14]) {
    for (let z = 1.8; z >= -9.0; z -= 1.35) {
      const cab = new THREE.Mesh(new RoundedBoxGeometry(0.72, 2.35, 1.05, 3, 0.02), mats.titaniumFrame);
      cab.position.set(sx, 1.175, z);
      cab.castShadow = true;
      group.add(cab);

      const face = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 2.15), rackFaceMat);
      face.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
      face.position.set(sx + (sx < 0 ? 0.368 : -0.368), 1.175, z);
      group.add(face);

      const door = new THREE.Mesh(new THREE.BoxGeometry(0.015, 2.2, 0.94), mats.screenCoverGlass);
      door.position.set(sx + (sx < 0 ? 0.385 : -0.385), 1.175, z);
      group.add(door);
    }
  }

  // Overhead LED light panels down aisle
  for (let z = 1.5; z >= -8.5; z -= 2.2) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.04, 0.12), mats.electricGlow);
    strip.position.set(0, 3.48, z);
    group.add(strip);
  }

  // Central NPCI Switch Routing Rack (architectural server bay at z = -4.6)
  const npciBay = new THREE.Group();
  npciBay.position.set(0, 0, -4.6);
  group.add(npciBay);

  const plinth = new THREE.Mesh(new RoundedBoxGeometry(1.36, 0.14, 1.24, 3, 0.02), mats.champagneBrass);
  plinth.position.y = 0.07;
  npciBay.add(plinth);

  const coreTower = new THREE.Mesh(new RoundedBoxGeometry(1.06, 2.18, 0.88, 3, 0.025), mats.titaniumFrame);
  coreTower.position.y = 1.23;
  coreTower.castShadow = true;
  npciBay.add(coreTower);

  // Brass architectural frame trims around NPCI core bay
  for (const px of [-0.54, 0.54]) {
    const post = new THREE.Mesh(new RoundedBoxGeometry(0.045, 2.22, 0.92, 2, 0.01), mats.champagneBrass);
    post.position.set(px, 1.24, 0);
    npciBay.add(post);
  }

  // NPCI Live Switch Routing Display on front face (PSP -> NPCI Switch [with VPA Resolution] -> Payer's Bank -> Beneficiary's Bank)
  const swCanvas = document.createElement('canvas');
  swCanvas.width = 512;
  swCanvas.height = 640;
  const swCtx = swCanvas.getContext('2d');
  const swTex = new THREE.CanvasTexture(swCanvas);
  swTex.colorSpace = THREE.SRGBColorSpace;

  let lastRouteKey = '';
  function setRouteStage(activeStep = 1) {
    if (lastRouteKey === String(activeStep)) return;
    lastRouteKey = String(activeStep);

    swCtx.fillStyle = '#0c1320';
    swCtx.fillRect(0, 0, 512, 640);
    swCtx.fillStyle = '#142238';
    swCtx.fillRect(0, 0, 512, 86);
    swCtx.fillStyle = '#D6B779';
    swCtx.font = 'bold 28px Arial, sans-serif';
    swCtx.textAlign = 'center';
    swCtx.fillText('NPCI UPI SWITCH', 256, 44);
    swCtx.fillStyle = '#93C5FD';
    swCtx.font = '600 18px Arial, sans-serif';
    swCtx.fillText('REAL-TIME PAYMENT ROUTING', 256, 72);

    const hops = [
      ['UPI APP / PSP', '#3B82F6', 112, ''],
      ['NPCI UPI SWITCH', '#D6B779', 238, 'Supporting: VPA Resolution'],
      ["PAYER'S BANK", '#60A5FA', 392, ''],
      ["BENEFICIARY'S BANK", '#22C55E', 518, ''],
    ];

    // Connecting arrows down center spine
    for (let i = 0; i < hops.length - 1; i++) {
      const yTop = hops[i][2] + (hops[i][3] ? 104 : 74);
      const yBot = hops[i + 1][2] - 4;
      const lit = i < activeStep;
      swCtx.strokeStyle = lit ? '#D6B779' : '#334155';
      swCtx.lineWidth = lit ? 5 : 3;
      swCtx.beginPath();
      swCtx.moveTo(256, yTop);
      swCtx.lineTo(256, yBot);
      swCtx.stroke();
      swCtx.fillStyle = lit ? '#D6B779' : '#475569';
      swCtx.beginPath();
      swCtx.moveTo(256, yBot + 4);
      swCtx.lineTo(247, yBot - 10);
      swCtx.lineTo(265, yBot - 10);
      swCtx.closePath();
      swCtx.fill();
    }

    hops.forEach(([label, col, y, sub], idx) => {
      const h = sub ? 102 : 74;
      const isCur = idx === activeStep;
      const isDone = idx < activeStep;
      swCtx.fillStyle = isCur ? 'rgba(214, 183, 121, 0.16)' : (isDone ? '#142238' : '#101827');
      swCtx.strokeStyle = isCur ? '#FFE29A' : (isDone ? col : '#334155');
      swCtx.lineWidth = isCur ? 4 : 2.5;
      swCtx.beginPath();
      swCtx.roundRect(54, y, 404, h, 14);
      swCtx.fill();
      swCtx.stroke();

      swCtx.fillStyle = isCur || isDone ? '#F5F3EE' : '#9CA3AF';
      swCtx.font = 'bold 24px Arial, sans-serif';
      swCtx.fillText(label, 256, y + (sub ? 42 : 46));

      if (sub) {
        swCtx.fillStyle = 'rgba(59, 130, 246, 0.22)';
        swCtx.beginPath();
        swCtx.roundRect(96, y + 56, 320, 32, 16);
        swCtx.fill();
        swCtx.fillStyle = '#93C5FD';
        swCtx.font = '600 17px Arial, sans-serif';
        swCtx.fillText(sub, 256, y + 78);
      }
    });

    swTex.needsUpdate = true;
  }
  setRouteStage(1);
  const swScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.08), new THREE.MeshBasicMaterial({ map: swTex }));
  swScreen.position.set(0, 1.48, 0.445);
  npciBay.add(swScreen);

  // Lower optical fiber patch bay blades below telemetry screen
  const patchPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.72), rackFaceMat);
  patchPlate.position.set(0, 0.56, 0.445);
  npciBay.add(patchPlate);

  // Subtle brass optical ring mounted flush at switch crown (no floating hoop)
  const busRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.014, 12, 32), mats.champagneBrass);
  busRing.position.set(0, 2.24, 0.46);
  npciBay.add(busRing);

  // Moving optical packet pulse along floor trench
  const packet = new THREE.Mesh(new THREE.SphereGeometry(0.065, 20, 20), mats.goldGlow);
  packet.position.set(0, 0.08, 1.5);
  group.add(packet);

  // Far Beneficiary Bank Gateway Rack at z = -10.2 (visual destination for outbound route)
  const exitGateway = new THREE.Mesh(new RoundedBoxGeometry(1.12, 2.24, 0.92, 3, 0.025), mats.titaniumFrame);
  exitGateway.position.set(0, 1.12, -10.2);
  group.add(exitGateway);
  const exitStrip = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.08, 0.03), mats.successGlow);
  exitStrip.position.set(0, 1.92, -9.73);
  group.add(exitStrip);
  const exitFace = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.55), rackFaceMat);
  exitFace.position.set(0, 0.96, -9.73);
  group.add(exitFace);

  const aisleLight = new THREE.PointLight(0x93c5fd, 3.8, 10.0, 1.5);
  aisleLight.position.set(0, 2.8, -2.0);
  group.add(aisleLight);
  const rearLight = new THREE.PointLight(0x86efac, 3.2, 8.0, 1.5);
  rearLight.position.set(0, 2.6, -7.8);
  group.add(rearLight);

  return { group, packet, busRing, setRouteStage };
}
