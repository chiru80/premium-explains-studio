/**
 * Detailed Acrylic & Brass UPI QR Standee + Countertop Merchant Soundbox
 */
export function createQrStandee(THREE, mats, qrTexture) {
  const group = new THREE.Group();

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.055, 0.22), mats.brushedBrass);
  base.position.y = 0.0275;
  base.castShadow = true;
  group.add(base);

  const backing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.026), mats.darkChassis);
  backing.position.set(0, 0.32, 0);
  backing.rotation.x = -0.14;
  backing.castShadow = true;
  group.add(backing);

  const qrFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.38, 0.48),
    new THREE.MeshBasicMaterial({ map: qrTexture })
  );
  qrFace.position.set(0, 0.32, 0.015);
  qrFace.rotation.x = -0.14;
  group.add(qrFace);

  return group;
}

export function createMerchantSoundbox(THREE, mats) {
  const group = new THREE.Group();

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.38, 0.18), mats.mattePolymer);
  body.position.y = 0.19;
  body.castShadow = true;
  group.add(body);

  const speakerFace = new THREE.Mesh(new THREE.CircleGeometry(0.085, 24), mats.darkChassis);
  speakerFace.position.set(0, 0.23, 0.092);
  group.add(speakerFace);

  const ledMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x22c55e,
    emissiveIntensity: 0.25,
    roughness: 0.3,
  });
  const ledRing = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 10, 32), ledMat);
  ledRing.position.set(0, 0.23, 0.094);
  group.add(ledRing);

  const waveMat = new THREE.MeshBasicMaterial({
    color: 0x22c55e,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const waveRing = new THREE.Mesh(new THREE.RingGeometry(0.11, 0.135, 32), waveMat);
  waveRing.position.set(0, 0.23, 0.096);
  group.add(waveRing);

  function setConfirmed(pulseP = 0) {
    if (pulseP > 0) {
      ledMat.emissiveIntensity = 1.6;
      waveMat.opacity = (1 - pulseP) * 0.85;
      waveRing.scale.setScalar(1 + pulseP * 1.8);
    } else {
      ledMat.emissiveIntensity = 0.25;
      waveMat.opacity = 0;
    }
  }

  return { group, setConfirmed };
}
