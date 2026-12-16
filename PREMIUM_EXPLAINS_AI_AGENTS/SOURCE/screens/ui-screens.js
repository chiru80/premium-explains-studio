/**
 * Deterministic 2K Studio Monitor & App UI Renderers for AI Agents Episode
 * Zero wall-clock timers, zero real PII, frame-exact sync to scene-timings.json.
 */

function clamp01(v) { return Math.max(0, Math.min(1, v)); }
function smoothstep(a, b, x) {
  const u = clamp01((x - a) / Math.max(1e-5, b - a));
  return u * u * (3 - 2 * u);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawCursor(ctx, x, y, clickPulse = 0, tint = '#3B82F6') {
  ctx.save();
  if (clickPulse > 0) {
    const rad = 14 + (1 - clickPulse) * 44;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.strokeStyle = tint;
    ctx.globalAlpha = clickPulse * 0.85;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.globalAlpha = clickPulse * 0.22;
    ctx.fillStyle = tint;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.translate(x, y);
  // Subtle AI telemetry aura behind cursor
  const g = ctx.createRadialGradient(8, 10, 2, 8, 10, 34);
  g.addColorStop(0, `${tint}66`);
  g.addColorStop(1, `${tint}00`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(8, 10, 34, 0, Math.PI * 2);
  ctx.fill();

  // Sharp vector pointer
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 34);
  ctx.lineTo(9, 25);
  ctx.lineTo(17, 40);
  ctx.lineTo(23, 37);
  ctx.lineTo(15, 22);
  ctx.lineTo(26, 20);
  ctx.closePath();
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 10;
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = '#101216';
  ctx.stroke();
  ctx.restore();
}

function typedSlice(str, p) {
  const n = Math.floor(clamp01(p) * str.length);
  return str.slice(0, n);
}

export function drawStudioDisplay(ctx, W, H, t, timings) {
  ctx.clearRect(0, 0, W, H);

  // Subtle architectural obsidian-navy OS desktop gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0D131F');
  bg.addColorStop(0.55, '#132035');
  bg.addColorStop(1, '#090D16');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Faint radial ambient light on desktop
  const rad = ctx.createRadialGradient(W * 0.72, H * 0.25, 40, W * 0.72, H * 0.25, W * 0.7);
  rad.addColorStop(0, 'rgba(59, 130, 246, 0.16)');
  rad.addColorStop(1, 'rgba(16, 18, 22, 0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, W, H);

  // Top macOS/Workstation Menu Bar
  ctx.fillStyle = 'rgba(12, 16, 24, 0.78)';
  ctx.fillRect(0, 0, W, 52);
  ctx.fillStyle = '#D6B779';
  ctx.beginPath();
  ctx.arc(36, 26, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '700 22px Inter, Arial, sans-serif';
  ctx.fillStyle = '#F5F3EE';
  ctx.fillText('AI AGENT WORKSPACE', 58, 34);
  ctx.font = '600 20px Inter, Arial, sans-serif';
  ctx.fillStyle = '#9CA3AF';
  ctx.textAlign = 'right';
  ctx.fillText('SANDBOX SESSION · ACTIVE', W - 34, 34);
  ctx.textAlign = 'left';

  // Determine mode by exact timeline scene windows
  const s01End = timings?.scenes?.['01']?.end_time ?? 7.07;
  const s04Start = timings?.scenes?.['04']?.start_time ?? 23.20;
  const s04End = timings?.scenes?.['04']?.end_time ?? 32.43;
  const s07Start = timings?.scenes?.['07']?.start_time ?? 50.63;
  const s07End = timings?.scenes?.['07']?.end_time ?? 59.20;
  const s08Start = timings?.scenes?.['08']?.start_time ?? 59.20;
  const s09Start = timings?.scenes?.['09']?.start_time ?? 66.47;

  if (t < s04Start) {
    // SCENE 01 HOOK (0 -> 7.07s) & resting desktop between 7->23s
    drawHookBrowser(ctx, W, H, Math.min(t, s01End));
  } else if (t < s07Start) {
    // SCENE 04 LIVE BROWSER EXECUTION (23.20 -> 32.43s)
    const isl = timings?.scenes?.['04']?.islands || [];
    drawLiveBrowserScene04(ctx, W, H, t, s04Start, isl);
  } else if (t < s08Start) {
    // SCENE 07 RISKS (50.63 -> 59.20s)
    const isl = timings?.scenes?.['07']?.islands || [];
    drawRiskScene07(ctx, W, H, t, s07Start, isl);
  } else if (t < s09Start) {
    // SCENE 08 HUMAN SUPERVISION GUARDRAIL (59.20 -> 66.47s)
    const isl = timings?.scenes?.['08']?.islands || [];
    drawSupervisionScene08(ctx, W, H, t, s08Start, isl);
  } else {
    // SCENE 09 HUMAN + AI COLLABORATION FUTURE (66.47 -> 72.87s+)
    drawCollaborationScene09(ctx, W, H, t, s09Start);
  }

  // Subtle glass OS dock at bottom
  const dockW = 540;
  const dockX = (W - dockW) * 0.5;
  const dockY = H - 78;
  ctx.fillStyle = 'rgba(20, 30, 48, 0.85)';
  roundRect(ctx, dockX, dockY, dockW, 56, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const dockColors = ['#3B82F6', '#D6B779', '#22C55E', '#60A5FA', '#9CA3AF', '#F59E0B'];
  dockColors.forEach((col, i) => {
    ctx.fillStyle = col;
    roundRect(ctx, dockX + 34 + i * 82, dockY + 11, 40, 34, 9);
    ctx.fill();
  });
}

function drawHookBrowser(ctx, W, H, t) {
  const openP = smoothstep(0.35, 1.55, t);
  const scale = 0.86 + 0.14 * openP;
  const alpha = smoothstep(0.2, 0.9, t);

  ctx.save();
  ctx.translate(W * 0.5, H * 0.51);
  ctx.scale(scale, scale);
  ctx.translate(-W * 0.5, -H * 0.51);
  ctx.globalAlpha = alpha;

  const bx = 130, by = 105, bw = W - 260, bh = H - 235;
  // Window shadow + chassis
  ctx.fillStyle = '#0F172A';
  roundRect(ctx, bx, by, bw, bh, 22);
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Browser chrome header + URL bar
  ctx.fillStyle = '#1E293B';
  roundRect(ctx, bx, by, bw, 86, [22, 22, 0, 0]);
  ctx.fill();
  ['#EF4444', '#F59E0B', '#22C55E'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(bx + 38 + i * 28, by + 43, 9, 0, Math.PI * 2);
    ctx.fill();
  });

  // Address bar
  ctx.fillStyle = '#0B1220';
  roundRect(ctx, bx + 155, by + 18, bw - 220, 50, 14);
  ctx.fill();
  ctx.font = '600 24px Inter, Arial, sans-serif';
  ctx.fillStyle = '#93C5FD';
  const url = typedSlice('portal.workspace-demo.in/booking', smoothstep(0.6, 2.1, t));
  ctx.fillText(url, bx + 185, by + 51);

  // Form Content inside Browser
  ctx.font = '700 34px Inter, Arial, sans-serif';
  ctx.fillStyle = '#F5F3EE';
  ctx.fillText('Automated Travel Request', bx + 72, by + 156);
  ctx.font = '500 21px Inter, Arial, sans-serif';
  ctx.fillStyle = '#9CA3AF';
  ctx.fillText('AI Agent Session · Auto-filling portal fields', bx + 72, by + 194);

  const fields = [
    { label: 'TASK CATEGORY', val: 'Client Visit · Bengaluru', p: smoothstep(2.0, 3.0, t) },
    { label: 'ESTIMATED BUDGET', val: '₹ 4,800 · Verified Policy', p: smoothstep(3.0, 4.1, t) },
    { label: 'BOOKING WINDOW', val: '18 Dec · Morning Slot', p: smoothstep(4.0, 4.95, t) },
  ];

  fields.forEach((f, idx) => {
    const fy = by + 230 + idx * 116;
    ctx.font = '700 18px Inter, Arial, sans-serif';
    ctx.fillStyle = '#D6B779';
    ctx.fillText(f.label, bx + 72, fy);

    ctx.fillStyle = '#162033';
    roundRect(ctx, bx + 72, fy + 14, bw - 144, 64, 12);
    ctx.fill();
    ctx.strokeStyle = f.p > 0.05 && f.p < 0.99 ? '#3B82F6' : '#334155';
    ctx.lineWidth = f.p > 0.05 && f.p < 0.99 ? 3.5 : 2;
    ctx.stroke();

    ctx.font = '600 27px Inter, Arial, sans-serif';
    ctx.fillStyle = '#F5F3EE';
    const txt = typedSlice(f.val, f.p);
    ctx.fillText(txt + (f.p > 0.05 && f.p < 0.98 ? '|' : ''), bx + 98, fy + 56);
  });

  // Submit Button
  const btnX = bx + bw - 390, btnY = by + bh - 122, btnW = 318, btnH = 74;
  const clickT = smoothstep(5.15, 5.55, t);
  const submitted = t >= 5.45;
  ctx.fillStyle = submitted ? '#22C55E' : '#3B82F6';
  roundRect(ctx, btnX, btnY, btnW, btnH, 16);
  ctx.fill();
  ctx.font = '800 26px Inter, Arial, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.fillText(submitted ? '✓ COMPLETED' : 'SUBMIT REQUEST', btnX + btnW * 0.5, btnY + 46);
  ctx.textAlign = 'left';

  // Animated AI Cursor gliding to Submit Button
  const curP = smoothstep(4.2, 5.2, t);
  const cx = bx + 260 + (btnX + btnW * 0.55 - (bx + 260)) * curP;
  const cy = by + 350 + (btnY + 34 - (by + 350)) * curP;
  const pulse = t > 5.20 && t < 5.75 ? 1 - (t - 5.20) / 0.55 : 0;
  drawCursor(ctx, cx, cy, pulse, '#3B82F6');

  // Top-right autonomous completion toast
  const toastP = smoothstep(5.60, 6.20, t);
  if (toastP > 0.01) {
    ctx.save();
    ctx.globalAlpha = toastP;
    const tx = bx + bw - 515, ty = by + 112 + (1 - toastP) * 20;
    ctx.fillStyle = '#064E3B';
    roundRect(ctx, tx, ty, 458, 76, 16);
    ctx.fill();
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.font = '800 23px Inter, Arial, sans-serif';
    ctx.fillStyle = '#A7F3D0';
    ctx.fillText('✓ TASK EXECUTED AUTONOMOUSLY', tx + 24, ty + 47);
    ctx.restore();
  }
  ctx.restore();
}

function drawLiveBrowserScene04(ctx, W, H, t, s04Start, islands) {
  // Island anchors mapped tightly to speech
  const tOpen = islands[1]?.start ?? s04Start + 0.9;
  const tObserve = islands[2]?.start ?? s04Start + 2.6;
  const tIdentify = islands[3]?.start ?? s04Start + 4.5;
  const tClick = islands[4]?.start ?? s04Start + 6.3;
  const tType = islands[5]?.start ?? s04Start + 7.7;

  const bx = 95, by = 82, bw = W - 190, bh = H - 195;
  ctx.fillStyle = '#0F172A';
  roundRect(ctx, bx, by, bw, bh, 22);
  ctx.fill();
  ctx.strokeStyle = '#3B82F6';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Header bar
  ctx.fillStyle = '#1E293B';
  roundRect(ctx, bx, by, bw, 82, [22, 22, 0, 0]);
  ctx.fill();
  ctx.fillStyle = '#0B1220';
  roundRect(ctx, bx + 135, by + 16, bw - 220, 50, 14);
  ctx.fill();
  ctx.font = '600 24px Inter, Arial, sans-serif';
  ctx.fillStyle = '#60A5FA';
  ctx.fillText(typedSlice('https://portal.demo-workspace.in/orders', smoothstep(tOpen - 0.1, tOpen + 1.1, t)), bx + 164, by + 49);

  // Dashboard Cards inside Portal
  ctx.font = '800 34px Inter, Arial, sans-serif';
  ctx.fillStyle = '#F5F3EE';
  ctx.fillText('Operations Portal · Quick Order', bx + 62, by + 148);

  // Target CTA button inside UI
  const targetX = bx + bw - 400, targetY = by + 102, targetW = 338, targetH = 74;
  const clicked = t >= tClick + 0.25;
  ctx.fillStyle = clicked ? '#2563EB' : '#3B82F6';
  roundRect(ctx, targetX, targetY, targetW, targetH, 16);
  ctx.fill();
  ctx.font = '800 25px Inter, Arial, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.fillText('+ NEW BOOKING', targetX + targetW * 0.5, targetY + 46);
  ctx.textAlign = 'left';

  // UI Table rows below
  for (let r = 0; r < 3; r++) {
    const ry = by + 215 + r * 110;
    ctx.fillStyle = '#162238';
    roundRect(ctx, bx + 62, ry, bw - 124, 88, 14);
    ctx.fill();
    ctx.font = '600 23px Inter, Arial, sans-serif';
    ctx.fillStyle = '#9CA3AF';
    ctx.fillText(`ORDER #104${r + 1} · Logistics Dispatch Ready`, bx + 92, ry + 53);
  }

  // Beat 2: AI Observes Screen (Vision scan sweep & DOM bounding boxes)
  const scanP = smoothstep(tObserve, tObserve + 1.5, t);
  if (t >= tObserve && t < tClick + 0.2) {
    const sy = by + 90 + scanP * (bh - 130);
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(bx + 24, sy);
    ctx.lineTo(bx + bw - 24, sy);
    ctx.stroke();

    // Subtle UI bounding boxes revealed during scan
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(bx + 135, by + 16, bw - 220, 50);
    ctx.strokeRect(bx + 62, by + 215, bw - 124, 88);
    ctx.restore();
  }

  // Beat 3: Target Button Identified reticle
  const idAlpha = smoothstep(tIdentify, tIdentify + 0.45, t) * (1 - smoothstep(tClick + 0.65, tClick + 1.0, t));
  if (idAlpha > 0.02) {
    ctx.save();
    ctx.globalAlpha = idAlpha;
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 5;
    roundRect(ctx, targetX - 10, targetY - 10, targetW + 20, targetH + 20, 20);
    ctx.stroke();
    ctx.fillStyle = '#D6B779';
    roundRect(ctx, targetX + 18, targetY - 46, 290, 32, 8);
    ctx.fill();
    ctx.font = '800 18px Inter, Arial, sans-serif';
    ctx.fillStyle = '#101216';
    ctx.fillText('TARGET LOCKED · btn_book', targetX + 34, targetY - 24);
    ctx.restore();
  }

  // Beat 5: Modal Form Opens After Click -> Live Typing
  const modalP = smoothstep(tClick + 0.28, tClick + 0.72, t);
  if (modalP > 0.01) {
    ctx.save();
    ctx.globalAlpha = modalP;
    const mx = bx + 180, my = by + 210, mw = bw - 360, mh = 420;
    ctx.fillStyle = 'rgba(10, 15, 28, 0.96)';
    roundRect(ctx, mx, my, mw, mh, 20);
    ctx.fill();
    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.font = '800 28px Inter, Arial, sans-serif';
    ctx.fillStyle = '#F5F3EE';
    ctx.fillText('New Booking Form', mx + 44, my + 60);

    const fields = [
      { lbl: 'ITEM / ROUTE', txt: 'Hyderabad → Bengaluru', p: smoothstep(tType - 0.05, tType + 0.65, t) },
      { lbl: 'ASSIGNED DISPATCH', txt: 'Verified Slot · Morning 09:30', p: smoothstep(tType + 0.45, tType + 1.15, t) },
    ];
    fields.forEach((f, idx) => {
      const fy = my + 100 + idx * 130;
      ctx.font = '700 18px Inter, Arial, sans-serif';
      ctx.fillStyle = '#D6B779';
      ctx.fillText(f.lbl, mx + 44, fy);
      ctx.fillStyle = '#17253B';
      roundRect(ctx, mx + 44, fy + 16, mw - 88, 66, 12);
      ctx.fill();
      ctx.strokeStyle = '#3B82F6';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.font = '600 26px Inter, Arial, sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(typedSlice(f.txt, f.p) + (f.p > 0.02 && f.p < 0.98 ? '|' : ''), mx + 68, fy + 59);
    });
    ctx.restore();
  }

  // Beat 4: Cursor glides onto [ + NEW BOOKING ] & clicks
  const glideP = smoothstep(tIdentify + 0.5, tClick + 0.18, t);
  const cx = (bx + 260) + (targetX + targetW * 0.5 - (bx + 260)) * glideP;
  const cy = (by + 480) + (targetY + 40 - (by + 480)) * glideP;
  const clickBurst = (t >= tClick + 0.18 && t < tClick + 0.72) ? 1 - (t - (tClick + 0.18)) / 0.54 : 0;
  drawCursor(ctx, cx, cy, clickBurst, '#3B82F6');
}

function drawRiskScene07(ctx, W, H, t, s07Start, islands) {
  const tClickErr = islands[2]?.start ?? s07Start + 2.2;
  const tMisread = islands[3]?.start ?? s07Start + 3.6;
  const tPrivacy = islands[4]?.start ?? s07Start + 5.6;

  // Amber-crimson warning vignette frame
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 64, W - 36, H - 155);

  const bx = 110, by = 102, bw = W - 220, bh = H - 235;
  ctx.fillStyle = '#18131A';
  roundRect(ctx, bx, by, bw, bh, 22);
  ctx.fill();
  ctx.strokeStyle = '#EF4444';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.font = '800 32px Inter, Arial, sans-serif';
  ctx.fillStyle = '#FCA5A5';
  ctx.fillText('⚠ UNSUPERVISED ACTION RISKS', bx + 56, by + 76);

  // 1. Misclick Risk card
  const r1 = smoothstep(tClickErr - 0.1, tClickErr + 0.4, t);
  ctx.fillStyle = r1 > 0.2 ? 'rgba(239,68,68,0.18)' : '#1F2430';
  roundRect(ctx, bx + 56, by + 115, bw - 112, 135, 16);
  ctx.fill();
  ctx.strokeStyle = r1 > 0.2 ? '#EF4444' : '#374151';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.font = '800 28px Inter, Arial, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('1 · WRONG CLICK ON CRITICAL BUTTON', bx + 90, by + 172);
  ctx.fillStyle = '#DC2626';
  roundRect(ctx, bx + bw - 340, by + 148, 240, 62, 12);
  ctx.fill();
  ctx.font = '800 22px Inter, Arial, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.fillText('DELETE ALL ✗', bx + bw - 220, by + 187);
  ctx.textAlign = 'left';

  // 2. Misinterpretation Risk card
  const r2 = smoothstep(tMisread - 0.1, tMisread + 0.4, t);
  ctx.fillStyle = r2 > 0.2 ? 'rgba(245,158,11,0.18)' : '#1F2430';
  roundRect(ctx, bx + 56, by + 275, bw - 112, 135, 16);
  ctx.fill();
  ctx.strokeStyle = r2 > 0.2 ? '#F59E0B' : '#374151';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.font = '800 28px Inter, Arial, sans-serif';
  ctx.fillStyle = '#FDE68A';
  ctx.fillText('2 · PROMPT / CONTEXT MISREAD', bx + 90, by + 332);
  ctx.font = '500 22px Inter, Arial, sans-serif';
  ctx.fillStyle = '#D1D5DB';
  ctx.fillText('Ambiguous screen label triggers unintended step', bx + 90, by + 375);

  // 3. Personal Data Exposure Risk card (redacted tags ONLY — zero real PII!)
  const r3 = smoothstep(tPrivacy - 0.1, tPrivacy + 0.4, t);
  ctx.fillStyle = r3 > 0.2 ? 'rgba(239,68,68,0.20)' : '#1F2430';
  roundRect(ctx, bx + 56, by + 435, bw - 112, 140, 16);
  ctx.fill();
  ctx.strokeStyle = r3 > 0.2 ? '#F87171' : '#374151';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.font = '800 28px Inter, Arial, sans-serif';
  ctx.fillStyle = '#FCA5A5';
  ctx.fillText('3 · PERSONAL DATA EXPOSURE RISK', bx + 90, by + 492);
  ctx.font = '600 22px Inter, Arial, sans-serif';
  ctx.fillStyle = '#E5E7EB';
  ctx.fillText('PRIVATE RECORD [•••• ••••] · EXTERNAL PORTAL', bx + 90, by + 536);

  // Animated cursor hitting wrong DELETE ALL button during beat 1
  const errCur = smoothstep(s07Start + 1.4, tClickErr + 0.5, t);
  const pulse = (t >= tClickErr + 0.3 && t < tClickErr + 0.95) ? 1 - (t - (tClickErr + 0.3)) / 0.65 : 0;
  drawCursor(ctx, bx + 420 + (bx + bw - 220 - (bx + 420)) * errCur, by + 320 + (by + 180 - (by + 320)) * errCur, pulse, '#EF4444');
}

function drawSupervisionScene08(ctx, W, H, t, s08Start, islands) {
  const tImp = islands[1]?.start ?? s08Start + 0.5;
  const tPay = islands[2]?.start ?? s08Start + 1.6;
  const tDel = islands[3]?.start ?? s08Start + 2.7;
  const tApprove = islands[4]?.start ?? s08Start + 5.4;
  const approved = t >= tApprove;

  const bx = 120, by = 92, bw = W - 240, bh = H - 215;
  ctx.fillStyle = '#0F1A2E';
  roundRect(ctx, bx, by, bw, bh, 24);
  ctx.fill();
  ctx.strokeStyle = approved ? '#22C55E' : '#D6B779';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.font = '800 32px Inter, Arial, sans-serif';
  ctx.fillStyle = approved ? '#86EFAC' : '#D6B779';
  ctx.fillText(approved ? '✓ HUMAN SUPERVISION VERIFIED' : 'HUMAN APPROVAL REQUIRED', bx + 60, by + 76);

  ctx.font = '500 21px Inter, Arial, sans-serif';
  ctx.fillStyle = '#9CA3AF';
  ctx.fillText('Controlled by OS Permissions & Supported Apps', bx + 60, by + 114);

  const gates = [
    { title: 'CRITICAL WORKFLOW TASKS', sub: 'Requires user sign-off', active: t >= tImp },
    { title: 'MONEY & DIGITAL PAYMENTS', sub: 'Financial action locked until approved', active: t >= tPay },
    { title: 'PERMANENT FILE DELETION', sub: 'Protected storage sandbox', active: t >= tDel },
  ];

  gates.forEach((g, idx) => {
    const gy = by + 150 + idx * 124;
    ctx.fillStyle = g.active ? 'rgba(59, 130, 246, 0.16)' : '#162238';
    roundRect(ctx, bx + 60, gy, bw - 120, 102, 14);
    ctx.fill();
    ctx.strokeStyle = approved ? '#22C55E' : (g.active ? '#3B82F6' : '#334155');
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.font = '800 26px Inter, Arial, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(g.title, bx + 92, gy + 45);
    ctx.font = '500 21px Inter, Arial, sans-serif';
    ctx.fillStyle = '#93C5FD';
    ctx.fillText(g.sub, bx + 92, gy + 80);

    // Status pill right side
    ctx.fillStyle = approved ? '#16A34A' : '#B45309';
    roundRect(ctx, bx + bw - 315, gy + 24, 215, 52, 12);
    ctx.fill();
    ctx.font = '800 20px Inter, Arial, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(approved ? '✓ APPROVED' : 'ASK USER', bx + bw - 207, gy + 57);
    ctx.textAlign = 'left';
  });

  // Footer confirmation button
  ctx.fillStyle = approved ? '#22C55E' : '#3B82F6';
  roundRect(ctx, bx + 60, by + bh - 110, 420, 68, 16);
  ctx.fill();
  ctx.font = '800 24px Inter, Arial, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.fillText(approved ? 'PROCEED WITH SUPERVISION ✓' : 'AWAITING HUMAN REVIEW...', bx + 270, by + bh - 67);
  ctx.textAlign = 'left';
}

export function drawSplitPanel(ctx, W, H, t, kind, progress) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#0B1220';
  ctx.fillRect(0, 0, W, H);

  if (kind === 'chatbot') {
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, W - 16, H - 16);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(0, 0, W, 86);
    ctx.font = '800 32px Inter, Arial, sans-serif';
    ctx.fillStyle = '#9CA3AF';
    ctx.fillText('STANDARD CHATBOT · Q & A', 44, 54);

    // User Q bubble
    ctx.fillStyle = '#1D4ED8';
    roundRect(ctx, W - 520, 140, 470, 96, 18);
    ctx.fill();
    ctx.font = '600 27px Inter, Arial, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('"Plan & book my client trip"', W - 492, 198);

    // Bot reply (Text Only)
    const rp = smoothstep(0.15, 0.7, progress);
    ctx.save();
    ctx.globalAlpha = rp;
    ctx.fillStyle = '#172033';
    roundRect(ctx, 48, 285, W - 120, 290, 18);
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.font = '700 26px Inter, Arial, sans-serif';
    ctx.fillStyle = '#93C5FD';
    ctx.fillText('AI Text Reply:', 82, 340);
    ctx.font = '500 24px Inter, Arial, sans-serif';
    ctx.fillStyle = '#D1D5DB';
    ctx.fillText('Here are steps you can do manually:', 82, 392);
    ctx.fillText('1. Open travel website yourself', 82, 434);
    ctx.fillText('2. Fill passenger form yourself', 82, 476);
    ctx.fillStyle = '#F59E0B';
    ctx.font = '700 24px Inter, Arial, sans-serif';
    ctx.fillText('TEXT ONLY · NO SYSTEM ACTION', 82, 536);
    ctx.restore();
  } else {
    // AI AGENT EXECUTE panel
    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, W - 16, H - 16);
    ctx.fillStyle = '#142238';
    ctx.fillRect(0, 0, W, 86);
    ctx.font = '800 32px Inter, Arial, sans-serif';
    ctx.fillStyle = '#D6B779';
    ctx.fillText('AI AGENT · AUTONOMOUS ACTION', 44, 54);

    const steps = [
      '1 · Opens Booking Portal',
      '2 · Reads Screen & Form Fields',
      '3 · Selects Best Schedule Slot',
      '4 · Completes & Verifies Task ✓',
    ];
    steps.forEach((st, idx) => {
      const sp = smoothstep(0.12 + idx * 0.18, 0.26 + idx * 0.18, progress);
      const sy = 140 + idx * 124;
      ctx.fillStyle = sp > 0.7 ? 'rgba(34, 197, 94, 0.16)' : '#162238';
      roundRect(ctx, 48, sy, W - 96, 98, 16);
      ctx.fill();
      ctx.strokeStyle = sp > 0.7 ? '#22C55E' : (sp > 0.1 ? '#3B82F6' : '#334155');
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.font = '700 28px Inter, Arial, sans-serif';
      ctx.fillStyle = sp > 0.1 ? '#FFFFFF' : '#64748B';
      ctx.fillText(st, 82, sy + 60);
    });
  }
}

