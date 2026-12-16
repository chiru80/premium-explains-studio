/**
 * Engine 2.5: Continuous Open-World Terrain, River/Coastline Water, Tree Clusters & Human Scale Anchors
 * Reverses the isolated dark-void look by anchoring infrastructure in believable daylight geography.
 */
import { createRng, fbm2D } from '../animation/easing-core.js';

/**
 * Generates an open-world terrain skirt with distant sculpted hills, river valley channel,
 * animated specular water surface, and instanced foliage clusters.
 */
export function createContinuousLandscape(THREE, {
  width = 160,
  depth = 160,
  segments = 96,
  riverZ = 18,
  riverWidth = 14,
  flatZone = null, // { minX, maxX, minZ, maxZ } keeps hero plant/house pad level
  seed = 707,
} = {}) {
  const group = new THREE.Group();

  const geo = new THREE.PlaneGeometry(width, depth, segments, segments);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const cols = new Float32Array(pos.count * 3);

  const grassCol = new THREE.Color(0x4b6b43);
  const hillCol = new THREE.Color(0x365231);
  const bankCol = new THREE.Color(0x7d6c54);
  const concretePad = new THREE.Color(0x888d92);
  const tmpCol = new THREE.Color();

  function sampleHeight(x, z) {
    // Keep foreground river channel carved cleanly
    const distRiver = Math.abs(z - riverZ);
    const riverCarve = distRiver < riverWidth * 0.65
      ? -1.6 * (1 - (distRiver / (riverWidth * 0.65)) ** 2)
      : 0;

    // Flat engineered construction pads
    let padBlend = 1.0;
    if (flatZone) {
      const dx = Math.max(0, flatZone.minX - x, x - flatZone.maxX);
      const dz = Math.max(0, flatZone.minZ - z, z - flatZone.maxZ);
      const dPad = Math.hypot(dx, dz);
      padBlend = Math.min(1.0, Math.max(0.0, (dPad - 2.0) / 10.0));
    }

    // Background coastal mountain range behind -Z and outer wings
    const backMountain = z < -18 ? Math.pow((-18 - z) / 28, 1.35) * (6.5 + 5.5 * fbm2D(x * 0.035, z * 0.035, 3, seed)) : 0;
    const flankHill = Math.abs(x) > 22 ? Math.pow((Math.abs(x) - 22) / 34, 1.25) * (3.2 + 3.5 * fbm2D(x * 0.04, z * 0.04, 3, seed + 19)) : 0;
    const micro = fbm2D(x * 0.07, z * 0.07, 2, seed + 5) * 0.75;

    return riverCarve + (backMountain + flankHill + micro) * padBlend;
  }

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = sampleHeight(x, z);
    pos.setY(i, y);

    if (y < -0.25) {
      tmpCol.copy(bankCol);
    } else if (flatZone && x >= flatZone.minX && x <= flatZone.maxX && z >= flatZone.minZ && z <= flatZone.maxZ) {
      tmpCol.copy(concretePad);
    } else if (y > 2.2) {
      tmpCol.copy(hillCol).lerp(grassCol, 0.25);
    } else {
      tmpCol.copy(grassCol).lerp(bankCol, Math.max(0, 0.35 - Math.abs(y) * 0.2));
    }
    cols[i * 3] = tmpCol.r;
    cols[i * 3 + 1] = tmpCol.g;
    cols[i * 3 + 2] = tmpCol.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  geo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.92,
    metalness: 0.02,
    envMapIntensity: 0.45,
  });
  const terrain = new THREE.Mesh(geo, terrainMat);
  terrain.receiveShadow = true;
  group.add(terrain);

  // Specular river/reservoir surface inside the valley channel
  const waterGeo = new THREE.PlaneGeometry(width, riverWidth * 1.45, 48, 12);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e5c6b,
    roughness: 0.16,
    metalness: 0.18,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
    transparent: true,
    opacity: 0.9,
    envMapIntensity: 1.25,
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.position.set(0, -0.55, riverZ);
  water.receiveShadow = true;
  group.add(water);

  // Subtle instanced low-poly atmospheric hill foliage trees (kept outside flat construction zone)
  const rng = createRng(seed + 91);
  const treeCoords = [];
  for (let i = 0; i < 240; i++) {
    const tx = (rng() - 0.5) * (width * 0.78);
    const tz = (rng() - 0.5) * (depth * 0.72);
    if (Math.abs(tz - riverZ) < riverWidth * 0.72) continue;
    if (flatZone && tx >= flatZone.minX - 2.5 && tx <= flatZone.maxX + 2.5 && tz >= flatZone.minZ - 2.5 && tz <= flatZone.maxZ + 2.5) continue;
    const ty = sampleHeight(tx, tz);
    if (ty < -0.1) continue;
    treeCoords.push([tx, ty, tz, 0.7 + rng() * 0.9]);
  }

  if (treeCoords.length > 0) {
    const trunkGeo = new THREE.CylinderGeometry(0.14, 0.22, 1.1, 6);
    trunkGeo.translate(0, 0.55, 0);
    const crownGeo = new THREE.DodecahedronGeometry(0.95, 1);
    crownGeo.translate(0, 1.75, 0);

    const trunks = new THREE.InstancedMesh(trunkGeo, new THREE.MeshStandardMaterial({ color: 0x4b382a, roughness: 0.9 }), treeCoords.length);
    const crowns = new THREE.InstancedMesh(crownGeo, new THREE.MeshStandardMaterial({ color: 0x2f512e, roughness: 0.85, envMapIntensity: 0.4 }), treeCoords.length);
    crowns.castShadow = true;
    const dummy = new THREE.Object3D();
    treeCoords.forEach(([x, y, z, s], idx) => {
      dummy.position.set(x, y, z);
      dummy.scale.set(s, s * (0.9 + (idx % 3) * 0.12), s);
      dummy.rotation.y = (idx * 1.37) % (Math.PI * 2);
      dummy.updateMatrix();
      trunks.setMatrixAt(idx, dummy.matrix);
      crowns.setMatrixAt(idx, dummy.matrix);
    });
    group.add(trunks, crowns);
  }

  const baseWaterPos = waterGeo.attributes.position.array.slice();
  function updateWater(t) {
    const arr = waterGeo.attributes.position.array;
    for (let i = 0; i < arr.length; i += 3) {
      const wx = baseWaterPos[i];
      const wz = baseWaterPos[i + 2];
      arr[i + 1] = baseWaterPos[i + 1] + Math.sin(wx * 0.35 + t * 2.1) * 0.045 + Math.cos(wz * 0.6 - t * 1.6) * 0.035;
    }
    waterGeo.attributes.position.needsUpdate = true;
    waterGeo.computeVertexNormals();
  }

  return { group, water, sampleHeight, updateWater };
}

