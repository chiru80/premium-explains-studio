/**
 * PREMIUM EXPLAINS — Deterministic Motion Infographic System
 * Adapted & unified from doorlessai/explainer-video (MIT: stat-chart-race, swiss-kinetic,
 * wealth-compounding, before-after-ux-slider, cinema-fx).
 * Pure deterministic rendering at any time `t` across 9:16 and 16:9 safe zones,
 * using PREMIUM EXPLAINS typography (Noto Sans Telugu + Inter) and brand colors.
 */
import { clamp, lerp, smoothstep, easeOutCubic, spring } from '../animation/easing-core.js';

export const BRAND_COLORS = {
  obsidian: '#101216',
  midnightNavy: '#142238',
  electricBlue: '#3B82F6',
  champagneGold: '#D6B779',
  warmWhite: '#F5F3EE',
  mutedGrey: '#9CA3AF',
  emerald: '#22C55E',
  amber: '#F59E0B',
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/**
 * Draw animated horizontal ranked comparison bars (adapted from stat-chart-race).
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} rect - { x, y, w, h }
 * @param {number} progress - [0..1]
 * @param {object} cfg - { title, subtitle, rows: [{ label, value, maxVal, unit, accent }] }
 */
export function drawRankedBarChart(ctx, rect, progress, cfg = {}) {
  const { x, y, w, h } = rect;
  const p = clamp(progress, 0, 1);
  const { title = '', subtitle = '', rows = [] } = cfg;

  ctx.save();
  // Glass Obsidian-Navy Container
  ctx.fillStyle = 'rgba(16, 20, 30, 0.90)';
  roundRect(ctx, x, y, w, h, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(214, 183, 121, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  let topOffset = y + 54;
  if (title) {
    ctx.font = '800 32px "Noto Sans Telugu", "Inter", sans-serif';
    ctx.fillStyle = BRAND_COLORS.warmWhite;
    ctx.fillText(title, x + 38, topOffset);
    topOffset += 38;
  }
  if (subtitle) {
    ctx.font = '600 20px "Noto Sans Telugu", "Inter", sans-serif';
    ctx.fillStyle = BRAND_COLORS.champagneGold;
    ctx.fillText(subtitle, x + 38, topOffset);
    topOffset += 34;
  } else {
    topOffset += 12;
  }

  const availH = y + h - 32 - topOffset;
  const rowStep = availH / Math.max(1, rows.length);
  const barAreaX = x + 38;
  const barMaxW = w - 220;

  rows.forEach((row, idx) => {
    const delay = idx * 0.14;
    const localU = clamp((p - delay) / Math.max(0.25, 1 - rows.length * 0.10), 0, 1);
    const barSpring = clamp(spring(localU * 3.8), 0, 1.04);
    const ry = topOffset + idx * rowStep;

    ctx.font = '700 22px "Noto Sans Telugu", "Inter", sans-serif';
    ctx.fillStyle = BRAND_COLORS.warmWhite;
    ctx.fillText(row.label, barAreaX, ry + 20);

    // Track
    const trackY = ry + 32;
    const trackH = Math.min(24, rowStep * 0.36);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    roundRect(ctx, barAreaX, trackY, barMaxW, trackH, trackH * 0.5);
    ctx.fill();

    // Animated Fill
    const ratio = clamp((row.value || 0) / Math.max(1e-4, row.maxVal || 100), 0, 1);
    const fillW = Math.max(trackH, barMaxW * ratio * clamp(barSpring, 0, 1));
    ctx.fillStyle = row.accent || BRAND_COLORS.electricBlue;
    roundRect(ctx, barAreaX, trackY, fillW, trackH, trackH * 0.5);
    ctx.fill();

    // Tabular animated numeric readout
    const curVal = lerp(0, row.value || 0, easeOutCubic(localU));
    const decimals = row.decimals ?? 0;
    const disp = `${curVal.toFixed(decimals)}${row.unit || ''}`;
    ctx.font = '800 26px "Inter", sans-serif';
    ctx.fillStyle = row.accent || BRAND_COLORS.champagneGold;
    ctx.textAlign = 'right';
    ctx.fillText(disp, x + w - 38, trackY + trackH * 0.78);
    ctx.textAlign = 'left';
  });

  ctx.restore();
}

/**
 * Draw animated multi-stage growth / compounding line chart (adapted from wealth-compounding).
 */
export function drawAnimatedCurveCard(ctx, rect, progress, cfg = {}) {
  const { x, y, w, h } = rect;
  const p = easeOutCubic(clamp(progress, 0, 1));
  const { title = '', points = [], color = BRAND_COLORS.electricBlue, yLabel = '' } = cfg;

  ctx.save();
  ctx.fillStyle = 'rgba(16, 20, 30, 0.90)';
  roundRect(ctx, x, y, w, h, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  if (title) {
    ctx.font = '800 28px "Noto Sans Telugu", "Inter", sans-serif';
    ctx.fillStyle = BRAND_COLORS.warmWhite;
    ctx.fillText(title, x + 36, y + 48);
  }
  if (yLabel) {
    ctx.font = '600 18px "Inter", sans-serif';
    ctx.fillStyle = BRAND_COLORS.mutedGrey;
    ctx.fillText(yLabel, x + 36, y + 78);
  }

  const gx = x + 46, gy = y + 98, gw = w - 92, gh = h - 146;
  // Subtle baseline & grid ticks
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 3; i++) {
    const yy = gy + (gh * i) / 3;
    ctx.beginPath();
    ctx.moveTo(gx, yy);
    ctx.lineTo(gx + gw, yy);
    ctx.stroke();
  }

  if (points.length >= 2) {
    const maxN = points.length - 1;
    const drawU = p * maxN;
    ctx.beginPath();
    for (let i = 0; i <= Math.floor(drawU); i++) {
      const px = gx + (i / maxN) * gw;
      const py = gy + gh * (1 - clamp(points[i].norm, 0, 1));
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    const i0 = Math.min(maxN - 1, Math.floor(drawU));
    const f = drawU - i0;
    const tipX = gx + ((i0 + f) / maxN) * gw;
    const tipY = gy + gh * (1 - clamp(lerp(points[i0].norm, points[Math.min(maxN, i0 + 1)].norm, f), 0, 1));
    ctx.lineTo(tipX, tipY);

    ctx.strokeStyle = color;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Glowing tip dot
    ctx.beginPath();
    ctx.arc(tipX, tipY, 8, 0, Math.PI * 2);
    ctx.fillStyle = BRAND_COLORS.champagneGold;
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Draw editorial Split / Before-After Comparison Slider (adapted from before-after-ux-slider).
 */
export function drawComparisonSplitCard(ctx, rect, wipeProgress, cfg = {}) {
  const { x, y, w, h } = rect;
  const { leftTitle = 'BEFORE', leftStat = '', rightTitle = 'AFTER', rightStat = '' } = cfg;
  const splitX = x + w * lerp(0.18, 0.52, smoothstep(0.05, 0.75, wipeProgress));

  ctx.save();
  roundRect(ctx, x, y, w, h, 22);
  ctx.clip();

  // Left half
  ctx.fillStyle = '#191D26';
  ctx.fillRect(x, y, splitX - x, h);
  // Right half
  ctx.fillStyle = '#122238';
  ctx.fillRect(splitX, y, x + w - splitX, h);

  ctx.font = '800 22px "Inter", sans-serif';
  ctx.fillStyle = BRAND_COLORS.mutedGrey;
  ctx.fillText(leftTitle, x + 28, y + 48);
  ctx.font = '800 32px "Noto Sans Telugu", "Inter", sans-serif';
  ctx.fillStyle = BRAND_COLORS.warmWhite;
  ctx.fillText(leftStat, x + 28, y + 96);

  ctx.font = '800 22px "Inter", sans-serif';
  ctx.fillStyle = BRAND_COLORS.electricBlue;
  ctx.fillText(rightTitle, splitX + 28, y + 48);
  ctx.font = '800 32px "Noto Sans Telugu", "Inter", sans-serif';
  ctx.fillStyle = BRAND_COLORS.champagneGold;
  ctx.fillText(rightStat, splitX + 28, y + 96);

  // Divider bar
  ctx.strokeStyle = BRAND_COLORS.champagneGold;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(splitX, y);
  ctx.lineTo(splitX, y + h);
  ctx.stroke();

  ctx.restore();
}
