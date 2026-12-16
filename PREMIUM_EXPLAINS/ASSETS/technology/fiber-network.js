/**
 * Detailed Hardware Security Module (HSM) & Layered Cryptographic Security Pedestal
 * Replaces abstract dark blobs with clean illuminated architectural security geometry.
 */
export function createSecurityPedestal(THREE, mats) {
  const group = new THREE.Group();

  // Well-lit studio floor + backdrop wall
  const floor = new THREE.Mesh(new THREE.CircleGeometry(7.5, 48), mats.polishedMarble);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(7.5, 7.5, 6.2, 32, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x162234, side: THREE.BackSide, roughness: 0.7 })
  );
  wall.position.y = 3.1;
  group.add(wall);

  // Pedestal base
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 0.95, 24), mats.anodizedMetal);
  ped.position.y = 0.475;
  group.add(ped);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.035, 12, 36), mats.brushedBrass);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.95;
  group.add(collar);

  // 3D Layered Shield (Brushed Brass frame + Electric Blue core + Glass face)
  const shieldPivot = new THREE.Group();
  shieldPivot.position.y = 2.05;
  group.add(shieldPivot);

  const shieldShape = new THREE.Shape();
  shieldShape.moveTo(0, 0.85);
  shieldShape.lineTo(0.68, 0.56);
  shieldShape.lineTo(0.56, -0.35);
  shieldShape.lineTo(0, -0.88);
  shieldShape.lineTo(-0.56, -0.35);
  shieldShape.lineTo(-0.68, 0.56);
  shieldShape.closePath();

  const extrude = new THREE.ExtrudeGeometry(shieldShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: 0.04,
    bevelThickness: 0.04,
  });
  extrude.center();

  const shieldOuter = new THREE.Mesh(extrude, mats.brushedBrass);
  shieldOuter.castShadow = true;
  shieldPivot.add(shieldOuter);

  const shieldInner = new THREE.Mesh(extrude, mats.electricAccent);
  shieldInner.scale.set(0.76, 0.76, 1.18);
  shieldPivot.add(shieldInner);

  const lockRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.03, 12, 48), mats.cyanAccent);
  shieldPivot.add(lockRing);

  const spot = new THREE.PointLight(0xffffff, 15, 10, 1.4);
  spot.position.set(1.5, 3.6, 2.6);
  group.add(spot);

  return { group, shieldPivot, lockRing };
}
