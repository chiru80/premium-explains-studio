/**
 * Articulated Believable 3D Human Figure Builder (Merchant / Customer)
 * Realistic proportions, natural skin & woven fabric materials, articulated arms & hands.
 */
export function createPerson(THREE, mats, {
  shirtMat = mats.fabricCream,
  pantsMat = mats.fabricNavy,
  skinMat = mats.warmSkinCustomer,
  scale = 1,
} = {}) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  // Legs
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.072, 0.85, 14), pantsMat);
    leg.position.set(side * 0.11, 0.425, 0);
    leg.castShadow = true;
    root.add(leg);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.22), mats.darkChassis);
    shoe.position.set(side * 0.11, 0.035, 0.04);
    root.add(shoe);
  }

  // Torso (tapered shirt/kurta)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.18, 0.66, 16), shirtMat);
  torso.scale.set(1.12, 1, 0.68);
  torso.position.set(0, 1.17, 0);
  torso.castShadow = true;
  root.add(torso);

  // Collar & neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 0.11, 12), skinMat);
  neck.position.set(0, 1.54, 0);
  root.add(neck);

  // Head + subtle facial structure + hair
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.125, 20, 18), skinMat);
  head.scale.set(0.92, 1.08, 0.96);
  head.position.set(0, 1.68, 0.01);
  head.castShadow = true;
  root.add(head);

  // Subtle nose bridge & eyes for grounded realism (no cartoon exaggeration)
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.048, 0.032), skinMat);
  nose.position.set(0, 1.67, 0.125);
  root.add(nose);
  for (const ex of [-0.042, 0.042]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 10), mats.darkHair);
    eye.position.set(ex, 1.70, 0.115);
    root.add(eye);
  }

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), mats.darkHair);
  hair.scale.set(0.95, 1.05, 1.0);
  hair.position.set(0, 1.70, -0.01);
  root.add(hair);

  // Articulated Left & Right Arms
  function buildArm(side) {
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(side * 0.25, 1.44, 0);
    root.add(shoulderPivot);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.05, 0.30, 12), shirtMat);
    upperArm.position.set(0, -0.14, 0);
    upperArm.castShadow = true;
    shoulderPivot.add(upperArm);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.28, 0);
    shoulderPivot.add(elbowPivot);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.04, 0.26, 12), skinMat);
    forearm.position.set(0, -0.13, 0);
    forearm.castShadow = true;
    elbowPivot.add(forearm);

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.09, 0.032), skinMat);
    hand.position.set(0, -0.28, 0.015);
    elbowPivot.add(hand);

    return { shoulderPivot, elbowPivot, hand };
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  return { root, leftArm, rightArm, head };
}
