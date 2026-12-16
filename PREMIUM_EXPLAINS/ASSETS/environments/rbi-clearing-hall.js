/**
 * Detailed 3D Central Bank (RBI) Interbank Clearing & Settlement Hall
 * Classical fluted columns, marble floor, central institutional clearing console & RTGS balance gauges.
 */
export function createRbiClearingHall(THREE, mats) {
  const group = new THREE.Group();

  // Polished veined marble rotunda floor
  const floor = new THREE.Mesh(new THREE.CircleGeometry(8.5, 48), mats.polishedMarble);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // Outer perimeter architectural wall ring (eliminates black background)
  const wallCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(8.5, 8.5, 6.8, 36, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0x223044,
      side: THREE.BackSide,
      roughness: 0.65,
      metalness: 0.1,
    })
  );
  wallCyl.position.y = 3.4;
  group.add(wallCyl);

  // Overhead bright oculus ceiling ring
  const roofRing = new THREE.Mesh(
    new THREE.RingGeometry(2.6, 8.6, 48),
    mats.bankWallStone
  );
  roofRing.rotation.x = Math.PI / 2;
  roofRing.position.y = 6.6;
  group.add(roofRing);

  const oculusLightDisk = new THREE.Mesh(
    new THREE.CircleGeometry(2.65, 36),
    new THREE.MeshBasicMaterial({ color: 0xfff3db })
  );
  oculusLightDisk.rotation.x = Math.PI / 2;
  oculusLightDisk.position.y = 6.65;
  group.add(oculusLightDisk);

  // 8 Fluted Institutional Pillars
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + 0.2;
    const px = Math.cos(ang) * 5.6;
    const pz = Math.sin(ang) * 5.6;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 6.4, 18), mats.polishedMarble);
    col.position.set(px, 3.2, pz);
    col.castShadow = true;
    group.add(col);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.24, 0.9), mats.brushedBrass);
    cap.position.set(px, 6.3, pz);
    group.add(cap);
  }

  // Central Clearing Table & RTGS Settlement Balance Gauges
  const tableBase = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.1, 0.92, 32), mats.hardwoodTeak);
  tableBase.position.y = 0.46;
  tableBase.castShadow = true;
  group.add(tableBase);
  const tableRim = new THREE.Mesh(new THREE.TorusGeometry(1.92, 0.04, 12, 48), mats.brushedBrass);
  tableRim.rotation.x = Math.PI / 2;
  tableRim.position.y = 0.93;
  group.add(tableRim);

  // Glass-enclosed left & right settlement columns
  const glassCaseL = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.9, 0.66), mats.architecturalGlass);
  glassCaseL.position.set(-0.85, 1.88, 0);
  const glassCaseR = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.9, 0.66), mats.architecturalGlass);
  glassCaseR.position.set(0.85, 1.88, 0);
  group.add(glassCaseL, glassCaseR);

  const barL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.6, 0.42), mats.electricAccent);
  barL.position.set(-0.85, 1.8, 0);
  const barR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.6, 0.42), mats.goldAccent);
  barR.position.set(0.85, 1.8, 0);
  group.add(barL, barR);

  const balanceArm = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.14), mats.brushedBrass);
  balanceArm.position.set(0, 2.95, 0);
  group.add(balanceArm);

  const hallLight = new THREE.PointLight(0xfff1d6, 18, 16, 1.4);
  hallLight.position.set(0, 5.4, 0);
  group.add(hallLight);

  return { group, barL, barR, balanceArm };
}
