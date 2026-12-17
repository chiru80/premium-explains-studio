/**
 * STUDIO scene library.
 *
 * Every builder returns { group, update(local, progress) }.
 *  - local:    seconds since the scene started
 *  - progress: 0..1 through the scene
 * update() must be a pure function of its arguments so any frame can be rendered in any order.
 * The camera frames `group` automatically, so builders only need to model around the origin.
 */
import { clamp, easeOutCubic, Easing, createRng } from '../assets/pe/ENGINE/animation/easing-core.js';

export function createSceneLibrary(THREE) {
  const std = (color, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.25, ...extra });
  const M = {
    steel: std(0x8d9aad, { metalness: 0.7, roughness: 0.35 }),
    iron: std(0x55627a, { metalness: 0.6, roughness: 0.5 }),
    copper: std(0xd1843f, { metalness: 0.85, roughness: 0.28 }),
    gold: std(0xd6b779, { metalness: 0.8, roughness: 0.3 }),
    navy: std(0x223354),
    wall: std(0xd9d4c8, { roughness: 0.85, metalness: 0 }),
    roof: std(0x9a4a35, { roughness: 0.7, metalness: 0 }),
    blue: std(0x3b82f6, { emissive: 0x2563eb, emissiveIntensity: 0.7 }),
    pulse: std(0xffd27a, { emissive: 0xffa726, emissiveIntensity: 1.9 }),
  };

  function mesh(geo, mat, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }
  const box = (w, h, d, mat, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
  const cyl = (rt, rb, h, mat, x, y, z, seg = 32) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z);

  /** Rod between two points (struts, cables, shafts). */
  function rod(a, b, radius, mat) {
    const from = new THREE.Vector3(...a);
    const dir = new THREE.Vector3(...b).sub(from);
    const m = cyl(radius, radius, dir.length(), mat, 0, 0, 0, 10);
    m.position.copy(from).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return m;
  }

  /** Text label as a camera-facing sprite. Fonts must be loaded before this runs. */
  function label(text, { height = 0.34, color = '#F5F3EE', bg = 'rgba(12,18,30,0.9)' } = {}) {
    const font = "800 64px Inter, 'Inter Ext', 'Noto Sans Telugu', sans-serif";
    const canvas = document.createElement('canvas');
    let g = canvas.getContext('2d');
    g.font = font;
    canvas.width = Math.ceil(g.measureText(String(text)).width) + 64;
    canvas.height = 116;
    g = canvas.getContext('2d');
    g.font = font;
    g.fillStyle = bg;
    g.beginPath();
    g.roundRect(0, 0, canvas.width, canvas.height, 26);
    g.fill();
    g.fillStyle = color;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(String(text), canvas.width / 2, canvas.height / 2 + 2);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, toneMapped: false })
    );
    sprite.scale.set((height * canvas.width) / canvas.height, height, 1);
    sprite.renderOrder = 20;
    return sprite;
  }

  /** Glowing beads that travel along a polyline. */
  function flowDots(parent, points, { count = 8, radius = 0.045, speed = 0.35 } = {}) {
    const path = new THREE.CurvePath();
    for (let i = 0; i < points.length - 1; i++) {
      path.add(new THREE.LineCurve3(new THREE.Vector3(...points[i]), new THREE.Vector3(...points[i + 1])));
    }
    const geo = new THREE.SphereGeometry(radius, 12, 12);
    const dots = Array.from({ length: count }, () => {
      const d = new THREE.Mesh(geo, M.pulse);
      parent.add(d);
      return d;
    });
    return (t) => dots.forEach((d, i) => d.position.copy(path.getPointAt((((t * speed + i / count) % 1) + 1) % 1)));
  }

  /** Staggered pop-in used by list-like scenes. */
  const pop = (local, index, gap = 0.35) => Math.max(0.001, Easing.easeOutBack(clamp((local - index * gap) / 0.5)));

  const hero = () => {
    const group = new THREE.Group();
    const core = mesh(new THREE.IcosahedronGeometry(0.75, 0), std(0xd6b779, { metalness: 0.75, roughness: 0.25, flatShading: true }));
    const rings = [1.15, 1.45, 1.75].map((r, i) => {
      const ring = mesh(new THREE.TorusGeometry(r, 0.025, 12, 120), i === 1 ? M.blue : M.steel);
      group.add(ring);
      return ring;
    });
    const rng = createRng(7);
    const sparks = Array.from({ length: 40 }, () => {
      const s = mesh(new THREE.SphereGeometry(0.02 + rng() * 0.025, 8, 8), M.pulse);
      s.userData = { r: 1.0 + rng() * 0.9, a: rng() * Math.PI * 2, y: (rng() - 0.5) * 2.2, v: 0.2 + rng() * 0.5 };
      group.add(s);
      return s;
    });
    group.add(core);
    return {
      group,
      update(t) {
        core.rotation.set(t * 0.3, t * 0.55, 0);
        core.scale.setScalar(pop(t, 0));
        rings.forEach((r, i) => r.rotation.set(Math.PI / 2 + Math.sin(t * 0.5 + i * 2) * 0.55, t * (0.25 + i * 0.1), 0));
        sparks.forEach((s) => {
          const { r, a, y, v } = s.userData;
          s.position.set(Math.cos(a + t * v) * r, y, Math.sin(a + t * v) * r);
        });
      },
    };
  };

  /** Generic process diagram: params.nodes = ["Phone", "Bank", "NPCI"]. Stacked top to bottom. */
  const flow = ({ nodes }) => {
    const group = new THREE.Group();
    const gap = 1.05;
    const top = ((nodes.length - 1) * gap) / 2;
    const blocks = nodes.map((name, i) => {
      const b = new THREE.Group();
      b.position.y = top - i * gap;
      b.add(box(2.1, 0.6, 0.5, M.navy));
      b.add(box(2.16, 0.06, 0.56, M.gold, 0, -0.31, 0));
      const l = label(name, { height: 0.32, bg: 'rgba(0,0,0,0)' });
      l.position.z = 0.3;
      b.add(l);
      group.add(b);
      return b;
    });
    const links = nodes.slice(1).map((_, i) => {
      const a = top - i * gap - 0.33;
      const c = top - (i + 1) * gap + 0.33;
      const link = new THREE.Group();
      link.add(rod([0, a, 0], [0, c, 0], 0.03, M.steel));
      const move = flowDots(link, [[0, a, 0], [0, c, 0]], { count: 3, radius: 0.07, speed: 0.9 });
      group.add(link);
      return { link, move };
    });
    return {
      group,
      update(t) {
        blocks.forEach((b, i) => b.scale.setScalar(pop(t, i, 0.45)));
        links.forEach((l, i) => {
          l.link.visible = t > (i + 1) * 0.45;
          l.move(t);
        });
      },
    };
  };

  /** params.items = [{label, value, display?}]. Heights are proportional to value. */
  const bars = ({ items }) => {
    const group = new THREE.Group();
    const max = Math.max(...items.map((i) => i.value));
    const gap = 1.0;
    const columns = items.map((item, i) => {
      const x = (i - (items.length - 1) / 2) * gap;
      const h = Math.max(0.08, (item.value / max) * 2.4);
      const col = box(0.6, 1, 0.6, i % 2 ? M.gold : M.blue, x, 0, 0);
      const value = label(item.display ?? item.value, { height: 0.28 });
      const name = label(item.label, { height: 0.24, bg: 'rgba(0,0,0,0)' });
      name.position.set(x, -0.3, 0.4);
      group.add(col, value, name);
      return { col, value, x, h };
    });
    group.add(box(items.length * gap + 0.2, 0.08, 0.9, M.iron, 0, -0.05, 0));
    return {
      group,
      update(t) {
        columns.forEach((c, i) => {
          const h = Math.max(0.001, c.h * easeOutCubic(clamp((t - 0.2 - i * 0.3) / 1.1)));
          c.col.scale.y = h;
          c.col.position.y = h / 2;
          c.value.position.set(c.x, h + 0.25, 0);
        });
      },
    };
  };

  /** params: {inputLabel, outputLabel, primaryTurns, secondaryTurns} */
  const transformer = ({ inputLabel = 'IN', outputLabel = 'OUT', primaryTurns = 6, secondaryTurns = 14 } = {}) => {
    const group = new THREE.Group();
    group.add(box(2.6, 0.45, 0.6, M.iron, 0, 1.15, 0), box(2.6, 0.45, 0.6, M.iron, 0, -1.15, 0));
    group.add(box(0.45, 1.9, 0.6, M.iron, -1.075, 0, 0), box(0.45, 1.9, 0.6, M.iron, 1.075, 0, 0));
    const coil = (x, turns) => {
      for (let i = 0; i < turns; i++) {
        const ring = mesh(new THREE.TorusGeometry(0.43, Math.min(0.065, 0.75 / turns), 10, 40), M.copper, x, -0.75 + (1.5 * i) / Math.max(1, turns - 1), 0);
        ring.rotation.x = Math.PI / 2;
        group.add(ring);
      }
    };
    coil(-1.075, primaryTurns);
    coil(1.075, secondaryTurns);
    const flux = flowDots(group, [[-1.075, -1.15, 0.36], [-1.075, 1.15, 0.36], [1.075, 1.15, 0.36], [1.075, -1.15, 0.36], [-1.075, -1.15, 0.36]], { count: 14, speed: 0.22 });
    const inL = label(inputLabel, { height: 0.3 });
    const outL = label(outputLabel, { height: 0.3, color: '#FFD27A' });
    inL.position.set(-1.075, -1.75, 0.3);
    outL.position.set(1.075, -1.75, 0.3);
    group.add(inL, outL);
    return { group, update: (t) => flux(t) };
  };

  /** Turbine wheel coupled to a generator. params: {turbineLabel, generatorLabel} */
  const turbine = ({ turbineLabel = 'Turbine', generatorLabel = 'Generator' } = {}) => {
    const group = new THREE.Group();
    const rotor = new THREE.Group();
    rotor.position.x = -1.1;
    const hub = cyl(0.25, 0.25, 0.4, M.gold, 0, 0, 0);
    hub.rotation.z = Math.PI / 2;
    rotor.add(hub);
    for (let i = 0; i < 14; i++) {
      const arm = new THREE.Group();
      arm.rotation.x = (i / 14) * Math.PI * 2;
      const blade = box(0.07, 0.85, 0.24, M.steel, 0, 0.62, 0);
      blade.rotation.y = 0.5;
      arm.add(blade);
      rotor.add(arm);
    }
    const shaft = rod([-1.1, 0, 0], [0.5, 0, 0], 0.09, M.steel);
    const casing = mesh(new THREE.CylinderGeometry(0.72, 0.72, 1.2, 48, 1, true, Math.PI * 0.75, Math.PI * 1.5), std(0x223354, { side: THREE.DoubleSide }), 1.05, 0, 0);
    casing.rotation.z = Math.PI / 2;
    const windings = new THREE.Group();
    windings.position.x = 1.05;
    for (let i = 0; i < 10; i++) {
      const arm = new THREE.Group();
      arm.rotation.x = (i / 10) * Math.PI * 2;
      arm.add(box(0.9, 0.1, 0.16, M.copper, 0, 0.42, 0));
      windings.add(arm);
    }
    const stand = [box(0.3, 0.55, 0.5, M.iron, -0.35, -0.55, 0), box(1.0, 0.3, 0.7, M.iron, 1.05, -0.9, 0)];
    const tl = label(turbineLabel, { height: 0.28 });
    const gl = label(generatorLabel, { height: 0.28 });
    tl.position.set(-1.1, 1.4, 0);
    gl.position.set(1.05, -1.35, 0);
    group.add(rotor, shaft, casing, windings, ...stand, tl, gl);
    return {
      group,
      update(t) {
        const angle = t * 2.4;
        rotor.rotation.x = angle;
        windings.rotation.x = angle;
      },
    };
  };

  /** Pylons carrying power. params: {voltageLabel} */
  const transmission = ({ voltageLabel = '400 kV' } = {}) => {
    const group = new THREE.Group();
    const xs = [-2.0, 0, 2.0];
    for (const x of xs) {
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) group.add(rod([x + sx * 0.4, 0, sz * 0.3], [x + sx * 0.08, 2.3, sz * 0.08], 0.03, M.steel));
      for (const y of [0.6, 1.2, 1.8]) group.add(rod([x - 0.3, y, 0.2], [x + 0.3, y, 0.2], 0.018, M.steel));
      group.add(rod([x, 2.2, -0.55], [x, 2.2, 0.55], 0.035, M.steel));
    }
    const movers = [-0.5, 0.5].map((z) => {
      const pts = [];
      for (let s = 0; s < xs.length - 1; s++) {
        for (let i = 0; i <= 12; i++) {
          const u = i / 12;
          pts.push([xs[s] + (xs[s + 1] - xs[s]) * u, 2.1 - Math.sin(u * Math.PI) * 0.25, z]);
        }
      }
      for (let i = 0; i < pts.length - 1; i++) if (pts[i][0] !== pts[i + 1][0]) group.add(rod(pts[i], pts[i + 1], 0.012, M.iron));
      return flowDots(group, pts, { count: 9, speed: 0.28 });
    });
    const v = label(voltageLabel, { height: 0.36, color: '#FFD27A' });
    v.position.set(0, 2.85, 0);
    group.add(v);
    return { group, update: (t) => movers.forEach((m) => m(t)) };
  };

  /** A house whose bulb switches on part-way through. params: {supplyLabel} */
  const home = ({ supplyLabel = '230 V' } = {}) => {
    const group = new THREE.Group();
    group.add(box(2.8, 0.15, 1.8, M.iron, 0, -0.08, 0), box(2.6, 1.8, 0.12, M.wall, 0, 0.9, -0.75), box(0.12, 1.8, 1.5, M.wall, -1.24, 0.9, 0));
    for (const side of [-1, 1]) {
      const slab = box(1.65, 0.12, 1.8, M.roof, side * 0.68, 2.22, 0);
      slab.rotation.z = -side * 0.55;
      group.add(slab);
    }
    const bulbMat = std(0x555555, { emissive: 0xffc15a, emissiveIntensity: 0 });
    const bulb = mesh(new THREE.SphereGeometry(0.18, 24, 24), bulbMat, 0.25, 1.25, 0);
    const light = new THREE.PointLight(0xffc15a, 0, 4, 2);
    light.position.copy(bulb.position);
    const toggle = box(0.2, 0.3, 0.08, M.navy, -0.8, 0.8, -0.66);
    const knob = box(0.08, 0.14, 0.06, M.gold, -0.8, 0.8, -0.6);
    group.add(bulb, light, toggle, knob, rod([0.25, 1.43, 0], [0.25, 1.95, 0], 0.012, M.iron));
    const supply = flowDots(group, [[-2.0, 0.3, 0.4], [-1.3, 0.3, 0.4], [-1.3, 0.8, -0.55], [-0.8, 0.8, -0.55], [-0.8, 1.9, -0.55], [0.25, 1.9, 0], [0.25, 1.45, 0]], { count: 10, speed: 0.3 });
    const s = label(supplyLabel, { height: 0.32, color: '#FFD27A' });
    s.position.set(0, -0.55, 0.9);
    group.add(s);
    return {
      group,
      update(t, progress) {
        const on = easeOutCubic(clamp((progress - 0.35) / 0.15));
        bulbMat.emissiveIntensity = on * 2.2;
        light.intensity = on * 1.4;
        knob.position.y = 0.74 + on * 0.12;
        supply(t);
      },
    };
  };

  return { hero, flow, bars, transformer, turbine, transmission, home };
}
