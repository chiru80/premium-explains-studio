/**
 * PREMIUM EXPLAINS — V8 Permanent Stylized 3D Character System
 * High-craft animated-film proportions, sculpted LatheGeometry head/jaw,
 * expressive eyes/brows/mouth, articulated arms, and consistent wardrobe.
 */
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

function createSculptedHeadGeo(THREE) {
  // Organic cranial + cheekbone + tapered jaw profile
  const pts = [
    new THREE.Vector2(0.001, -0.115),
    new THREE.Vector2(0.036, -0.112),
    new THREE.Vector2(0.068, -0.088),
    new THREE.Vector2(0.092, -0.042),
    new THREE.Vector2(0.104, 0.012),
    new THREE.Vector2(0.106, 0.062),
    new THREE.Vector2(0.096, 0.108),
    new THREE.Vector2(0.066, 0.142),
    new THREE.Vector2(0.001, 0.154),
  ];
  const geo = new THREE.LatheGeometry(pts, 32);
  geo.scale(0.92, 1.0, 0.98);
  geo.computeVertexNormals();
  return geo;
}

export function createStylizedCharacterV8(THREE, mats, role = 'arjun') {
  const root = new THREE.Group();
  const isAmma = role === 'amma';

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: isAmma ? 0xc28a66 : 0xb67c56,
    roughness: 0.54,
    metalness: 0.0,
    sheen: 0.35,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color(0xffcbb0),
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: isAmma ? 0x353840 : 0x1e222a,
    roughness: 0.82,
    metalness: 0.04,
  });
  const silverHairMat = new THREE.MeshStandardMaterial({ color: 0x7c8491, roughness: 0.78 });

  // Wardrobe materials
  const shirtMat = new THREE.MeshPhysicalMaterial({
    color: isAmma ? 0x6b1d2f : 0x1b3556,
    roughness: 0.84,
    sheen: 0.22,
    sheenColor: new THREE.Color(0x93c5fd),
  });
  const sareeMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8dcc4,
    roughness: 0.62,
    sheen: 0.45,
    sheenColor: new THREE.Color(0xfde68a),
  });
  const pantMat = new THREE.MeshStandardMaterial({ color: 0x1c2028, roughness: 0.85 });

  // -------------------------------------------------------------------------
  // Torso & Pelvis
  // -------------------------------------------------------------------------
  const pelvis = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.16, 0.20, 4, 0.06), isAmma ? sareeMat : pantMat);
  pelvis.position.set(0, 0.49, 0);
  pelvis.castShadow = true;
  root.add(pelvis);

  const torso = new THREE.Mesh(new RoundedBoxGeometry(0.35, 0.46, 0.21, 5, 0.075), shirtMat);
  torso.position.set(0, 0.76, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  root.add(torso);

  if (!isAmma) {
    // Sculpted V-collar + placket + buttons
    const collarL = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.09, 0.04, 2, 0.01), shirtMat);
    collarL.position.set(-0.048, 0.965, 0.088);
    collarL.rotation.set(-0.22, 0.32, 0.38);
    const collarR = collarL.clone();
    collarR.position.x = 0.048;
    collarR.rotation.set(-0.22, -0.32, -0.38);
    root.add(collarL, collarR);

    const placket = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.34, 0.012), shirtMat);
    placket.position.set(0, 0.76, 0.104);
    root.add(placket);
    for (let i = 0; i < 4; i++) {
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.006, 12), mats.titaniumFrame);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(0, 0.88 - i * 0.085, 0.111);
      root.add(btn);
    }
  } else {
    // Saree diagonal pallu drape + champagne-gold zari border
    const pallu = new THREE.Mesh(new RoundedBoxGeometry(0.37, 0.48, 0.225, 4, 0.06), sareeMat);
    pallu.position.set(-0.02, 0.73, 0.005);
    pallu.rotation.z = 0.22;
    pallu.scale.set(0.55, 1.0, 1.0);
    root.add(pallu);
    const zari = new THREE.Mesh(new RoundedBoxGeometry(0.045, 0.49, 0.23, 2, 0.01), mats.champagneBrass);
    zari.position.set(0.06, 0.73, 0.006);
    zari.rotation.z = 0.22;
    root.add(zari);
  }

  // Seated Legs
  for (const sx of [-0.095, 0.095]) {
    const legMat = isAmma ? sareeMat : pantMat;
    const thigh = new THREE.Mesh(new RoundedBoxGeometry(0.135, 0.135, 0.42, 4, 0.045), legMat);
    thigh.position.set(sx, 0.48, 0.19);
    thigh.castShadow = true;
    root.add(thigh);
    const shin = new THREE.Mesh(new RoundedBoxGeometry(0.115, 0.42, 0.115, 4, 0.035), legMat);
    shin.position.set(sx, 0.24, 0.35);
    shin.castShadow = true;
    root.add(shin);
  }

  // -------------------------------------------------------------------------
  // Head & Expressive Face Rig
  // -------------------------------------------------------------------------
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.02, 0.01);
  root.add(headPivot);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.058, 0.09, 18), skinMat);
  neck.position.y = 0.03;
  headPivot.add(neck);

  const headMesh = new THREE.Mesh(createSculptedHeadGeo(THREE), skinMat);
  headMesh.position.y = 0.16;
  headMesh.rotation.y = Math.PI; // Put LatheGeometry seam at back of head
  headMesh.castShadow = true;
  headPivot.add(headMesh);

  // Ears
  for (const ex of [-0.096, 0.096]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.024, 14, 12), skinMat);
    ear.scale.set(0.48, 1.0, 0.72);
    ear.position.set(ex, 0.165, -0.005);
    headPivot.add(ear);
    if (isAmma) {
      const stud = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 10), mats.champagneBrass);
      stud.position.set(ex * 1.05, 0.148, 0.004);
      headPivot.add(stud);
    }
  }

  // Sculpted Nose
  const nose = new THREE.Mesh(new RoundedBoxGeometry(0.022, 0.044, 0.028, 3, 0.01), skinMat);
  nose.position.set(0, 0.162, 0.098);
  nose.rotation.x = -0.22;
  headPivot.add(nose);

  // Eyes (Sclera + Dark Iris + Specular Catchlight + Eyelids)
  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.25 });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x1b120d, roughness: 0.15 });
  const catchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lidL = new THREE.Mesh(new THREE.SphereGeometry(0.0185, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), skinMat);
  const lidR = lidL.clone();

  for (const [idx, ex] of [[-0.036], [0.036]].entries()) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(ex, 0.184, 0.088);
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.017, 16, 14), scleraMat);
    sclera.scale.set(1.0, 0.92, 0.65);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 14, 12), irisMat);
    iris.position.set(0, 0, 0.008);
    iris.scale.set(1, 1, 0.5);
    const catchlight = new THREE.Mesh(new THREE.SphereGeometry(0.003, 8, 8), catchMat);
    catchlight.position.set(0.0035, 0.0035, 0.012);
    eyeGroup.add(sclera, iris, catchlight);
    headPivot.add(eyeGroup);

    const lid = idx === 0 ? lidL : lidR;
    lid.position.set(ex, 0.186, 0.088);
    lid.rotation.x = -0.6;
    headPivot.add(lid);
  }

  // Expressive Eyebrows
  const browL = new THREE.Mesh(new RoundedBoxGeometry(0.038, 0.009, 0.012, 2, 0.004), hairMat);
  browL.position.set(-0.037, 0.214, 0.094);
  const browR = browL.clone();
  browR.position.x = 0.037;
  headPivot.add(browL, browR);

  // Mouth (animated curve)
  const mouthMat = new THREE.MeshStandardMaterial({ color: 0x7c3a32, roughness: 0.6 });
  const mouth = new THREE.Mesh(new RoundedBoxGeometry(0.038, 0.009, 0.014, 2, 0.004), mouthMat);
  mouth.position.set(0, 0.118, 0.090);
  headPivot.add(mouth);

  // Hair & Accessories
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.116, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.54),
    hairMat
  );
  hairCap.scale.set(1.03, 1.04, 1.08);
  hairCap.position.set(0, 0.218, -0.004);
  hairCap.rotation.x = -0.08;
  headPivot.add(hairCap);

  if (!isAmma) {
    // Arjun's side-part hair crest + silver temple accents + gold-rimmed glasses
    const hairTop = new THREE.Mesh(new RoundedBoxGeometry(0.15, 0.055, 0.17, 4, 0.025), hairMat);
    hairTop.position.set(0.01, 0.285, 0.005);
    hairTop.rotation.z = -0.08;
    headPivot.add(hairTop);

    for (const sx of [-0.092, 0.092]) {
      const temple = new THREE.Mesh(new RoundedBoxGeometry(0.016, 0.045, 0.05, 2, 0.005), silverHairMat);
      temple.position.set(sx, 0.20, 0.01);
      headPivot.add(temple);
    }

    // Thin gold-rimmed rectangular glasses
    for (const gx of [-0.038, 0.038]) {
      const frame = new THREE.Mesh(new RoundedBoxGeometry(0.054, 0.034, 0.006, 2, 0.003), mats.champagneBrass);
      frame.position.set(gx, 0.184, 0.108);
      // Hollow glass lens effect
      const lens = new THREE.Mesh(
        new THREE.PlaneGeometry(0.046, 0.026),
        new THREE.MeshPhysicalMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.18, roughness: 0.05, clearcoat: 1.0 })
      );
      lens.position.set(gx, 0.184, 0.109);
      headPivot.add(lens);
      // Thin rim bars
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.0035, 0.005), mats.champagneBrass);
      topBar.position.set(gx, 0.200, 0.109);
      const botBar = topBar.clone();
      botBar.position.y = 0.168;
      headPivot.add(topBar, botBar);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.0035, 0.005), mats.champagneBrass);
    bridge.position.set(0, 0.188, 0.109);
    headPivot.add(bridge);
  } else {
    // Amma's traditional bun + maroon bindi
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.048, 18, 14), hairMat);
    bun.position.set(0, 0.20, -0.115);
    headPivot.add(bun);
    const bindi = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, 0.003, 14),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.4 })
    );
    bindi.rotation.x = Math.PI / 2;
    bindi.position.set(0, 0.210, 0.098);
    headPivot.add(bindi);
  }

  // -------------------------------------------------------------------------
  // Articulated Arms
  // -------------------------------------------------------------------------
  const rightShoulder = new THREE.Group();
  rightShoulder.position.set(0.20, 0.92, 0.01);
  root.add(rightShoulder);

  const rUpper = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.24, 0.09, 3, 0.03), shirtMat);
  rUpper.position.set(0, -0.11, 0);
  rUpper.castShadow = true;
  rightShoulder.add(rUpper);

  const rightElbow = new THREE.Group();
  rightElbow.position.set(0, -0.22, 0);
  rightShoulder.add(rightElbow);

  const rFore = new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.23, 0.075, 3, 0.025), skinMat);
  rFore.position.set(0, -0.11, 0);
  rFore.castShadow = true;
  rightElbow.add(rFore);

  const rHand = new THREE.Mesh(new RoundedBoxGeometry(0.065, 0.075, 0.045, 3, 0.02), skinMat);
  rHand.position.set(0, -0.24, 0.01);
  rightElbow.add(rHand);

  const leftShoulder = new THREE.Group();
  leftShoulder.position.set(-0.20, 0.92, 0.01);
  root.add(leftShoulder);

  const lUpper = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.24, 0.09, 3, 0.03), shirtMat);
  lUpper.position.set(0, -0.11, 0);
  lUpper.castShadow = true;
  leftShoulder.add(lUpper);

  const leftElbow = new THREE.Group();
  leftElbow.position.set(0, -0.22, 0);
  leftShoulder.add(leftElbow);

  const lFore = new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.23, 0.075, 3, 0.025), skinMat);
  lFore.position.set(0, -0.11, 0);
  leftElbow.add(lFore);

  if (!isAmma) {
    const watch = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.022, 16), mats.champagneBrass);
    watch.position.set(0, -0.19, 0);
    leftElbow.add(watch);
  }

  // Deterministic animation state controller
  function setState({ mood = 'neutral', phonePose = 'look', t = 0 } = {}) {
    // Subtle breathing & blink
    const breath = Math.sin(t * 2.1) * 0.004;
    torso.position.y = 0.76 + breath;

    const blinkPhase = (t % 3.6);
    const blink = blinkPhase > 3.45 ? Math.sin(((blinkPhase - 3.45) / 0.15) * Math.PI) : 0;
    lidL.rotation.x = -0.65 + blink * 0.78;
    lidR.rotation.x = -0.65 + blink * 0.78;

    // Eyebrows & Mouth by mood
    if (mood === 'worried') {
      browL.position.y = 0.214; browR.position.y = 0.214;
      browL.rotation.z = 0.22; browR.rotation.z = -0.22;
      mouth.scale.set(0.85, 1.1, 1);
      mouth.position.y = 0.116;
    } else if (mood === 'panic') {
      browL.position.y = 0.220; browR.position.y = 0.220;
      browL.rotation.z = 0.30; browR.rotation.z = -0.30;
      mouth.scale.set(0.95, 1.8, 1);
      mouth.position.y = 0.114;
    } else if (mood === 'relieved') {
      browL.position.y = 0.218; browR.position.y = 0.218;
      browL.rotation.z = -0.06; browR.rotation.z = 0.06;
      mouth.scale.set(1.25, 1.3, 1);
      mouth.position.y = 0.120;
    } else {
      browL.position.y = 0.214; browR.position.y = 0.214;
      browL.rotation.z = 0; browR.rotation.z = 0;
      mouth.scale.set(1, 1, 1);
      mouth.position.y = 0.118;
    }

    // Arm poses
    if (phonePose === 'ear') {
      rightShoulder.rotation.set(-1.35, 0, -0.22);
      rightElbow.rotation.set(-1.45, 0, 0.30);
      leftShoulder.rotation.set(-0.25, 0, -0.10);
      leftElbow.rotation.set(-0.55, 0, 0.15);
    } else if (phonePose === 'look') {
      rightShoulder.rotation.set(-0.55, 0, -0.18);
      rightElbow.rotation.set(-1.10, 0, 0.25);
      leftShoulder.rotation.set(-0.45, 0, 0.18);
      leftElbow.rotation.set(-0.95, 0, -0.22);
    } else {
      rightShoulder.rotation.set(-0.25, 0, 0.08);
      rightElbow.rotation.set(-0.45, 0, 0);
      leftShoulder.rotation.set(-0.25, 0, -0.08);
      leftElbow.rotation.set(-0.45, 0, 0);
    }
  }

  return { root, headPivot, rHand, setState };
}
