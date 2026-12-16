/**
 * Engine 2.5: Minimal World-Space Spatial Arrows & Unobtrusive Micro-Callouts
 * Replaces bulky HUD title cards so the 3D scene breathes edge-to-edge while keeping engineering clarity.
 */
import { clamp, subRange, windowEnvelope } from '../animation/easing-core.js';

/**
 * Builds world-space 3D arrows (`up`, `down`, `forward`, `torque`) anchored right beside active machinery.
 * Each spec: { type: 'up'|'down'|'forward'|'torque', pos: [x,y,z], rotY?: number, scale?: number,
 *              color?: hex, start: number, end: number, amp?: number }
 */
export function createWorldSpaceArrows(THREE, specs = []) {
  const root = new THREE.Group();
  const entries = [];

  const upShaftGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.9, 12);
  const upHeadGeo = new THREE.ConeGeometry(0.18, 0.34, 14);
  const torqueArcGeo = new THREE.TorusGeometry(0.65, 0.048, 10, 28, Math.PI * 1.45);
  const torqueHeadGeo = new THREE.ConeGeometry(0.14, 0.28, 12);

  specs.forEach((sp) => {
    const g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({
      color: sp.color ?? 0x93c5fd,
      transparent: true,
      opacity: 0,
      toneMapped: false,
    });

    let spinNode = null;
    if (sp.type === 'torque') {
      spinNode = new THREE.Group();
      const arc = new THREE.Mesh(torqueArcGeo, mat);
      const head = new THREE.Mesh(torqueHeadGeo, mat);
      const endAng = Math.PI * 1.45;
      head.position.set(Math.cos(endAng) * 0.65, Math.sin(endAng) * 0.65, 0);
      head.rotation.z = endAng + Math.PI * 0.5;
      spinNode.add(arc, head);
      g.add(spinNode);
    } else {
      const arrowGroup = new THREE.Group();
      const shaft = new THREE.Mesh(upShaftGeo, mat);
      shaft.position.y = -0.15;
      const head = new THREE.Mesh(upHeadGeo, mat);
      head.position.y = 0.45;
      arrowGroup.add(shaft, head);
      if (sp.type === 'down') arrowGroup.rotation.z = Math.PI;
      else if (sp.type === 'forward') arrowGroup.rotation.x = Math.PI * 0.5;
      g.add(arrowGroup);
    }

    g.position.set(...sp.pos);
    if (sp.rotY) g.rotation.y = sp.rotY;
    g.scale.setScalar(sp.scale ?? 1.0);
    g.visible = false;
    root.add(g);
    entries.push({ ...sp, g, spinNode, mat, basePos: [...sp.pos] });
  });

  function update(t) {
    entries.forEach((e) => {
      const env = windowEnvelope(t, e.start, e.end, e.fade ?? 0.28);
      if (env <= 0.01) {
        e.g.visible = false;
        return;
      }
      e.g.visible = true;
      e.mat.opacity = env * (e.maxOpacity ?? 0.92);
      const bob = Math.sin(t * 4.5) * (e.amp ?? 0.12);
      if (e.type === 'torque' && e.spinNode) {
        e.spinNode.rotation.z = t * (e.spinSpeed ?? 2.2);
      } else if (e.type === 'forward') {
        e.g.position.z = e.basePos[2] + bob;
      } else {
        e.g.position.y = e.basePos[1] + (e.type === 'down' ? -bob : bob);
      }
    });
  }

  return { group: root, update };
}

/**
 * Unobtrusive floating bottom/side micro-pill callouts (non-blocking alternative to full-width HUD headers).
 */
export function createMinimalPillHud(items = []) {
  const bound = items.map((it) => ({ ...it, el: document.getElementById(it.id) })).filter((x) => x.el);
  function update(t) {
    for (const item of bound) {
      const op = windowEnvelope(t, item.start, item.end, item.fade ?? 0.25);
      item.el.style.opacity = op.toFixed(3);
      const slide = (1 - clamp(subRange(t, item.start, item.start + 0.3))) * 10;
      item.el.style.transform = `translate3d(0, ${slide.toFixed(2)}px, 0)`;
    }
  }
  return { update };
}
