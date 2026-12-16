/**
 * Engine 2.0: RBI Institutional Clearing Chamber & Hardware Security Module (HSM) Vault
 * Features explanatory Multilateral Net Settlement diagram screen + marble architectural columns.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function createRbiClearingHallV2(mats) {
  const group = new THREE.Group();

  // Polished veined marble rotunda floor
  const floor = new THREE.Mesh(new THREE.CircleGeometry(6.5, 48), mats.bankMarble);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const rotundaWall = new THREE.Mesh(
    new THREE.CylinderGeometry(6.5, 6.5, 5.2, 36, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x202b3d, side: THREE.BackSide, roughness: 0.72 })
  );
  rotundaWall.position.y = 2.6;
  group.add(rotundaWall);

  // 8 Architectural Marble Pillars
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.22;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.8, 20), mats.bankMarble);
    col.position.set(Math.cos(a) * 4.4, 2.4, Math.sin(a) * 4.4);
    col.castShadow = true;
    group.add(col);
  }

  // Walnut & Brass Institutional Clearing Desk
  const desk = new THREE.Mesh(new RoundedBoxGeometry(2.1, 0.85, 1.0, 4, 0.02), mats.walnutWood);
  desk.position.set(0, 0.425, 0);
  desk.castShadow = true;
  group.add(desk);
  const trim = new THREE.Mesh(new RoundedBoxGeometry(2.14, 0.04, 1.04, 2, 0.01), mats.champagneBrass);
  trim.position.set(0, 0.85, 0);
  group.add(trim);

  // Explanatory Multilateral Settlement Display Board (portrait-balanced for 9:16 framing)
  const boardFrame = new THREE.Mesh(new RoundedBoxGeometry(1.16, 0.96, 0.05, 4, 0.02), mats.titaniumFrame);
  boardFrame.position.set(0, 1.44, -0.15);
  group.add(boardFrame);

  const canvas = document.createElement('canvas');
  canvas.width = 880;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const boardScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.86), new THREE.MeshBasicMaterial({ map: tex }));
  boardScreen.position.set(0, 1.44, -0.122);
  group.add(boardScreen);

  let lastKey = '';
  function drawSettlementDiagram(progress = 0) {
    const key = Math.round(progress * 24);
    if (key === lastKey) return;
    lastKey = key;

    ctx.fillStyle = '#101622';
    ctx.fillRect(0, 0, 880, 720);

    // Header
    ctx.fillStyle = '#142238';
    ctx.fillRect(0, 0, 880, 96);
    ctx.fillStyle = '#D6B779';
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CLEARING & INTERBANK SETTLEMENT', 440, 44);
    ctx.fillStyle = '#9CA3AF';
    ctx.font = '600 18px Arial, sans-serif';
    ctx.fillText('USER CONFIRMATION vs INTERBANK SETTLEMENT', 440, 74);

    // Stage 1: Instant Customer & Merchant Confirmation
    ctx.fillStyle = 'rgba(34, 197, 94, 0.14)';
    ctx.strokeStyle = '#22C55E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(48, 128, 784, 192, 18);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#22C55E';
    ctx.font = 'bold 22px Arial, sans-serif';
    ctx.fillText('STAGE 1 · CUSTOMER CONFIRMATION (INSTANT)', 76, 174);
    ctx.fillStyle = '#F5F3EE';
    ctx.font = '600 28px Arial, sans-serif';
    ctx.fillText('Payer ₹100 ✓ Paid', 76, 232);
    ctx.fillStyle = '#86EFAC';
    ctx.fillText('⇄  Merchant ₹100 ✓ Received', 76, 282);

    // Stage 2: NPCI Net Settlement using participating banks' RBI Settlement Accounts
    ctx.fillStyle = 'rgba(59, 130, 246, 0.14)';
    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(48, 348, 784, 326, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#60A5FA';
    ctx.font = 'bold 22px Arial, sans-serif';
    ctx.fillText('STAGE 2 · INTERBANK NET SETTLEMENT', 76, 396);
    ctx.fillStyle = '#D6B779';
    ctx.font = '600 21px Arial, sans-serif';
    ctx.fillText('NPCI (Clearing & Settlement Agency) Netting', 76, 434);

    // Clear visual flow between Participating Banks' RBI Settlement Accounts
    const p = Math.min(1, progress * 1.15);
    ctx.fillStyle = '#131d2e';
    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(76, 466, 300, 124, 14);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#D6B779';
    ctx.beginPath();
    ctx.roundRect(504, 466, 300, 124, 14);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#F5F3EE';
    ctx.font = 'bold 21px Arial, sans-serif';
    ctx.fillText("PAYER BANK A/C", 226, 514);
    ctx.fillStyle = '#93C5FD';
    ctx.font = '600 19px Arial, sans-serif';
    ctx.fillText("at RBI Settlement", 226, 548);

    ctx.fillStyle = '#F5F3EE';
    ctx.font = 'bold 21px Arial, sans-serif';
    ctx.fillText("MERCHANT BANK A/C", 654, 514);
    ctx.fillStyle = '#D6B779';
    ctx.font = '600 19px Arial, sans-serif';
    ctx.fillText("at RBI Settlement", 654, 548);

    // Animated Settlement Transfer Pill between RBI Bank Accounts
    ctx.strokeStyle = '#D6B779';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(384, 528);
    ctx.lineTo(496, 528);
    ctx.stroke();
    const dotX = 390 + 100 * p;
    ctx.fillStyle = '#FFE29A';
    ctx.beginPath();
    ctx.arc(dotX, 528, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#9CA3AF';
    ctx.font = '600 18px Arial, sans-serif';
    ctx.fillText('Participating banks settle net balances at RBI', 440, 642);

    tex.needsUpdate = true;
  }

  drawSettlementDiagram(0);
  const hallLight = new THREE.PointLight(0xfff1d6, 5.5, 10, 1.4);
  hallLight.position.set(0, 3.6, 1.5);
  group.add(hallLight);

  return { group, drawSettlementDiagram };
}

export function createSecurityVaultV2(mats) {
  const group = new THREE.Group();

  const floor = new THREE.Mesh(new THREE.CircleGeometry(5.5, 48), mats.bankMarble);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(5.5, 5.5, 4.8, 32, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x151e2c, side: THREE.BackSide, roughness: 0.72 })
  );
  wall.position.y = 2.4;
  group.add(wall);

  const plinth = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.82, 0.85, 4, 0.02), mats.walnutWood);
  plinth.position.y = 0.41;
  group.add(plinth);

  // Realistic Hardware Security Vault Lock & Encrypted Key Module (replaces flat floating shield)
  const hsmUnit = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.62, 0.42, 4, 0.025), mats.titaniumFrame);
  hsmUnit.position.y = 1.14;
  hsmUnit.castShadow = true;
  group.add(hsmUnit);

  const brassFrame = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.54, 0.03, 3, 0.01), mats.champagneBrass);
  brassFrame.position.set(0, 1.14, 0.205);
  group.add(brassFrame);

  const coreFace = new THREE.Mesh(
    new RoundedBoxGeometry(0.62, 0.48, 0.032, 3, 0.01),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.78, roughness: 0.32 })
  );
  coreFace.position.set(0, 1.14, 0.212);
  group.add(coreFace);

  const shieldPivot = new THREE.Group();
  shieldPivot.position.set(0, 1.14, 0.235);
  group.add(shieldPivot);

  // Machined concentric vault locking dial + armored padlock core + corner security bolts
  const outerDial = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.175, 0.032, 40), mats.champagneBrass);
  outerDial.rotation.x = Math.PI / 2;
  const innerDial = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.132, 0.038, 36), mats.brushedDarkMetal);
  innerDial.rotation.x = Math.PI / 2;
  const dialRing = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.008, 12, 36), mats.champagneBrass);
  dialRing.position.z = 0.02;

  const lockBody = new THREE.Mesh(new RoundedBoxGeometry(0.095, 0.08, 0.035, 3, 0.008), mats.champagneBrass);
  lockBody.position.set(0, -0.018, 0.024);
  const lockShackle = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 12, 24, Math.PI), mats.champagneBrass);
  lockShackle.position.set(0, 0.022, 0.024);
  shieldPivot.add(outerDial, innerDial, dialRing, lockBody, lockShackle);

  // Corner vault rivets & optical security seal LEDs
  for (const rx of [-0.26, 0.26]) {
    for (const ry of [0.95, 1.33]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.022, 12), mats.champagneBrass);
      bolt.rotation.x = Math.PI / 2;
      bolt.position.set(rx, ry, 0.228);
      group.add(bolt);
    }
  }
  for (let i = 0; i < 3; i++) {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.014, 0.02), i === 0 ? mats.successGlow : mats.champagneBrass);
    led.position.set(-0.045 + i * 0.045, 1.35, 0.228);
    group.add(led);
  }

  const keyLight = new THREE.PointLight(0xffffff, 4.5, 8, 1.4);
  keyLight.position.set(1.2, 2.5, 2.2);
  group.add(keyLight);

  return { group, shieldPivot };
}