export function drawStageBHeroScreen(ctx, W, H, t, timings) {
  ctx.clearRect(0, 0, W, H);

  const s02 = timings?.scenes?.['02'] || {};
  const isl = s02.islands || [];
  const tStart = s02.start_time ?? 7.07;
  const tGrowth = isl[1]?.start ?? 8.68;
  const tDeeni = isl[2]?.start ?? 12.19;
  const tReveal = isl[3]?.start ?? 13.06;

  // Deep architectural sapphire-obsidian canvas
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#070E1A');
  bg.addColorStop(0.55, '#0F1C33');
  bg.addColorStop(1, '#080D16');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural engineering grid
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.11)';
  ctx.lineWidth = 1.5;
  for (let gx = 80; gx < W; gx += 80) {
    ctx.beginPath(); ctx.moveTo(gx, 24); ctx.lineTo(gx, H - 24); ctx.stroke();
  }
  for (let gy = 80; gy < H; gy += 80) {
    ctx.beginPath(); ctx.moveTo(24, gy); ctx.lineTo(W - 24, gy); ctx.stroke();
  }

  // Framing bezel glow
  const revP = smoothstep(tReveal - 0.15, tReveal + 0.45, t);
  ctx.strokeStyle = revP > 0.4 ? '#D6B779' : '#38BDF8';
  ctx.lineWidth = 8;
  ctx.strokeRect(20, 20, W - 40, H - 40);

  // Top telemetry header
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(24, 24, W - 48, 66);
  ctx.font = '800 22px Inter, Arial, sans-serif';
  ctx.fillStyle = '#D6B779';
  ctx.textAlign = 'left';
  ctx.fillText('NEXT-GEN PARADIGM · SYSTEM BRIEF', 56, 65);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#38BDF8';
  ctx.fillText('STATUS: ACTIVE DEPLOYMENT', W - 56, 65);
  ctx.textAlign = 'left';

  if (t < tDeeni - 0.15) {
    // PHASE 1 & 2 (7.07 -> 12.04s): Not Sci-Fi + Rapidly Evolving AI Technology
    const mythStrikeP = smoothstep(tStart + 0.35, tStart + 1.15, t);
    const growthP = smoothstep(tGrowth - 0.15, tDeeni - 0.5, t);

    // Top-left Myth Buster Pill ("SCI-FI MYTH" -> crossed out -> "REAL TECHNOLOGY")
    ctx.fillStyle = mythStrikeP > 0.7 ? 'rgba(34, 197, 94, 0.16)' : 'rgba(239, 68, 68, 0.16)';
    roundRect(ctx, 56, 118, W - 112, 108, 18);
    ctx.fill();
    ctx.strokeStyle = mythStrikeP > 0.7 ? '#22C55E' : '#F87171';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.font = '800 28px Inter, Arial, sans-serif';
    ctx.fillStyle = '#94A3B8';
    ctx.fillText('SCI-FI MYTH', 86, 182);
    // Animated strikethrough across SCI-FI MYTH
    if (mythStrikeP > 0.05) {
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(80, 171);
      ctx.lineTo(80 + 188 * mythStrikeP, 171);
      ctx.stroke();
    }

    // Arrow + Verified Reality pill
    ctx.font = '900 32px Inter, Arial, sans-serif';
    ctx.fillStyle = '#D6B779';
    ctx.fillText('→', 292, 183);

    ctx.font = '800 31px Inter, Arial, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('REAL WORLD AUTONOMOUS AI', 344, 183);

    // Live Evolution Curve Panel
    const chartX = 56, chartY = 256, chartW = W - 112, chartH = 265;
    ctx.fillStyle = 'rgba(12, 20, 36, 0.90)';
    roundRect(ctx, chartX, chartY, chartW, chartH, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.font = '700 22px Inter, Arial, sans-serif';
    ctx.fillStyle = '#93C5FD';
    ctx.fillText('EVOLUTION VELOCITY · CHATBOTS → AUTONOMOUS AGENTS', chartX + 34, chartY + 46);

    const visGrowth = clamp01(growthP * 1.15 + 0.22);
    // Accelerated counter badge
    const pct = Math.round(120 + visGrowth * 320);
    ctx.fillStyle = 'rgba(214, 183, 121, 0.18)';
    roundRect(ctx, chartX + chartW - 260, chartY + 18, 224, 46, 12);
    ctx.fill();
    ctx.font = '800 24px Inter, Arial, sans-serif';
    ctx.fillStyle = '#D6B779';
    ctx.textAlign = 'center';
    ctx.fillText(`+${pct}% CAPABILITY`, chartX + chartW - 148, chartY + 49);
    ctx.textAlign = 'left';

    // Progressive curve trace + subtle area fill
    const px0 = chartX + 48, py0 = chartY + chartH - 42;
    const spanW = chartW - 96;
    const steps = 40;
    const drawSteps = Math.max(4, Math.floor(steps * visGrowth));

    ctx.beginPath();
    ctx.moveTo(px0, py0);
    for (let i = 0; i <= drawSteps; i++) {
      const u = i / steps;
      const curveY = py0 - Math.pow(u, 1.75) * 150;
      const curveX = px0 + u * spanW;
      ctx.lineTo(curveX, curveY);
    }
    const tipU = drawSteps / steps;
    const tipX = px0 + tipU * spanW;
    const tipY = py0 - Math.pow(tipU, 1.75) * 150;
    ctx.lineTo(tipX, py0);
    ctx.closePath();
    const fillG = ctx.createLinearGradient(0, chartY + 75, 0, py0);
    fillG.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
    fillG.addColorStop(1, 'rgba(56, 189, 248, 0.02)');
    ctx.fillStyle = fillG;
    ctx.fill();

    ctx.beginPath();
    for (let i = 0; i <= drawSteps; i++) {
      const u = i / steps;
      const curveY = py0 - Math.pow(u, 1.75) * 150;
      const curveX = px0 + u * spanW;
      if (i === 0) ctx.moveTo(curveX, curveY);
      else ctx.lineTo(curveX, curveY);
    }
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 7;
    ctx.stroke();

    // Glowing tip node at lead point
    ctx.fillStyle = '#D6B779';
    ctx.beginPath();
    ctx.arc(tipX, tipY, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.stroke();

    // 3 Expanding Capability Chips below chart
    const chips = [
      { id: '01', name: 'PERCEIVE SCREEN', col: '#38BDF8', p: smoothstep(tGrowth - 0.15, tGrowth + 0.7, t) },
      { id: '02', name: 'REASON & PLAN', col: '#D6B779', p: smoothstep(tGrowth + 0.65, tGrowth + 1.5, t) },
      { id: '03', name: 'EXECUTE TASKS', col: '#22C55E', p: smoothstep(tGrowth + 1.45, tGrowth + 2.3, t) },
    ];
    const cw = (W - 112 - 36) / 3;
    chips.forEach((ch, idx) => {
      const cx = 56 + idx * (cw + 18);
      const cy = 548;
      ctx.fillStyle = ch.p > 0.25 ? 'rgba(30, 58, 95, 0.85)' : 'rgba(15, 23, 42, 0.72)';
      roundRect(ctx, cx, cy, cw, 194, 18);
      ctx.fill();
      ctx.strokeStyle = ch.p > 0.25 ? ch.col : '#334155';
      ctx.lineWidth = ch.p > 0.25 ? 4 : 2;
      ctx.stroke();

      ctx.font = '900 44px Inter, Arial, sans-serif';
      ctx.fillStyle = ch.p > 0.25 ? ch.col : '#475569';
      ctx.fillText(ch.id, cx + 28, cy + 72);

      ctx.font = '800 24px Inter, Arial, sans-serif';
      ctx.fillStyle = ch.p > 0.25 ? '#FFFFFF' : '#64748B';
      ctx.fillText(ch.name, cx + 28, cy + 122);

      // Active progress bar inside chip
      ctx.fillStyle = '#1E293B';
      roundRect(ctx, cx + 28, cy + 148, cw - 56, 14, 7);
      ctx.fill();
      if (ch.p > 0.05) {
        ctx.fillStyle = ch.col;
        roundRect(ctx, cx + 28, cy + 148, (cw - 56) * clamp01(ch.p), 14, 7);
        ctx.fill();
      }
    });
  } else {
    // PHASE 3 (12.04 -> 14.07s): "Deeni pere... AI AGENTS" Hero Reveal!
    const buildP = smoothstep(tDeeni - 0.15, tReveal + 0.55, t);
    const pulseRing = 175 + buildP * 145;

    const halo = ctx.createRadialGradient(W * 0.5, H * 0.52, 20, W * 0.5, H * 0.52, pulseRing);
    halo.addColorStop(0, 'rgba(59, 130, 246, 0.42)');
    halo.addColorStop(0.55, 'rgba(214, 183, 121, 0.18)');
    halo.addColorStop(1, 'rgba(7, 14, 26, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(24, 90, W - 48, H - 114);

    // Subtle concentric orbital circle
    ctx.strokeStyle = 'rgba(214, 183, 121, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.52, 235 * (0.85 + 0.15 * buildP), 0, Math.PI * 2);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = '800 32px Inter, Arial, sans-serif';
    ctx.fillStyle = '#D6B779';
    ctx.fillText('NEXT-GENERATION AUTOMATION', W * 0.5, 285);

    ctx.save();
    const sc = 0.88 + 0.12 * revP;
    ctx.translate(W * 0.5, 435);
    ctx.scale(sc, sc);
    ctx.font = '900 148px Inter, Arial, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(56, 189, 248, 0.55)';
    ctx.shadowBlur = 24;
    ctx.fillText('AI AGENTS', 0, 0);
    ctx.restore();

    // Champagne divider bar
    ctx.fillStyle = '#D6B779';
    roundRect(ctx, W * 0.5 - 210 * Math.max(0.25, revP), 478, 420 * Math.max(0.25, revP), 5, 3);
    ctx.fill();

    ctx.font = '700 34px Inter, Arial, sans-serif';
    ctx.fillStyle = '#93C5FD';
    ctx.fillText('OBSERVE  ·  REASON  ·  EXECUTE', W * 0.5, 548);

    // 3 Crisp active status tags
    const tags = ['PERCEIVES SCREEN', 'TAKES REAL ACTION', 'VERIFIES RESULT'];
    tags.forEach((tg, i) => {
      const tx = 135 + i * 345;
      ctx.fillStyle = 'rgba(30, 58, 95, 0.82)';
      roundRect(ctx, tx, 608, 320, 62, 14);
      ctx.fill();
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.font = '800 22px Inter, Arial, sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(tg, tx + 160, 647);
    });
    ctx.textAlign = 'left';
  }
}

export function drawCrossAppWideScreen(ctx, W, H, appKind, progress) {
  ctx.clearRect(0, 0, W, H);
  const active = progress > 0.04;
  const done = progress >= 0.86;
  const accent = appKind === 'mail' ? '#38BDF8' : (appKind === 'website' ? '#D6B779' : '#22C55E');

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0A1222');
  bg.addColorStop(1, '#111E35');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural border
  ctx.strokeStyle = active ? accent : '#334155';
  ctx.lineWidth = active ? 8 : 4;
  ctx.strokeRect(6, 6, W - 12, H - 12);

  // Crisp Top App / Browser Chrome Bar
  ctx.fillStyle = '#15233C';
  ctx.fillRect(8, 8, W - 16, 78);
  ['#EF4444', '#F59E0B', '#22C55E'].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(46 + i * 28, 47, 8, 0, Math.PI * 2);
    ctx.fill();
  });

  // Top Header Title / Address Bar + Completion Status Pill
  if (appKind === 'mail') {
    ctx.font = '800 30px Inter, Arial, sans-serif';
    ctx.fillStyle = '#F8FAFC';
    ctx.fillText('APP 01 · WORKSPACE MAIL INBOX', 148, 57);
  } else if (appKind === 'website') {
    ctx.fillStyle = '#0B1220';
    roundRect(ctx, 148, 22, 860, 50, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(214, 183, 121, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.font = '700 25px Inter, Arial, sans-serif';
    ctx.fillStyle = '#FDE68A';
    ctx.fillText('WEBSITE · https://travel-portal.in/flight-booking', 176, 55);
  } else {
    ctx.font = '800 30px Inter, Arial, sans-serif';
    ctx.fillStyle = '#F8FAFC';
    ctx.fillText('APP 02 · FINANCE EXPENSE SHEET', 148, 57);
  }

  // Right Status Badge inside Header
  ctx.fillStyle = done ? '#16A34A' : (active ? 'rgba(56, 189, 248, 0.20)' : '#1E293B');
  roundRect(ctx, W - 265, 20, 226, 52, 14);
  ctx.fill();
  ctx.strokeStyle = done ? '#4ADE80' : accent;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.font = '800 22px Inter, Arial, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  const doneTxt = appKind === 'mail' ? '✓ READ & PARSED' : (appKind === 'website' ? '✓ FLIGHT BOOKED' : '✓ TASK SYNCED');
  ctx.fillText(done ? doneTxt : (active ? 'AGENT ACTIVE...' : 'QUEUED'), W - 152, 54);
  ctx.textAlign = 'left';

  // Main Content Zone (y: 108 .. 515)
  if (appKind === 'mail') {
    ctx.fillStyle = '#132038';
    roundRect(ctx, 36, 110, W - 72, 396, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.font = '700 22px Inter, Arial, sans-serif';
    ctx.fillStyle = '#38BDF8';
    ctx.fillText('INCOMING TASK EMAIL  ·  FROM: OPERATIONS DESK', 70, 158);

    ctx.font = '800 38px Inter, Arial, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Subject: Book Client Travel (Hyderabad → Bengaluru) #INV-882', 70, 214);

    // 3 Highlighted Extracted Entities
    const chips = [
      { lbl: 'ROUTE EXTRACTED', val: 'HYD ✈ BLR', col: '#38BDF8' },
      { lbl: 'TRAVEL DATE', val: '18 DEC · 09:30 AM', col: '#D6B779' },
      { lbl: 'BUDGET CAP', val: '≤ ₹ 5,000 APPROVED', col: '#22C55E' },
    ];
    const cw = (W - 140 - 48) / 3;
    chips.forEach((ch, idx) => {
      const cx = 70 + idx * (cw + 24);
      const lit = progress >= 0.16 + idx * 0.22;
      ctx.fillStyle = lit ? 'rgba(56, 189, 248, 0.16)' : '#0D1628';
      roundRect(ctx, cx, 260, cw, 152, 16);
      ctx.fill();
      ctx.strokeStyle = lit ? ch.col : '#334155';
      ctx.lineWidth = lit ? 3.5 : 2;
      ctx.stroke();

      ctx.font = '800 19px Inter, Arial, sans-serif';
      ctx.fillStyle = ch.col;
      ctx.fillText(ch.lbl, cx + 26, 310);
      ctx.font = '800 32px Inter, Arial, sans-serif';
      ctx.fillStyle = lit ? '#FFFFFF' : '#64748B';
      ctx.fillText(ch.val, cx + 26, 368);
    });

    // Bottom progress strip
    ctx.fillStyle = '#1E293B';
    roundRect(ctx, 70, 444, W - 140, 18, 9);
    ctx.fill();
    if (progress > 0.02) {
      ctx.fillStyle = '#38BDF8';
      roundRect(ctx, 70, 444, (W - 140) * clamp01(progress), 18, 9);
      ctx.fill();
    }
  } else if (appKind === 'website') {
    // Web Portal Checkout Row
    ctx.fillStyle = '#132038';
    roundRect(ctx, 36, 110, W - 72, 396, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(214, 183, 121, 0.40)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.font = '700 22px Inter, Arial, sans-serif';
    ctx.fillStyle = '#D6B779';
    ctx.fillText('LIVE WEBSITE INTERACTION  ·  SELECT & FILL BOOKING', 70, 158);

    // Flight Card + Confirm CTA
    const sel = progress >= 0.35;
    ctx.fillStyle = sel ? 'rgba(214, 183, 121, 0.14)' : '#0D1628';
    roundRect(ctx, 70, 192, W - 140, 160, 18);
    ctx.fill();
    ctx.strokeStyle = sel ? '#D6B779' : '#334155';
    ctx.lineWidth = sel ? 3.5 : 2;
    ctx.stroke();

    ctx.font = '800 42px Inter, Arial, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('HYD → BLR  ·  AI-504', 106, 260);
    ctx.font = '600 26px Inter, Arial, sans-serif';
    ctx.fillStyle = '#93C5FD';
    ctx.fillText('18 Dec  ·  Morning 09:30  ·  Fare ₹ 4,800', 106, 314);

    // Clickable Button right side of card
    const bx = W - 430, by = 228, bw = 324, bh = 88;
    ctx.fillStyle = done ? '#16A34A' : '#2563EB';
    roundRect(ctx, bx, by, bw, bh, 16);
    ctx.fill();
    ctx.font = '800 28px Inter, Arial, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(done ? '✓ CONFIRMED' : 'CONFIRM BOOKING', bx + bw * 0.5, by + 54);
    ctx.textAlign = 'left';

    // Synced status line
    ctx.fillStyle = '#0B1322';
    roundRect(ctx, 70, 382, W - 140, 86, 14);
    ctx.fill();
    ctx.font = '700 26px Inter, Arial, sans-serif';
    ctx.fillStyle = done ? '#86EFAC' : '#CBD5E1';
    ctx.fillText(done ? 'Booking Receipt Generated (#TK-409)  →  Forwarding to Finance Sheet...' : 'Auto-filling traveler policy & selecting morning slot...', 102, 434);

    if (progress > 0.10 && progress < 0.94) {
      const cp = smoothstep(0.15, 0.72, progress);
      const cx = 360 + (bx + bw * 0.55 - 360) * cp;
      const cy = 360 + (by + bh * 0.55 - 360) * cp;
      const clickP = progress > 0.72 && progress < 0.92 ? (1 - (progress - 0.72) / 0.20) : 0;
      drawCursor(ctx, cx, cy, clickP, '#D6B779');
    }
  } else {
    // Finance Sheet Ledger Grid
    ctx.fillStyle = '#132038';
    roundRect(ctx, 36, 110, W - 72, 396, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(34, 197, 94, 0.42)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Table Header
    ctx.fillStyle = '#1A2B48';
    roundRect(ctx, 70, 142, W - 140, 58, 12);
    ctx.fill();
    ctx.font = '800 22px Inter, Arial, sans-serif';
    ctx.fillStyle = '#93C5FD';
    ctx.fillText('INVOICE REF', 102, 179);
    ctx.fillText('CATEGORY / ROUTE', 360, 179);
    ctx.fillText('AMOUNT', 760, 179);
    ctx.fillText('WORKFLOW STATUS', 1015, 179);

    // Live Logged Row
    const rowOn = progress >= 0.25;
    ctx.fillStyle = rowOn ? 'rgba(34, 197, 94, 0.16)' : '#0D1628';
    roundRect(ctx, 70, 224, W - 140, 106, 14);
    ctx.fill();
    ctx.strokeStyle = rowOn ? '#22C55E' : '#334155';
    ctx.lineWidth = rowOn ? 3.5 : 2;
    ctx.stroke();

    ctx.font = '800 32px Inter, Arial, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('#INV-882', 102, 289);
    ctx.fillText('Travel · HYD → BLR', 360, 289);
    ctx.fillStyle = '#FDE68A';
    ctx.fillText('₹ 4,800', 760, 289);
    ctx.fillStyle = done ? '#4ADE80' : '#60A5FA';
    ctx.fillText(done ? '✓ LOGGED & SYNCED' : 'WRITING ROW...', 1015, 289);

    // Unified End-to-End Confirmation Bar
    ctx.fillStyle = done ? 'rgba(34, 197, 94, 0.22)' : '#0B1322';
    roundRect(ctx, 70, 366, W - 140, 96, 16);
    ctx.fill();
    ctx.strokeStyle = done ? '#22C55E' : '#334155';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.font = '800 30px Inter, Arial, sans-serif';
    ctx.fillStyle = done ? '#86EFAC' : '#94A3B8';
    ctx.textAlign = 'center';
    ctx.fillText(done ? '✓ ONE TASK COMPLETED SEAMLESSLY ACROSS WEBSITES & APPS' : 'CONNECTING MAIL + WEB PORTAL + FINANCE LEDGER...', W * 0.5, 425);
    ctx.textAlign = 'left';
  }
}

export function drawAppScreen(ctx, W, H, title, badge, lines, accent, progress, activeCursor = false, doneText = 'SYNCED ✓') {
  ctx.clearRect(0, 0, W, H);
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0C1527');
  bg.addColorStop(1, '#14233C');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 9;
  ctx.strokeRect(8, 8, W - 16, H - 16);

  // Pro App Window Header + macOS controls
  ctx.fillStyle = '#182844';
  ctx.fillRect(0, 0, W, 94);
  ['#EF4444', '#F59E0B', '#22C55E'].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(46 + i * 28, 47, 8, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.font = '800 36px Inter, Arial, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(title, 142, 60);

  // Synced live completion badge in top right of window header
  const isDone = progress >= 0.92;
  ctx.fillStyle = isDone ? '#16A34A' : 'rgba(59, 130, 246, 0.25)';
  roundRect(ctx, W - 235, 22, 198, 48, 12);
  ctx.fill();
  ctx.strokeStyle = isDone ? '#4ADE80' : accent;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.font = '800 21px Inter, Arial, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.fillText(isDone ? doneText : 'ACTIVE', W - 136, 54);
  ctx.textAlign = 'left';

  // Step pill + mini scan bar
  ctx.fillStyle = accent;
  roundRect(ctx, 42, 118, 340, 48, 12);
  ctx.fill();
  ctx.font = '800 22px Inter, Arial, sans-serif';
  ctx.fillStyle = '#090D16';
  ctx.fillText(badge, 64, 150);

  // Mini live data transfer bar top-right
  ctx.fillStyle = '#1E293B';
  roundRect(ctx, 410, 130, W - 454, 24, 12);
  ctx.fill();
  if (progress > 0.02) {
    ctx.fillStyle = accent;
    roundRect(ctx, 410, 130, (W - 454) * clamp01(progress), 24, 12);
    ctx.fill();
  }

  lines.forEach((line, i) => {
    const threshold = i / Math.max(1, lines.length);
    const active = progress >= threshold;
    const isCurrent = progress >= threshold && progress < (i + 1) / Math.max(1, lines.length);
    const ly = 196 + i * 102;
    ctx.fillStyle = active ? 'rgba(56, 189, 248, 0.16)' : '#111B2E';
    roundRect(ctx, 42, ly, W - 84, 82, 14);
    ctx.fill();
    ctx.strokeStyle = isCurrent ? accent : (active ? 'rgba(255,255,255,0.22)' : '#23324D');
    ctx.lineWidth = isCurrent ? 3.5 : 2;
    ctx.stroke();

    // Check / status indicator
    ctx.fillStyle = active ? accent : '#334155';
    ctx.beginPath();
    ctx.arc(82, ly + 41, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '700 29px Inter, Arial, sans-serif';
    ctx.fillStyle = active ? '#FFFFFF' : '#64748B';
    ctx.fillText(line, 114, ly + 51);
  });

  if (activeCursor && progress > 0.05 && progress < 0.98) {
    const rowIdx = Math.min(lines.length - 1, Math.floor(progress * lines.length));
    const cy = 236 + rowIdx * 102;
    const cx = W - 165 + Math.sin(progress * Math.PI * 4) * 32;
    const clickP = (progress * lines.length) % 1;
    drawCursor(ctx, cx, cy, clickP > 0.55 ? (1 - clickP) * 2.1 : 0, accent);
  }
}

export function drawLoopBayScreen(ctx, W, H, stepNum, title, subtitle, accent, activeLevel, animPhase = 0.5) {
  ctx.clearRect(0, 0, W, H);
  const lit = activeLevel > 0.25;
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, lit ? '#101F38' : '#0B1220');
  bg.addColorStop(1, lit ? '#0A1324' : '#080D16');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = lit ? accent : '#334155';
  ctx.lineWidth = lit ? 10 : 5;
  ctx.strokeRect(10, 10, W - 20, H - 20);

  // Header band
  ctx.fillStyle = lit ? 'rgba(30, 58, 95, 0.55)' : 'rgba(15, 23, 42, 0.65)';
  ctx.fillRect(14, 14, W - 28, 126);

  ctx.font = '900 74px Inter, Arial, sans-serif';
  ctx.fillStyle = lit ? accent : '#475569';
  ctx.fillText(stepNum, 40, 102);

  ctx.font = '800 40px Inter, Arial, sans-serif';
  ctx.fillStyle = lit ? '#FFFFFF' : '#94A3B8';
  ctx.fillText(title, 165, 76);

  ctx.font = '600 24px Inter, Arial, sans-serif';
  ctx.fillStyle = lit ? '#BAE6FD' : '#64748B';
  ctx.fillText(subtitle, 165, 114);

  // Rich step-specific animated diagram filling middle zone (y: 162 .. 515)
  const dx = 40, dy = 166, dw = W - 80, dh = 342;
  ctx.fillStyle = 'rgba(9, 14, 26, 0.86)';
  roundRect(ctx, dx, dy, dw, dh, 18);
  ctx.fill();
  ctx.strokeStyle = lit ? `${accent}88` : '#1E293B';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const p = clamp01(activeLevel > 0.05 ? animPhase : 0.35);

  if (stepNum === '01') {
    // UNDERSTAND: Prompt Input + Parsed Intent Tokens
    ctx.font = '700 21px Inter, Arial, sans-serif';
    ctx.fillStyle = '#94A3B8';
    ctx.fillText('USER COMMAND INPUT:', dx + 28, dy + 42);
    ctx.fillStyle = '#172554';
    roundRect(ctx, dx + 28, dy + 56, dw - 56, 62, 12);
    ctx.fill();
    ctx.font = '700 26px Inter, Arial, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('"Book Hyderabad to Bengaluru trip under ₹5,000"', dx + 48, dy + 96);

    ctx.font = '700 20px Inter, Arial, sans-serif';
    ctx.fillStyle = accent;
    ctx.fillText('EXTRACTED GOAL & INTENT TOKENS:', dx + 28, dy + 160);

    const toks = [
      { k: 'ACTION', v: 'BOOK PORTAL' },
      { k: 'ROUTE', v: 'HYD → BLR' },
      { k: 'LIMIT', v: '≤ ₹5,000' },
    ];
    toks.forEach((tk, idx) => {
      const tx = dx + 28 + idx * 224;
      const on = p >= idx * 0.28;
      ctx.fillStyle = on ? 'rgba(96, 165, 250, 0.22)' : '#111827';
      roundRect(ctx, tx, dy + 182, 206, 118, 14);
      ctx.fill();
      ctx.strokeStyle = on ? accent : '#334155';
      ctx.lineWidth = on ? 3 : 2;
      ctx.stroke();
      ctx.font = '800 18px Inter, Arial, sans-serif';
      ctx.fillStyle = accent;
      ctx.fillText(tk.k, tx + 18, dy + 220);
      ctx.font = '800 24px Inter, Arial, sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(tk.v, tx + 18, dy + 266);
    });
  } else if (stepNum === '02') {
    // OBSERVE: Mini Browser UI Capture + Laser Radar Scan + DOM Boxes
    ctx.font = '700 21px Inter, Arial, sans-serif';
    ctx.fillStyle = accent;
    ctx.fillText('SCREEN CAPTURE · VISION BOUNDING BOXES', dx + 28, dy + 42);

    const ux = dx + 34, uy = dy + 64, uw = dw - 68, uh = 248;
    ctx.fillStyle = '#0F172A';
    roundRect(ctx, ux, uy, uw, uh, 14);
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.strokeRect(ux, uy, uw, uh);

    // Detected UI elements inside screen wireframe
    const boxes = [
      { x: ux + 26, y: uy + 24, w: 360, h: 52, lbl: 'INPUT: FROM / TO', col: '#38BDF8' },
      { x: ux + 26, y: uy + 96, w: 360, h: 52, lbl: 'INPUT: DATE · 18 DEC', col: '#38BDF8' },
      { x: ux + 420, y: uy + 150, w: 205, h: 66, lbl: 'BTN: CONFIRM', col: '#D6B779' },
    ];
    const scanY = uy + 14 + p * (uh - 28);
    boxes.forEach((b) => {
      const detected = scanY >= b.y || activeLevel > 0.7;
      ctx.fillStyle = detected ? `${b.col}26` : '#1E293B';
      roundRect(ctx, b.x, b.y, b.w, b.h, 8);
      ctx.fill();
      ctx.strokeStyle = detected ? b.col : '#475569';
      ctx.lineWidth = detected ? 3 : 1.5;
      ctx.stroke();
      ctx.font = '700 18px Inter, Arial, sans-serif';
      ctx.fillStyle = detected ? '#FFFFFF' : '#94A3B8';
      ctx.fillText(b.lbl, b.x + 14, b.y + b.h * 0.62);
    });

    // Sweeping Cyan Vision Scanner Beam
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(ux + 8, scanY);
    ctx.lineTo(ux + uw - 8, scanY);
    ctx.stroke();
  } else if (stepNum === '03') {
    // DECIDE & ACT: Branching Reasoning Steps + Animated Cursor Execution
    ctx.font = '700 21px Inter, Arial, sans-serif';
    ctx.fillStyle = accent;
    ctx.fillText('NEXT-ACTION PLANNER · STEPWISE EXECUTION', dx + 28, dy + 42);

    const actions = [
      { lbl: 'STEP 1 · Select Departure City (HYD)', col: '#22C55E', thr: 0.12 },
      { lbl: 'STEP 2 · Enter Fare Policy Limit (₹4,800)', col: '#D6B779', thr: 0.42 },
      { lbl: 'STEP 3 · Click [CONFIRM BOOKING]', col: '#3B82F6', thr: 0.70 },
    ];
    actions.forEach((act, idx) => {
      const ay = dy + 68 + idx * 82;
      const done = p >= act.thr;
      ctx.fillStyle = done ? 'rgba(214, 183, 121, 0.20)' : '#131D31';
      roundRect(ctx, dx + 28, ay, dw - 56, 66, 12);
      ctx.fill();
      ctx.strokeStyle = done ? act.col : '#334155';
      ctx.lineWidth = done ? 3 : 2;
      ctx.stroke();
      ctx.font = '800 24px Inter, Arial, sans-serif';
      ctx.fillStyle = done ? '#FFFFFF' : '#64748B';
      ctx.fillText(act.lbl, dx + 52, ay + 42);
      ctx.font = '800 20px Inter, Arial, sans-serif';
      ctx.fillStyle = done ? '#4ADE80' : '#475569';
      ctx.textAlign = 'right';
      ctx.fillText(done ? 'DONE ✓' : 'WAIT...', dx + dw - 52, ay + 41);
      ctx.textAlign = 'left';
    });

    const cy = dy + 98 + clamp01(p) * 164;
    drawCursor(ctx, dx + dw - 175, cy, p > 0.72 ? clamp01((1 - p) * 3.5) : 0, '#D6B779');
  } else {
    // 04 VERIFY: Post-Action Expected vs Actual Check + Radial Emerald Shield
    ctx.font = '700 21px Inter, Arial, sans-serif';
    ctx.fillStyle = accent;
    ctx.fillText('POST-ACTION VERIFICATION · DIFF CHECK', dx + 28, dy + 42);

    const checks = [
      { k: 'EXPECTED:', v: 'Booking Confirmed · #INV-882', col: '#93C5FD' },
      { k: 'SCREEN UI:', v: 'Booking Confirmed · #INV-882', col: '#4ADE80' },
    ];
    checks.forEach((ck, idx) => {
      const cy = dy + 68 + idx * 78;
      ctx.fillStyle = '#112236';
      roundRect(ctx, dx + 28, cy, dw - 245, 62, 12);
      ctx.fill();
      ctx.strokeStyle = ck.col;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.font = '800 18px Inter, Arial, sans-serif';
      ctx.fillStyle = ck.col;
      ctx.fillText(ck.k, dx + 46, cy + 25);
      ctx.font = '700 22px Inter, Arial, sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(ck.v, dx + 46, cy + 50);
    });

    // Emerald Checkmark Medallion Right
    const mx = dx + dw - 115, my = dy + 145;
    ctx.fillStyle = p > 0.45 ? 'rgba(34, 197, 94, 0.22)' : '#1E293B';
    ctx.beginPath(); ctx.arc(mx, my, 68, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = p > 0.45 ? '#22C55E' : '#475569';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.font = '900 66px Inter, Arial, sans-serif';
    ctx.fillStyle = p > 0.45 ? '#4ADE80' : '#64748B';
    ctx.textAlign = 'center';
    ctx.fillText('✓', mx, my + 24);
    ctx.textAlign = 'left';

    ctx.fillStyle = p > 0.5 ? 'rgba(34, 197, 94, 0.18)' : '#131D31';
    roundRect(ctx, dx + 28, dy + 236, dw - 56, 74, 14);
    ctx.fill();
    ctx.strokeStyle = p > 0.5 ? '#22C55E' : '#334155';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.font = '900 30px Inter, Arial, sans-serif';
    ctx.fillStyle = '#86EFAC';
    ctx.textAlign = 'center';
    ctx.fillText('MATCH 100% · TASK COMPLETE ✓', dx + dw * 0.5, dy + 283);
    ctx.textAlign = 'left';
  }

  // Bottom progress waveform bar
  ctx.fillStyle = '#1E293B';
  roundRect(ctx, 40, H - 72, W - 80, 26, 13);
  ctx.fill();
  if (activeLevel > 0.04) {
    ctx.fillStyle = accent;
    roundRect(ctx, 40, H - 72, (W - 80) * clamp01(activeLevel), 26, 13);
    ctx.fill();
  }
}

function drawCollaborationScene09(ctx, W, H, t, s09Start) {
  const bx = 110, by = 92, bw = W - 220, bh = H - 215;
  ctx.fillStyle = '#10192A';
  roundRect(ctx, bx, by, bw, bh, 24);
  ctx.fill();
  ctx.strokeStyle = '#D6B779';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.font = '800 28px Inter, Arial, sans-serif';
  ctx.fillStyle = '#D6B779';
  ctx.fillText('THE FUTURE OF WORK', bx + 56, by + 68);

  ctx.font = '800 42px Inter, Arial, sans-serif';
  ctx.fillStyle = '#F5F3EE';
  ctx.fillText('HUMAN + AI COLLABORATION', bx + 56, by + 124);

  const p = smoothstep(s09Start + 0.25, s09Start + 4.8, t);
  const colW = bw * 0.5 - 76;
  const cols = [
    {
      head: 'HUMAN DIRECTION',
      pts: ['• Goals & Priority Strategy', '• Creative Judgment & Context', '• Final Permission & Control'],
      col: '#D6B779',
      x: bx + 56,
    },
    {
      head: 'AI AGENT EXECUTION',
      pts: ['• Multi-App Web Execution', '• Fast Form Fill & Sync', '• Automated Verification Loop'],
      col: '#38BDF8',
      x: bx + bw * 0.5 + 20,
    },
  ];
  cols.forEach((c) => {
    ctx.fillStyle = '#152238';
    roundRect(ctx, c.x, by + 168, colW, 385, 18);
    ctx.fill();
    ctx.strokeStyle = c.col;
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.font = '800 28px Inter, Arial, sans-serif';
    ctx.fillStyle = c.col;
    ctx.fillText(c.head, c.x + 28, by + 224);

    c.pts.forEach((pt, idx) => {
      const active = p >= idx * 0.26;
      ctx.fillStyle = active ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.5)';
      roundRect(ctx, c.x + 24, by + 252 + idx * 78, colW - 48, 62, 12);
      ctx.fill();
      ctx.font = '600 24px Inter, Arial, sans-serif';
      ctx.fillStyle = active ? '#F8FAFC' : '#64748B';
      ctx.fillText(pt, c.x + 40, by + 292 + idx * 78);
    });

    ctx.fillStyle = '#1E293B';
    roundRect(ctx, c.x + 28, by + 506, colW - 56, 20, 10);
    ctx.fill();
    ctx.fillStyle = c.col;
    roundRect(ctx, c.x + 28, by + 506, (colW - 56) * Math.max(0.28, p), 20, 10);
    ctx.fill();
  });
}
