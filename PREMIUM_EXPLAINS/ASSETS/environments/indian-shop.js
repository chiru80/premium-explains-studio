/**
 * Detailed 3D Indian Kirana & General Retail Store Environment
 * Includes tile floor, plaster walls, shop signage, glass display counter, stocked shelves,
 * warm practical lighting, articulated Merchant & Customer, QR Standee & Soundbox.
 */
import { createPerson } from '../people/stylized-human.js';
import { createMerchantSoundbox, createQrStandee } from '../banking/qr-standee.js';

export function createIndianShop(THREE, mats, textures, phone) {
  const group = new THREE.Group();

  // Ceramic tile floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), mats.shopTileFloor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // Back & side plaster walls (warm cream—eliminates pitch-black void!)
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.2), mats.paintedPlaster);
  backWall.position.set(0, 2.6, -3.2);
  backWall.receiveShadow = true;
  group.add(backWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(9, 5.2), mats.paintedPlaster);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(4.5, 2.6, 0.8);
  group.add(rightWall);

  // Left storefront glass doorway letting daylight into the shop
  const leftWallUpper = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.4, 9), mats.paintedPlaster);
  leftWallUpper.position.set(-4.2, 4.5, 0.8);
  group.add(leftWallUpper);

  const daylightGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(6.5, 3.8),
    new THREE.MeshBasicMaterial({ color: 0xffe8c8 })
  );
  daylightGlow.rotation.y = Math.PI / 2;
  daylightGlow.position.set(-4.35, 1.9, 1.0);
  group.add(daylightGlow);

  // Ceiling + recessed shop tube lights
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), mats.paintedPlaster);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 4.6;
  group.add(ceiling);

  const tubeFixture = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.08, 0.14),
    new THREE.MeshBasicMaterial({ color: 0xfff8ed })
  );
  tubeFixture.position.set(0, 4.48, -1.2);
  group.add(tubeFixture);

  // Shop Signboard on back wall
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.88, 0.08),
    new THREE.MeshBasicMaterial({ map: textures.shopSign })
  );
  signBoard.position.set(0, 3.65, -3.12);
  group.add(signBoard);

  // Stocked Back-Wall Retail Shelves (3 levels, colorful realistic jars/packets)
  const jarColors = [0xc94a38, 0x2a7b4c, 0xd69e2e, 0x2b6cb0, 0x9c4221, 0xe2e8f0];
  const jarMats = jarColors.map((hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.35, metalness: 0.12 }));

  for (let row = 0; row < 3; row++) {
    const sy = 1.15 + row * 0.72;
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.06, 0.45), mats.hardwoodTeak);
    shelf.position.set(0, sy, -2.92);
    shelf.castShadow = true;
    shelf.receiveShadow = true;
    group.add(shelf);

    for (let col = -5; col <= 5; col++) {
      const idx = Math.abs(row * 7 + col) % jarMats.length;
      const isBox = (row + col) % 3 === 0;
      const item = isBox
        ? new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.38, 0.24), jarMats[idx])
        : new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.40, 14), jarMats[idx]);
      item.position.set(col * 0.46, sy + 0.22, -2.9);
      item.castShadow = true;
      group.add(item);

      // Metallic jar lid
      if (!isBox) {
        const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.04, 14), mats.chrome);
        lid.position.set(col * 0.46, sy + 0.43, -2.9);
        group.add(lid);
      }
    }
  }

  // Main Wooden + Glass Front Kirana Counter (y = 0 -> 1.02)
  const counterLower = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.54, 0.92), mats.hardwoodTeak);
  counterLower.position.set(0, 0.27, -0.35);
  counterLower.castShadow = true;
  counterLower.receiveShadow = true;
  group.add(counterLower);

  // Glass display compartment in upper counter
  const counterGlass = new THREE.Mesh(new THREE.BoxGeometry(4.32, 0.38, 0.84), mats.architecturalGlass);
  counterGlass.position.set(0, 0.73, -0.35);
  group.add(counterGlass);

  // Snacks/packets visible inside glass counter
  for (let i = -4; i <= 4; i++) {
    const pkt = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.18, 0.28),
      jarMats[Math.abs(i * 3) % jarMats.length]
    );
    pkt.position.set(i * 0.44, 0.65, -0.35);
    group.add(pkt);
  }

  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(4.55, 0.08, 1.05), mats.hardwoodTeak);
  counterTop.position.set(0, 0.96, -0.35);
  counterTop.castShadow = true;
  counterTop.receiveShadow = true;
  group.add(counterTop);

  // Practical Pendant Lamp over counter
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.6, 8), mats.darkChassis);
  cord.position.set(0.2, 3.8, -0.35);
  group.add(cord);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.25, 24, 1, true), mats.brushedBrass);
  shade.position.set(0.2, 3.05, -0.35);
  group.add(shade);

  const counterLight = new THREE.PointLight(0xffdfb0, 8.5, 9, 1.5);
  counterLight.position.set(0.2, 2.8, -0.2);
  group.add(counterLight);

  // Countertop Props: QR Standee, Soundbox, Ledger Book
  const qrStandee = createQrStandee(THREE, mats, textures.qrStand);
  qrStandee.position.set(0.38, 1.0, -0.18);
  qrStandee.rotation.y = -0.22;
  group.add(qrStandee);

  const soundbox = createMerchantSoundbox(THREE, mats);
  soundbox.group.position.set(-0.62, 1.0, -0.26);
  soundbox.group.rotation.y = 0.22;
  group.add(soundbox.group);

  const ledgerBook = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.035, 0.48), mats.fabricNavy);
  ledgerBook.position.set(1.18, 1.02, -0.42);
  ledgerBook.rotation.y = 0.14;
  group.add(ledgerBook);

  // Articulated Merchant standing behind counter (z = -1.38)
  const merchant = createPerson(THREE, mats, {
    shirtMat: mats.fabricNavy,
    pantsMat: mats.darkChassis,
    skinMat: mats.warmSkinMerchant,
    scale: 1.0,
  });
  merchant.root.position.set(-0.12, 0, -1.38);
  merchant.leftArm.shoulderPivot.rotation.x = -0.35;
  merchant.leftArm.elbowPivot.rotation.x = -0.5;
  merchant.rightArm.shoulderPivot.rotation.x = -0.45;
  merchant.rightArm.elbowPivot.rotation.x = -0.6;
  group.add(merchant.root);

  // Articulated Customer standing in front of counter holding Hero Smartphone cleanly from behind/side
  const customer = createPerson(THREE, mats, {
    shirtMat: mats.fabricSaffron,
    pantsMat: mats.fabricNavy,
    skinMat: mats.warmSkinCustomer,
    scale: 0.98,
  });
  customer.root.position.set(-0.34, 0, 0.72);
  customer.root.rotation.y = Math.PI - 0.14;
  customer.rightArm.shoulderPivot.rotation.x = -0.95;
  customer.rightArm.shoulderPivot.rotation.z = -0.16;
  customer.rightArm.elbowPivot.rotation.x = -0.62;
  customer.leftArm.shoulderPivot.rotation.x = -0.28;
  customer.leftArm.elbowPivot.rotation.x = -0.35;
  group.add(customer.root);

  // Scan beam between phone & QR standee
  const scanBeamMat = new THREE.MeshBasicMaterial({
    color: 0x3b82f6,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const scanBeam = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.72), scanBeamMat);
  scanBeam.position.set(0.18, 1.28, 0.08);
  scanBeam.rotation.x = -1.1;
  scanBeam.rotation.z = -0.2;
  group.add(scanBeam);

  // Helper to attach/pose Hero Phone in shop at realistic human hand scale
  function poseShop({
    scanBeamOpacity = 0,
    confirmPulse = 0,
    phonePos = [-0.04, 1.34, 0.24],
    phoneRot = [-0.28, 0.18, 0],
    phoneScale = 0.22,
  } = {}) {
    phone.group.position.set(...phonePos);
    phone.group.rotation.set(...phoneRot);
    phone.group.scale.setScalar(phoneScale);
    scanBeamMat.opacity = scanBeamOpacity;
    soundbox.setConfirmed(confirmPulse);
  }

  return { group, merchant, customer, soundbox, qrStandee, poseShop };
}
