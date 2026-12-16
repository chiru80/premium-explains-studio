/**
 * PREMIUM EXPLAINS — Automated Scene-Level Visual & Layout Quality Gate
 * Inspired by explainer-video/core/render/readcheck.mjs.
 * Validates:
 *  1. Text bounding boxes stay within safe viewport margins (1080x1920 and 1920x1080).
 *  2. Pairwise text-on-text overlap ratio remains <= 0.32 (catches subtitle vs 3D HUD collisions).
 *  3. Pure-function determinism check (scans scene JS files for forbidden Math.random / Date.now).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function computeOverlapRatio(a, b) {
  const ix0 = Math.max(a.x0, b.x0);
  const iy0 = Math.max(a.y0, b.y0);
  const ix1 = Math.min(a.x1, b.x1);
  const iy1 = Math.min(a.y1, b.y1);
  const iw = Math.max(0, ix1 - ix0);
  const ih = Math.max(0, iy1 - iy0);
  const inter = iw * ih;
  if (inter <= 0) return 0;
  const areaA = Math.max(1, (a.x1 - a.x0) * (a.y1 - a.y0));
  const areaB = Math.max(1, (b.x1 - b.x0) * (b.y1 - b.y0));
  return inter / Math.min(areaA, areaB);
}

export function auditTextLayoutSnapshot(snap, { edgePad = 14, maxOverlap = 0.32 } = {}) {
  const issues = [];
  for (const box of snap.texts || []) {
    if ((box.alpha ?? 1) < 0.45) continue;
    if (box.x0 < edgePad || box.x1 > snap.width - edgePad || box.y0 < edgePad || box.y1 > snap.height - edgePad) {
      issues.push(`[t=${snap.time}s] Text out of bounds: "${box.text}" (${box.x0},${box.y0})-(${box.x1},${box.y1}) in ${snap.width}x${snap.height}`);
    }
  }
  const texts = snap.texts || [];
  for (let i = 0; i < texts.length; i++) {
    for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i];
      const b = texts[j];
      if ((a.alpha ?? 1) < 0.55 || (b.alpha ?? 1) < 0.55) continue;
      const ratio = computeOverlapRatio(a, b);
      if (ratio > maxOverlap) {
        issues.push(`[t=${snap.time}s] Text overlap ${Math.round(ratio * 100)}%: "${a.text}" vs "${b.text}"`);
      }
    }
  }
  return { passed: issues.length === 0, issues };
}

export function auditSourceDeterminism(dirPath) {
  const violations = [];
  const exts = new Set(['.js', '.mjs']);
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === 'node_modules' || entry.name === 'vendor' || entry.name === '.hyperframes') continue;
        walk(full);
      } else if (exts.has(path.extname(entry.name)) && entry.name !== 'scene-qa-gate.mjs') {
        const raw = fs.readFileSync(full, 'utf8');
        const codeOnly = raw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
        if (/\bMath\.random\s*\(/.test(codeOnly)) violations.push(`${full}: contains non-deterministic Math.random()`);
        if (/\bDate\.now\s*\(/.test(codeOnly)) violations.push(`${full}: contains non-deterministic Date.now()`);
      }
    }
  }
  walk(dirPath);
  return { passed: violations.length === 0, violations };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const target = process.argv[2] || '.';
  const res = auditSourceDeterminism(path.resolve(target));
  console.log(JSON.stringify(res, null, 2));
  if (!res.passed) process.exit(1);
}
