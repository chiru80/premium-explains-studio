/**
 * Engine 2.0: Photorealistic Bank Branch & Core Ledger Workstation
 * Uses real CC0 marble/plaster PBR textures + Poly Haven classic_laptop & security_camera_01.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export async function createBankBranchV2(cinematic, mats, {
  bankName = "PAYER'S BANK",
  role = 'payer',
  accentHex = '#3B82F6',
  initialBalance = 12500,
  modelBase = './assets/pe/assets/models',
} = {}) {
  const group = new THREE.Group();
  const isBenef = role === 'beneficiary';

  // Floor & architectural wall (distinct slate-steel vault vs warm commercial branch)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), isBenef ? mats.bankMarble : mats.brushedDarkMetal);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const wallMat = isBenef
    ? mats.shopPlaster
    : new THREE.MeshStandardMaterial({ color: 0x1c2738, roughness: 0.78, metalness: 0.12 });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(10, 5.0), wallMat);
  backWall.position.set(0, 2.5, -3.2);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Architectural columns (steel-slate vs veined marble)
  for (const px of [-2.2, 2.2]) {
    for (const pz of [-2.4, 0.2]) {
      const col = new THREE.Mesh(
        new RoundedBoxGeometry(0.42, 4.4, 0.42, 3, 0.02),
        isBenef ? mats.bankMarble : mats.titaniumFrame
      );
      col.position.set(px, 2.2, pz);
      col.castShadow = true;
      group.add(col);
    }
  }

  // Distinct Rear Architectural Backdrop: Steel Vault Door (Payer Bank) vs Champagne Brass Archway & Merchant Desk Credenza (Beneficiary Bank)
  const vaultWheel = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.035, 14, 36), mats.champagneBrass);
  if (!isBenef) {
    const vaultDoor = new THREE.Mesh(new RoundedBoxGeometry(1.7, 2.2, 0.18, 4, 0.03), mats.brushedDarkMetal);
    vaultDoor.position.set(0, 1.1, -3.12);
    group.add(vaultDoor);
    vaultWheel.position.set(0, 1.15, -3.0);
    group.add(vaultWheel);
  } else {
    const marblePanel = new THREE.Mesh(new RoundedBoxGeometry(2.3, 2.35, 0.12, 4, 0.02), mats.bankMarble);
    marblePanel.position.set(0, 1.18, -3.14);
    group.add(marblePanel);
    const brassArch = new THREE.Mesh(new RoundedBoxGeometry(2.38, 0.08, 0.16, 2, 0.01), mats.champagneBrass);
    brassArch.position.set(0, 2.38, -3.12);
    group.add(brassArch);
    const emeraldBar = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.04, 0.04), mats.successGlow);
    emeraldBar.position.set(0, 1.98, -3.04);
    group.add(emeraldBar);
  }

  // Teller Desk (walnut for Payer Bank vs light marble-topped brass for Beneficiary Bank)
  const desk = new THREE.Mesh(
    new RoundedBoxGeometry(1.9, 0.06, 0.92, 4, 0.015),
    isBenef ? mats.bankMarble : mats.walnutWood
  );
  desk.position.set(0, 0.78, -0.2);
  desk.castShadow = true;
  desk.receiveShadow = true;
  group.add(desk);

  const deskBase = new THREE.Mesh(
    new RoundedBoxGeometry(1.75, 0.76, 0.80, 3, 0.02),
    isBenef ? mats.walnutWood : mats.bankMarble
  );
  deskBase.position.set(0, 0.38, -0.2);
  group.add(deskBase);

  // Low beveled counter trim (avoids blurring/obstructing ledger monitor sightline)
  const counterRail = new THREE.Mesh(new RoundedBoxGeometry(1.85, 0.05, 0.04, 2, 0.01), mats.champagneBrass);
  counterRail.position.set(0, 0.835, 0.24);
  group.add(counterRail);

  // Poly Haven CC0 Models: mirrored arrangement for distinct Beneficiary Branch framing
  const [laptop, cam] = await Promise.all([
    cinematic.loadGLTF(`${modelBase}/classic_laptop/classic_laptop_1k.gltf`, { targetHeight: 0.28 }),
    cinematic.loadGLTF(`${modelBase}/security_camera_01/security_camera_01_1k.gltf`, { targetHeight: 0.22 }),
  ]);
  laptop.position.set(isBenef ? 0.62 : -0.56, 0.81, -0.14);
  laptop.rotation.y = isBenef ? -0.35 : 0.25;
  group.add(laptop);

  cam.position.set(isBenef ? -1.95 : 1.95, 2.75, -2.15);
  cam.rotation.y = isBenef ? 0.7 : -0.7;
  group.add(cam);

  // Chamfered Core Banking Monitor on desk (shifted slightly left/right per branch)
  const monX = isBenef ? -0.10 : 0.10;
  const bezel = new THREE.Mesh(new RoundedBoxGeometry(0.82, 0.68, 0.04, 4, 0.015), mats.titaniumFrame);
  bezel.position.set(monX, 1.25, -0.26);
  bezel.castShadow = true;
  group.add(bezel);
  const standNeck = new THREE.Mesh(new RoundedBoxGeometry(0.10, 0.28, 0.06, 2, 0.01), mats.titaniumFrame);
  standNeck.position.set(monX, 0.92, -0.28);
  group.add(standNeck);

  const canvas = document.createElement('canvas');
  canvas.width = 760;
  canvas.height = 620;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.62), new THREE.MeshBasicMaterial({ map: tex }));
  screen.position.set(monX, 1.25, -0.238);
  group.add(screen);

  const screenGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.77, 0.63), mats.screenCoverGlass);
  screenGlass.position.set(monX, 1.25, -0.235);
  group.add(screenGlass);

  let lastKey = '';
  function drawTerminal({ status = 'READY', amountDelta = 0, progress = 0 } = {}) {
    const key = `${status}:${amountDelta}:${Math.round(progress * 24)}`;
    if (key === lastKey) return;
    lastKey = key;

    ctx.fillStyle = '#0e1522';
    ctx.fillRect(0, 0, 760, 620);
    ctx.fillStyle = '#182438';
    ctx.fillRect(0, 0, 760, 92);
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 88, 760, 4);

    ctx.fillStyle = '#F5F3EE';
    ctx.font = 'bold 28px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(bankName, 36, 56);
    ctx.fillStyle = '#D6B779';
    ctx.textAlign = 'right';
    ctx.font = '600 20px Arial, sans-serif';
    ctx.fillText('CORE LEDGER', 724, 56);

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(36, 122, 688, 118);
    ctx.fillStyle = '#9CA3AF';
    ctx.font = '600 20px Arial, sans-serif';
    ctx.fillText('TRANSACTION STATUS', 58, 162);
    ctx.fillStyle = status.includes('CREDIT') || status.includes('VERIFIED') ? '#22C55E' : '#F5F3EE';
    ctx.font = 'bold 32px Arial, sans-serif';
    ctx.fillText(status, 58, 212);

    const bal = Math.round(initialBalance + amountDelta * progress);
    ctx.fillStyle = '#9CA3AF';
    ctx.font = '600 22px Arial, sans-serif';
    ctx.fillText('ACCOUNT BALANCE', 38, 304);
    ctx.fillStyle = '#F5F3EE';
    ctx.font = 'bold 74px Arial, sans-serif';
    ctx.fillText(`₹${bal.toLocaleString('en-IN')}`, 38, 396);

    if (amountDelta !== 0) {
      const sign = amountDelta < 0 ? '-' : '+';
      ctx.fillStyle = amountDelta < 0 ? '#F59E0B' : '#22C55E';
      ctx.textAlign = 'left';
      ctx.font = 'bold 46px Arial, sans-serif';
      ctx.fillText(`${sign} ₹${Math.round(Math.abs(amountDelta) * progress)}`, 40, 466);
    }

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(38, 524, 684, 24);
    ctx.fillStyle = amountDelta < 0 ? '#F59E0B' : (amountDelta > 0 ? '#22C55E' : accentHex);
    ctx.fillRect(38, 524, Math.round(684 * progress), 24);
    tex.needsUpdate = true;
  }

  drawTerminal({ status: 'STANDBY', amountDelta: 0, progress: 0 });
  const branchLight = new THREE.PointLight(0xfff5e4, 4.2, 8.0, 1.5);
  branchLight.position.set(0, 2.6, 0.3);
  group.add(branchLight);

  return { group, drawTerminal, vaultWheel };
}
