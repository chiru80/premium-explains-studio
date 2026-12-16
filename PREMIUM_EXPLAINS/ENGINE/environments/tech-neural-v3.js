/**
 * PREMIUM EXPLAINS — 3D Silicon Processor & Neural Telemetry Architecture (`tech-neural-v3.js`)
 * Machined engineering hardware cutaway for CPU/AI/Model/Data explanations (zero generic spheres).
 */
import { createBeveledRingGeo, addHexBolt } from '../three/machined-geometry.js';
import { createElectronStreamTube } from '../three/electron-flow.js';

export function createProcessorCutawayV3(THREE, mats) {
  const root = new THREE.Group();

  // Dark fiber substrate PCB carrier (3.2m x 3.2m architectural hero scale)
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 3.2), mats.brushedDarkMetal);
  pcb.position.y = 0.07;
  pcb.castShadow = true;
  pcb.receiveShadow = true;
  root.add(pcb);

  // Brass perimeter alignment frame & corner hex bolts
  const rimFrame = new THREE.Mesh(new THREE.BoxGeometry(3.28, 0.05, 3.28), mats.champagneBrass);
  rimFrame.position.y = 0.03;
  root.add(rimFrame);
  for (const bx of [-1.42, 1.42]) {
    for (const bz of [-1.42, 1.42]) {
      addHexBolt(root, mats.champagneBrass, mats.titaniumFrame, bx, 0.155, bz, 1.4);
    }
  }

  // Machined Integrated Heat Spreader (IHS) beveled ring housing
  const ihsGeo = createBeveledRingGeo(0.94, 1.24, -0.09, 0.09, 0.025, 48);
  const ihs = new THREE.Mesh(ihsGeo, mats.titaniumFrame);
  ihs.position.y = 0.23;
  ihs.castShadow = true;
  root.add(ihs);

  // Exposed Multi-Chiplet Silicon Dies inside cutaway aperture
  const dieGroup = new THREE.Group();
  dieGroup.position.y = 0.18;
  root.add(dieGroup);

  const siliconMat = new THREE.MeshPhysicalMaterial({
    color: 0x16294a,
    metalness: 0.72,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });

  // Central Compute Die + 4 HBM Memory Chiplets
  const centerDie = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.075, 0.92), siliconMat);
  centerDie.position.y = 0.04;
  centerDie.castShadow = true;
  dieGroup.add(centerDie);

  const subGrid = new THREE.InstancedMesh(new THREE.BoxGeometry(0.18, 0.02, 0.18), mats.electricGlow, 16);
  const dummy = new THREE.Object3D();
  let k = 0;
  for (let gx = -1.5; gx <= 1.5; gx += 1) {
    for (let gz = -1.5; gz <= 1.5; gz += 1) {
      dummy.position.set(gx * 0.21, 0.085, gz * 0.21);
      dummy.updateMatrix();
      subGrid.setMatrixAt(k++, dummy.matrix);
    }
  }
  dieGroup.add(subGrid);

  for (const hx of [-0.66, 0.66]) {
    for (const hz of [-0.30, 0.30]) {
      const hbm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.065, 0.42), mats.titaniumFrame);
      hbm.position.set(hx, 0.035, hz);
      hbm.castShadow = true;
      dieGroup.add(hbm);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.01, 0.36), mats.champagneBrass);
      cap.position.set(hx, 0.072, hz);
      dieGroup.add(cap);
    }
  }

  // Optical Interconnect Fiber Buses flowing cleanly out to PCB banks
  const buses = [];
  const busDirs = [
    [[-0.46, 0.22, -0.46], [-0.95, 0.38, -0.95], [-1.42, 0.18, -1.42]],
    [[0.46, 0.22, -0.46], [0.95, 0.38, -0.95], [1.42, 0.18, -1.42]],
    [[-0.46, 0.22, 0.46], [-0.95, 0.38, 0.95], [-1.42, 0.18, 1.42]],
    [[0.46, 0.22, 0.46], [0.95, 0.38, 0.95], [1.42, 0.18, 1.42]],
  ];
  busDirs.forEach((pts, idx) => {
    const vecs = pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    const tube = createElectronStreamTube(new THREE.CatmullRomCurve3(vecs), {
      radius: 0.022,
      coreColor: 0x93c5fd,
      streamColor: 0x3b82f6,
      edgeColor: 0xd6b779,
      speed: 1.5,
      pulseCount: 4,
      phaseOffset: idx * 0.22,
    });
    root.add(tube.mesh);
    buses.push(tube);
  });

  // Elevated removable transparent sapphire glass cover lid (lifts cleanly into upper margin)
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.025, 1.18), mats.clearGlass);
  lid.position.y = 0.36;
  root.add(lid);

  return {
    group: root,
    lid,
    dieGroup,
    updateAtTime(t, explodeProgress = 1.0) {
      lid.position.y = 0.28 + explodeProgress * 0.42;
      lid.position.x = explodeProgress * 0.55;
      lid.rotation.z = -explodeProgress * 0.18;
      buses.forEach((b) => b.setTime(t));
    },
  };
}
