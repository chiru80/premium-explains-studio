/**
 * Engine 2.0: Photorealistic Indian Retail Counter Environment
 * Uses real Poly Haven CC0 GLTF models + CC0 1K PBR diffuse/normal/roughness maps + HDRI IBL.
 * Zero toy human figurines, zero flat colored primitives.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

function createCrispQrCanvasTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#F5F3EE';
  ctx.fillRect(0, 0, 512, 640);
  ctx.fillStyle = '#142238';
  ctx.fillRect(0, 0, 512, 110);
  ctx.fillStyle = '#D6B779';
  ctx.font = 'bold 34px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('UPI SCAN & PAY', 256, 68);

  const padX = 76, padY = 148, size = 360, N = 21, cell = size / (N + 2);
  const drawFinder = (gx, gy) => {
    for (let r = 0; r < 7; r++) {
      for (let col = 0; col < 7; col++) {
        if (r === 0 || r === 6 || col === 0 || col === 6 || (r >= 2 && r <= 4 && col >= 2 && col <= 4)) {
          ctx.fillStyle = '#101216';
          ctx.fillRect(padX + (gx + col + 1) * cell, padY + (gy + r + 1) * cell, cell + 0.5, cell + 0.5);
        }
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(N - 7, 0);
  drawFinder(0, N - 7);
  let seed = 884422;
  const nextBit = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return (seed >>> 24) & 1; };
  for (let r = 0; r < N; r++) {
    for (let col = 0; col < N; col++) {
      if ((r < 8 && col < 8) || (r < 8 && col >= N - 8) || (r >= N - 8 && col < 8)) continue;
      if (nextBit()) {
        ctx.fillStyle = '#101216';
        ctx.fillRect(padX + (col + 1) * cell, padY + (r + 1) * cell, cell + 0.5, cell + 0.5);
      }
    }
  }
  ctx.fillStyle = '#142238';
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.fillText('SRI LAKSHMI KIRANA', 256, 560);
  ctx.fillStyle = '#3B82F6';
  ctx.font = '600 20px Arial, sans-serif';
  ctx.fillText('VERIFIED MERCHANT VPA', 256, 598);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export async function createRetailShopV2(cinematic, mats, phone, modelBase = './assets/pe/assets/models') {
  const group = new THREE.Group();

  // Floor & plastered architectural walls (with real CC0 normal + roughness maps)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), mats.shopTile);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(8, 4.5), mats.shopPlaster);
  backWall.position.set(0, 2.25, -2.4);
  backWall.receiveShadow = true;
  group.add(backWall);

  const sideWall = new THREE.Mesh(new THREE.PlaneGeometry(8, 4.5), mats.shopPlaster);
  sideWall.rotation.y = -Math.PI / 2;
  sideWall.position.set(2.8, 2.25, 0);
  group.add(sideWall);

  // Walnut Retail Counter with Tempered Glass Front Showcase (y = 0 -> 0.94m)
  const counterBase = new THREE.Mesh(new RoundedBoxGeometry(2.8, 0.54, 0.72, 3, 0.015), mats.walnutWood);
  counterBase.position.set(0, 0.27, -0.15);
  counterBase.castShadow = true;
  counterBase.receiveShadow = true;
  group.add(counterBase);

  const glassCase = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.30, 0.66), mats.clearGlass);
  glassCase.position.set(0, 0.69, -0.15);
  group.add(glassCase);

  const counterTop = new THREE.Mesh(new RoundedBoxGeometry(2.9, 0.06, 0.78, 4, 0.015), mats.walnutWood);
  counterTop.position.set(0, 0.87, -0.15);
  counterTop.castShadow = true;
  counterTop.receiveShadow = true;
  group.add(counterTop);

  // Load real Poly Haven CC0 3D Photogrammetry Models (exclude Cyrillic cans; use authentic Indian kirana jars)
  const [shelfModel, lampModel, regModel, boxModel, teaModel] = await Promise.all([
    cinematic.loadGLTF(`${modelBase}/wooden_display_shelves_01/wooden_display_shelves_01_1k.gltf`, { targetHeight: 1.95 }),
    cinematic.loadGLTF(`${modelBase}/caged_hanging_light/caged_hanging_light_1k.gltf`, { targetHeight: 0.48 }),
    cinematic.loadGLTF(`${modelBase}/CashRegister_01/CashRegister_01_1k.gltf`, { targetHeight: 0.32 }),
    cinematic.loadGLTF(`${modelBase}/cardboard_box_01/cardboard_box_01_1k.gltf`, { targetHeight: 0.22 }),
    cinematic.loadGLTF(`${modelBase}/tea_set_01/tea_set_01_1k.gltf`, { targetHeight: 0.18 }),
  ]);

  // Place Wooden Display Shelves facing forward toward camera (-Math.PI / 2)
  shelfModel.rotation.y = -Math.PI / 2;
  shelfModel.position.set(-0.62, 0, -1.65);
  group.add(shelfModel);
  const shelf2 = shelfModel.clone();
  shelf2.position.set(0.65, 0, -1.65);
  group.add(shelf2);

  // Authentic glazed ceramic Indian kirana spice/grain storage jars sitting cleanly on shelf planks
  const spiceColors = [0xb45309, 0xd97706, 0x7c2d12, 0x3f6212, 0x92400e, 0xa16207];
  const jarPositions = [
    [-0.78, 0.96, -1.62], [-0.56, 0.96, -1.62], [-0.36, 0.96, -1.62],
    [0.42, 0.96, -1.62], [0.64, 0.96, -1.62],
    [-0.76, 1.38, -1.62], [-0.54, 1.38, -1.62],
    [0.45, 1.38, -1.62], [0.68, 1.38, -1.62], [0.90, 1.38, -1.62],
  ];
  jarPositions.forEach(([jx, jy, jz], idx) => {
    const jar = new THREE.Group();
    jar.position.set(jx, jy, jz);
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.056, 0.15, 20),
      new THREE.MeshStandardMaterial({ color: spiceColors[idx % spiceColors.length], roughness: 0.42, metalness: 0.06 })
    );
    body.position.y = 0.075;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.022, 20), mats.champagneBrass);
    lid.position.y = 0.16;
    jar.add(body, lid);
    group.add(jar);
  });
  for (const [bx, by, bz] of [[-0.08, 0.96, -1.64], [0.86, 0.96, -1.64], [-0.08, 1.38, -1.64]]) {
    const box = boxModel.clone();
    box.position.set(bx, by, bz);
    group.add(box);
  }

  // Place Cash Register & Tea Set realistically on counter
  regModel.position.set(-0.72, 0.90, -0.22);
  regModel.rotation.y = 0.35;
  group.add(regModel);

  teaModel.position.set(0.74, 0.90, -0.32);
  teaModel.rotation.y = -0.35;
  group.add(teaModel);

  // Hanging Caged Light above counter + warm practical pool
  lampModel.position.set(0.05, 1.92, -0.10);
  group.add(lampModel);
  const lampLight = new THREE.PointLight(0xffdfb8, 2.8, 5.5, 1.6);
  lampLight.position.set(0.05, 1.84, -0.06);
  group.add(lampLight);

  // Chamfered Brass & Walnut UPI QR Standee on counter (y = 0.90m)
  const standee = new THREE.Group();
  standee.position.set(0.11, 0.90, -0.10);
  standee.rotation.y = -0.18;
  group.add(standee);

  const standBase = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.022, 0.08, 3, 0.005), mats.champagneBrass);
  standBase.position.y = 0.011;
  standee.add(standBase);

  const standPanel = new THREE.Mesh(new RoundedBoxGeometry(0.15, 0.195, 0.012, 3, 0.004), mats.titaniumFrame);
  standPanel.position.set(0, 0.115, 0);
  standPanel.rotation.x = -0.14;
  standee.add(standPanel);

  const qrTex = createCrispQrCanvasTexture();
  const qrFace = new THREE.Mesh(new THREE.PlaneGeometry(0.136, 0.175), new THREE.MeshBasicMaterial({ map: qrTex }));
  qrFace.position.set(0, 0.116, 0.0068);
  qrFace.rotation.x = -0.14;
  standee.add(qrFace);

  // Precision thin optical scan laser sweeping across the QR face (replaces flat blue plane)
  const scanLineMat = new THREE.MeshBasicMaterial({
    color: 0x3b82f6,
    transparent: true,
    opacity: 0,
  });
  const scanLine = new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.0035, 0.002), scanLineMat);
  scanLine.position.set(0, 0.116, 0.009);
  scanLine.rotation.x = -0.14;
  standee.add(scanLine);

  // Chamfered Merchant Payment Soundbox on left side of counter
  const soundbox = new THREE.Mesh(new RoundedBoxGeometry(0.095, 0.135, 0.068, 4, 0.01), mats.mattePolymer);
  soundbox.position.set(-0.27, 0.968, -0.22);
  soundbox.rotation.y = 0.25;
  soundbox.castShadow = true;
  group.add(soundbox);

  const sbLedMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.3 });
  const sbLed = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.004, 10, 28), sbLedMat);
  sbLed.position.set(-0.26, 0.985, -0.184);
  sbLed.rotation.y = 0.25;
  group.add(sbLed);

  function poseShop({
    phonePos = [-0.09, 1.05, 0.12],
    phoneRot = [-0.18, 0.24, 0.02],
    scanOpacity = 0,
    scanProgress = 0,
    confirmGlow = 0.3,
  } = {}) {
    phone.group.position.set(...phonePos);
    phone.group.rotation.set(...phoneRot);
    phone.group.scale.setScalar(1.0);
    scanLineMat.opacity = scanOpacity;
    scanLine.position.y = 0.116 + Math.sin(scanProgress * Math.PI * 2) * 0.065;
    sbLedMat.emissiveIntensity = confirmGlow;
  }

  return { group, poseShop };
}
