/**
 * Detailed 3D NPCI / PSP Data Center & Central Routing Switch Hall
 */
export function createDataCenter(THREE, mats, textures) {
  const group = new THREE.Group();

  // Raised reflective dark-glass floor over illuminated under-floor conduits
  const underFloor = new THREE.Mesh(new THREE.PlaneGeometry(16, 22), mats.matteConcrete);
  underFloor.rotation.x = -Math.PI / 2;
  underFloor.position.y = -0.18;
  group.add(underFloor);

  for (let x = -2; x <= 2; x++) {
    const trace = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.04, 20),
      x === 0 ? mats.goldAccent : mats.electricAccent
    );
    trace.position.set(x * 0.65, -0.12, -2);
    group.add(trace);
  }

  const glassFloor = new THREE.Mesh(new THREE.PlaneGeometry(16, 22), mats.tintedGlass);
  glassFloor.rotation.x = -Math.PI / 2;
  glassFloor.receiveShadow = true;
  group.add(glassFloor);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(16, 22), mats.bankWallStone);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 5.4;
  group.add(ceiling);

  // Server rack aisles (left & right rows)
  const rackFaceMat = new THREE.MeshBasicMaterial({ map: textures.serverRack });
  for (const sx of [-2.4, 2.4]) {
    for (let z = 3; z >= -11; z -= 2.2) {
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.15, 3.3, 1.5), mats.anodizedMetal);
      cab.position.set(sx, 1.65, z);
      cab.castShadow = true;
      group.add(cab);

      const face = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 3.0), rackFaceMat);
      face.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
      face.position.set(sx + (sx < 0 ? 0.59 : -0.59), 1.65, z);
      group.add(face);
    }
  }

  // Overhead cable ladder & linear ceiling LEDs
  for (let z = 3; z >= -11; z -= 2.8) {
    const lightStrip = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.06, 0.14),
      new THREE.MeshBasicMaterial({ color: 0x93c5fd })
    );
    lightStrip.position.set(0, 5.2, z);
    group.add(lightStrip);
  }

  // Central NPCI Switch Routing Core (architectural server monolith + glass blades)
  const switchHub = new THREE.Group();
  switchHub.position.set(0, 0, -5.5);
  group.add(switchHub);

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.85, 0.45, 32), mats.anodizedMetal);
  plinth.position.y = 0.225;
  switchHub.add(plinth);

  const coreTower = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 2.6, 24), mats.darkChassis);
  coreTower.position.y = 1.75;
  switchHub.add(coreTower);

  const glassEnc = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 2.75, 24), mats.architecturalGlass);
  glassEnc.position.y = 1.78;
  switchHub.add(glassEnc);

  const mapperRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.045, 14, 48), mats.brushedBrass);
  mapperRing1.rotation.x = Math.PI / 2;
  mapperRing1.position.y = 1.75;
  const mapperRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.03, 14, 48), mats.electricAccent);
  mapperRing2.rotation.x = Math.PI / 2.6;
  mapperRing2.position.y = 2.1;
  switchHub.add(mapperRing1, mapperRing2);

  // Moving optical packet traveling cleanly along floor/airway
  const packet = new THREE.Mesh(new THREE.SphereGeometry(0.18, 24, 24), mats.goldAccent);
  packet.position.set(0, 1.45, 2);
  group.add(packet);

  const dcLight = new THREE.PointLight(0x60a5fa, 15, 14, 1.5);
  dcLight.position.set(0, 4.0, -3.0);
  group.add(dcLight);

  return { group, switchHub, mapperRing1, mapperRing2, packet };
}