/**
 * Creates a believable 1.8m safety-helmeted industrial engineer figure to anchor mega-structure scale.
 */
export function createScaleWorkerGroup(THREE, { vestColor = 0xf59e0b, suitColor = 0x1d4ed8, waveRightArm = false } = {}) {
  const g = new THREE.Group();
  const suitMat = new THREE.MeshStandardMaterial({ color: suitColor, roughness: 0.72, metalness: 0.05 });
  const vestMat = new THREE.MeshStandardMaterial({ color: vestColor, roughness: 0.55, metalness: 0.05 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0x9b6b4f, roughness: 0.65 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.32, metalness: 0.12 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x181b20, roughness: 0.78 });

  // Legs + boots (0 -> 0.85m)
  [-0.10, 0.10].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.062, 0.78, 10), suitMat);
    leg.position.set(lx, 0.44, 0);
    leg.castShadow = true;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.11, 0.22), bootMat);
    boot.position.set(lx, 0.055, 0.03);
    boot.castShadow = true;
    g.add(leg, boot);
  });

  // Torso + hi-vis vest (0.85 -> 1.44m)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.58, 12), suitMat);
  torso.position.y = 1.14;
  torso.scale.set(1.15, 1, 0.76);
  torso.castShadow = true;
  const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.46, 12), vestMat);
  vest.position.y = 1.15;
  vest.scale.set(1.18, 1, 0.80);
  g.add(torso, vest);

  // Head + hard hat (1.46 -> 1.80m)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), skinMat);
  head.position.y = 1.56;
  const hat = new THREE.Mesh(new THREE.SphereGeometry(0.128, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), helmetMat);
  hat.position.y = 1.60;
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.018, 14), helmetMat);
  brim.position.set(0, 1.61, 0.02);
  g.add(head, hat, brim);

  // Arms
  const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.54, 10), suitMat);
  leftArm.position.set(-0.24, 1.14, 0);
  leftArm.rotation.z = 0.16;
  const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.54, 10), suitMat);
  if (waveRightArm) {
    rightArm.position.set(0.28, 1.48, 0.04);
    rightArm.rotation.z = -2.35;
  } else {
    rightArm.position.set(0.24, 1.14, 0);
    rightArm.rotation.z = -0.16;
  }
  g.add(leftArm, rightArm);

  return { group: g, rightArm };
}

/**
 * Slides & fades exterior cladding panels open deterministically for in-world cutaways.
 */
export function applyBuildingCutaway(panels, openProgress, { slideY = 4.2, slideX = 0 } = {}) {
  const p = Math.max(0, Math.min(1, openProgress));
  panels.forEach((mesh) => {
    if (!mesh.userData.basePos) {
      mesh.userData.basePos = mesh.position.clone();
    }
    mesh.position.set(
      mesh.userData.basePos.x + slideX * p,
      mesh.userData.basePos.y + slideY * p,
      mesh.userData.basePos.z
    );
    if (mesh.material) {
      if (mesh.material.userData.origOpacity === undefined) {
        mesh.material.userData.origOpacity = mesh.material.opacity ?? 1;
        mesh.material.userData.origTransparent = mesh.material.transparent;
      }
      const op = mesh.material.userData.origOpacity * (1 - p);
      mesh.material.transparent = p > 0.005 || mesh.material.userData.origTransparent;
      mesh.material.opacity = Math.max(0, op);
      mesh.visible = op > 0.02;
    }
  });
}
