/**
 * PREMIUM EXPLAINS — Machined Engineering Geometry & Procedural Surface Grain Library
 * Integrated from doorlessai/explainer-video (MIT): lesics-engineering-3d, hoog-3d-monolith, physical-world.js
 */
import * as THREE from 'three';
import { clamp, createRng, lerp, noise2D } from '../animation/easing-core.js';

const _grainCache = new Map();

/**
 * Deterministic procedural bump/grain textures ('concrete', 'brushed', 'paper').
 */
export function getProceduralGrainTexture(kind = 'concrete', seed = 101, repeat = [3, 3]) {
  const key = `${kind}:${seed}:${repeat[0]}:${repeat[1]}`;
  if (_grainCache.has(key)) return _grainCache.get(key);

  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const img = g.createImageData(size, size);
  const d = img.data;
  const rng = createRng(seed);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      let v = 128;
      if (kind === 'paper') {
        const n1 = noise2D(x * 0.14, y * 0.14, seed) * 24;
        const fiber = noise2D(x * 0.65, y * 0.08, seed + 7) * 14;
        v = clamp(198 + n1 + fiber + (rng() - 0.5) * 12, 0, 255);
      } else if (kind === 'concrete') {
        const n1 = noise2D(x * 0.07, y * 0.07, seed) * 34;
        const pit = rng() > 0.96 ? -38 : 0;
        v = clamp(176 + n1 + pit + (rng() - 0.5) * 18, 0, 255);
      } else if (kind === 'brushed') {
        const streak = noise2D(x * 0.03, y * 0.85, seed) * 28;
        v = clamp(185 + streak + (rng() - 0.5) * 8, 0, 255);
      }
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
      d[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  _grainCache.set(key, tex);
  return tex;
}

/**
 * Chamfered machined metal ring / rotor disc / bearing collar via LatheGeometry.
 */
export function createBeveledRingGeo(rInner, rOuter, z0, z1, bevel = 0.02, sides = 64) {
  const b = Math.min(bevel, (rOuter - rInner) * 0.42, (z1 - z0) * 0.42);
  const section = [
    [rOuter, z0 + b],
    [rOuter, z1 - b],
    [rOuter - b, z1],
    [rInner + b, z1],
    [rInner, z1 - b],
    [rInner, z0 + b],
    [rInner + b, z0],
    [rOuter - b, z0],
    [rOuter, z0 + b],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const geo = new THREE.LatheGeometry(section, sides);
  geo.rotateX(Math.PI / 2);
  return geo;
}

/**
 * Multi-shed porcelain HV insulator bushing (alternating large & small weather sheds).
 */
export function createPorcelainBushingGeo(height = 0.92, baseR = 0.088, sheds = 11) {
  const pts = [new THREE.Vector2(0.008, 0), new THREE.Vector2(baseR * 0.9, 0)];
  for (let i = 0; i < sheds; i++) {
    const t0 = i / sheds;
    const tMid = (i + 0.48) / sheds;
    const t1 = (i + 1) / sheds;
    const taper = 1 - i * 0.032;
    const shedR = (i % 2 === 0 ? baseR : baseR * 0.78) * taper;
    const coreR = baseR * 0.46 * taper;
    pts.push(new THREE.Vector2(coreR, t0 * height));
    pts.push(new THREE.Vector2(shedR, tMid * height));
    pts.push(new THREE.Vector2(coreR, t1 * height));
  }
  pts.push(new THREE.Vector2(0.024, height + 0.09));
  pts.push(new THREE.Vector2(0.005, height + 0.09));
  return new THREE.LatheGeometry(pts, 28);
}

/**
 * Continuous rounded-rectangle helical winding curve for motors, generators, and transformers.
 */
export class HelicalWindingCurve extends THREE.Curve {
  constructor({ turns = 9, halfW = 0.16, halfD = 0.14, y0 = -0.18, y1 = 0.18, cornerR = 0.045 } = {}) {
    super();
    this.turns = turns;
    this.halfW = halfW;
    this.halfD = halfD;
    this.y0 = y0;
    this.y1 = y1;
    this.cornerR = Math.min(cornerR, halfW * 0.45, halfD * 0.45);
    this.arcLengthDivisions = turns * 80;
  }

  getPoint(u, out = new THREE.Vector3()) {
    const r = this.cornerR;
    const w = this.halfW - r;
    const d = this.halfD - r;
    const q = r * Math.PI * 0.5;
    const loopLen = 4 * (w + d + q);
    let s = (u * this.turns * loopLen) % loopLen;
    const y = lerp(this.y0, this.y1, u);
    const arc = (a, cx, cz) => out.set(cx + r * Math.cos(a), y, cz + r * Math.sin(a));

    if (s < 2 * w) return out.set(s - w, y, this.halfD);
    s -= 2 * w;
    if (s < q) return arc(Math.PI * 0.5 - s / r, w, d);
    s -= q;
    if (s < 2 * d) return out.set(this.halfW, y, d - s);
    s -= 2 * d;
    if (s < q) return arc(-s / r, w, -d);
    s -= q;
    if (s < 2 * w) return out.set(w - s, y, -this.halfD);
    s -= 2 * w;
    if (s < q) return arc(-Math.PI * 0.5 - s / r, -w, -d);
    s -= q;
    if (s < 2 * d) return out.set(-this.halfW, y, s - d);
    return arc(Math.PI - (s - 2 * d) / r, -w, d);
  }
}

/**
 * InstancedMesh strut batcher for steel lattice trusses, bridges, and industrial frames.
 */
export function createStrutBatcher(parent, mat, maxCount = 800) {
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const inst = new THREE.InstancedMesh(geo, mat, maxCount);
  inst.castShadow = true;
  inst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);
  const dir = new THREE.Vector3();
  const mid = new THREE.Vector3();
  let count = 0;

  function addStrut(a, b, thickness = 0.045) {
    if (count >= maxCount) return;
    dir.subVectors(b, a);
    const len = dir.length();
    if (len < 1e-4) return;
    mid.addVectors(a, b).multiplyScalar(0.5);
    dummy.position.copy(mid);
    dummy.quaternion.setFromUnitVectors(up, dir.normalize());
    dummy.scale.set(thickness, len, thickness);
    dummy.updateMatrix();
    inst.setMatrixAt(count++, dummy.matrix);
  }

  function finalize() {
    inst.count = count;
    inst.instanceMatrix.needsUpdate = true;
    parent.add(inst);
    return inst;
  }

  return { addStrut, finalize };
}

/**
 * Hex-socket machine bolt assembly.
 */
export function addHexBolt(parent, matHead, matSocket, x, y, z, scale = 1, rotX = 0, rotY = 0, rotZ = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.set(rotX, rotY, rotZ);
  g.scale.setScalar(scale);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.022, 6), matHead);
  head.castShadow = true;
  const washer = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.008, 16), matHead);
  washer.position.y = -0.011;
  const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.024, 6), matSocket);
  socket.position.y = 0.002;
  g.add(washer, head, socket);
  parent.add(g);
  return g;
}
