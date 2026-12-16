/**
 * High-DPI Canvas OLED & Studio Monitor Screens for Episode 06 V2 (AI Voice Cloning Scams)
 * Deterministic frame-synchronous rendering (no Math.random / Date.now).
 */

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

export function drawPhoneScreen(ctx, mode, progress = 0, t = 0) {
  const W = 512;
  const H = 1024;

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0D1118');
  bg.addColorStop(0.5, '#142238');
  bg.addColorStop(1, '#0B0E14');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#9CA3AF';
  ctx.font = '700 22px Inter, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('20:42', 36, 48);
  ctx.textAlign = 'right';
  ctx.fillText('5G · 84%', W - 36, 48);

  if (mode === 'incoming_amma' || mode === 'verified_amma') {
    const isVerified = mode === 'verified_amma';
    const accent = isVerified ? '#22C55E' : '#F59E0B';

    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, 230, 74, 0, Math.PI * 2);
    ctx.fillStyle = isVerified ? 'rgba(34, 197, 94, 0.18)' : 'rgba(214, 183, 121, 0.18)';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = accent;
    ctx.stroke();
    ctx.fillStyle = '#F5F3EE';
    ctx.font = '800 54px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('A', W / 2, 248);
    ctx.restore();

    ctx.fillStyle = '#F5F3EE';
    ctx.font = '800 44px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('AMMA', W / 2, 355);

    ctx.fillStyle = accent;
    ctx.font = '700 26px Inter, sans-serif';
    ctx.fillText(isVerified ? 'SAVED CONTACT · VERIFIED' : 'INCOMING CALL · URGENT', W / 2, 405);

    const bars = 24;
    const bw = 10;
    const gap = 6;
    const startX = W / 2 - (bars * (bw + gap)) / 2;
    for (let i = 0; i < bars; i++) {
      const amp = 16 + 44 * Math.abs(Math.sin(t * 7.5 + i * 0.55) * Math.cos(t * 3.2 - i * 0.25));
      ctx.fillStyle = i % 3 === 0 ? accent : '#3B82F6';
      roundRect(ctx, startX + i * (bw + gap), 535 - amp / 2, bw, amp, 5);
      ctx.fill();
    }

    if (isVerified) {
      roundRect(ctx, 76, 680, 360, 78, 39);
      ctx.fillStyle = 'rgba(34, 197, 94, 0.22)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#22C55E';
      ctx.stroke();
      ctx.fillStyle = '#86EFAC';
      ctx.font = '800 28px Inter, sans-serif';
      ctx.fillText('IDENTITY VERIFIED ✓', W / 2, 729);
    } else {
      ctx.beginPath();
      ctx.arc(146, 820, 48, 0, Math.PI * 2);
      ctx.fillStyle = '#DC2626';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(366, 820, 48, 0, Math.PI * 2);
      ctx.fillStyle = '#16A34A';
      ctx.fill();
      ctx.fillStyle = '#F5F3EE';
      ctx.font = '700 22px Inter, sans-serif';
      ctx.fillText('DECLINE', 146, 898);
      ctx.fillText('ACCEPT', 366, 898);
    }
    return;
  }

  if (mode === 'scam_urgent') {
    roundRect(ctx, 40, 96, W - 80, 72, 18);
    ctx.fillStyle = 'rgba(220, 38, 38, 0.25)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#EF4444';
    ctx.stroke();
    ctx.fillStyle = '#FCA5A5';
    ctx.font = '800 24px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DRAMATIZED URGENT REQUEST', W / 2, 140);

    ctx.fillStyle = '#9CA3AF';
    ctx.font = '600 24px Inter, sans-serif';
    ctx.fillText('FICTIONAL TRANSFER EXAMPLE', W / 2, 235);

    ctx.fillStyle = '#F5F3EE';
    ctx.font = '900 74px Inter, sans-serif';
    ctx.fillText('₹ 15,000', W / 2, 340);

    roundRect(ctx, 56, 410, W - 112, 140, 22);
    ctx.fillStyle = 'rgba(20, 34, 56, 0.85)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(214, 183, 121, 0.5)';
    ctx.stroke();
    ctx.fillStyle = '#D6B779';
    ctx.font = '800 24px Inter, sans-serif';
    ctx.fillText('CALLER: "SEND IMMEDIATELY!"', W / 2, 468);
    ctx.fillStyle = '#9CA3AF';
    ctx.font = '600 22px Inter, sans-serif';
    ctx.fillText('High-pressure urgency tactic', W / 2, 514);

    const pulse = 0.85 + 0.15 * Math.sin(t * 8);
    roundRect(ctx, 72, 740, W - 144, 88, 44);
    ctx.fillStyle = `rgba(220, 38, 38, ${pulse.toFixed(2)})`;
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 30px Inter, sans-serif';
    ctx.fillText('TRANSFER MONEY?', W / 2, 795);
    return;
  }

  if (mode === 'verify_6step') {
    // Continuous 6-step verification sequence synced to Scene 06 narration
    ctx.fillStyle = '#D6B779';
    ctx.font = '800 26px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('6-STEP VERIFICATION', W / 2, 114);

    const steps = [
      { label: '1. PAUSE · DO NOT SEND', color: '#F59E0B', thresh: 0.00 },
      { label: '2. END SUSPICIOUS CALL', color: '#EF4444', thresh: 0.28 },
      { label: '3. OPEN SAVED CONTACT', color: '#3B82F6', thresh: 0.42 },
      { label: '4. CALL KNOWN NUMBER', color: '#3B82F6', thresh: 0.55 },
      { label: '5. CHECK WITH FAMILY', color: '#22C55E', thresh: 0.70 },
      { label: '6. NEVER SHARE OTP / PIN', color: '#22C55E', thresh: 0.84 },
    ];
    steps.forEach((st, idx) => {
      const y = 152 + idx * 124;
      const active = progress >= st.thresh;
      roundRect(ctx, 40, y, W - 80, 102, 18);
      ctx.fillStyle = active ? 'rgba(20, 34, 56, 0.96)' : 'rgba(16, 18, 22, 0.7)';
      ctx.fill();
      ctx.lineWidth = active ? 3 : 1.5;
      ctx.strokeStyle = active ? st.color : 'rgba(156, 163, 175, 0.3)';
      ctx.stroke();

      ctx.fillStyle = active ? '#F5F3EE' : '#6B7280';
      ctx.font = '800 24px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(st.label, 68, y + 60);
    });
    return;
  }

  if (mode === 'helpline_1930') {
    ctx.fillStyle = '#D6B779';
    ctx.font = '800 24px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('INDIA CYBER FRAUD RESPONSE', W / 2, 150);

    roundRect(ctx, 48, 210, W - 96, 300, 28);
    ctx.fillStyle = 'rgba(59, 130, 246, 0.16)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#3B82F6';
    ctx.stroke();

    ctx.fillStyle = '#3B82F6';
    ctx.font = '900 124px Inter, sans-serif';
    ctx.fillText('1930', W / 2, 365);
    ctx.fillStyle = '#F5F3EE';
    ctx.font = '700 26px Inter, sans-serif';
    ctx.fillText('National Cyber Crime Helpline', W / 2, 435);

    roundRect(ctx, 48, 570, W - 96, 170, 24);
    ctx.fillStyle = 'rgba(214, 183, 121, 0.14)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#D6B779';
    ctx.stroke();
    ctx.fillStyle = '#D6B779';
    ctx.font = '800 34px Inter, sans-serif';
    ctx.fillText('cybercrime.gov.in', W / 2, 650);
    ctx.fillStyle = '#9CA3AF';
    ctx.font = '600 22px Inter, sans-serif';
    ctx.fillText('Report Cyber Fraud Immediately', W / 2, 700);
  }
}

export function drawMonitorScreen(ctx, mode, t = 0) {
  const W = 1024;
  const H = 640;

  ctx.fillStyle = '#101216';
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(59, 130, 246, 0.12)';
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y < H; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  if (mode === 'voice_analysis') {
    ctx.fillStyle = '#D6B779';
    ctx.font = '800 28px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('HOW AI VOICE CLONING WORKS (CONCEPTUAL)', 44, 62);

    // 1. Human Speech Waveform
    ctx.strokeStyle = '#D6B779';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = 44; x <= 320; x += 5) {
      const y = 210 + Math.sin(x * 0.05 + t * 5) * 44 * Math.sin((x - 44) * 0.011);
      if (x === 44) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#F5F3EE';
    ctx.font = '800 20px Inter, sans-serif';
    ctx.fillText('1. HUMAN SPEECH', 44, 295);

    // 2. AI Processing Box
    roundRect(ctx, 360, 140, 290, 130, 18);
    ctx.fillStyle = 'rgba(59, 130, 246, 0.16)';
    ctx.fill();
    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#93C5FD';
    ctx.textAlign = 'center';
    ctx.fillText('2. AI ANALYSIS', 505, 195);
    ctx.fillStyle = '#F5F3EE';
    ctx.font = '600 18px Inter, sans-serif';
    ctx.fillText('Pitch · Timbre · Cadence', 505, 232);

    // 3. Generated Synthetic Speech
    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = 690; x <= 976; x += 5) {
      const y = 210 + Math.sin(x * 0.05 + t * 5 - 1.2) * 44 * Math.sin((x - 690) * 0.011);
      if (x === 690) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#93C5FD';
    ctx.font = '800 20px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('3. SYNTHETIC SPEECH', 690, 295);

    // Bottom characteristic bars
    const labels = ['PITCH PROFILE', 'TONE & TIMBRE', 'SPEECH CADENCE'];
    labels.forEach((lb, i) => {
      const bx = 44 + i * 320;
      roundRect(ctx, bx, 380, 288, 175, 18);
      ctx.fillStyle = 'rgba(20, 34, 56, 0.85)';
      ctx.fill();
      ctx.strokeStyle = '#3B82F6';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#F5F3EE';
      ctx.font = '800 22px Inter, sans-serif';
      ctx.fillText(lb, bx + 24, 442);
      const pct = 0.55 + 0.35 * Math.sin(t * 2.5 + i * 1.4);
      roundRect(ctx, bx + 24, 480, 240 * pct, 20, 10);
      ctx.fillStyle = '#D6B779';
      ctx.fill();
    });
  } else if (mode === 'detection_limits') {
    ctx.fillStyle = '#F59E0B';
    ctx.font = '800 32px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('VOICE ALONE DOES NOT PROVE IDENTITY', W / 2, 86);

    // Left: Voice Waveform
    roundRect(ctx, 48, 140, 430, 230, 20);
    ctx.fillStyle = 'rgba(20, 34, 56, 0.85)';
    ctx.fill();
    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = 84; x <= 440; x += 6) {
      const y = 245 + Math.sin(x * 0.05 + t * 5) * 42 * Math.sin((x - 84) * 0.009);
      if (x === 84) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#93C5FD';
    ctx.font = '800 22px Inter, sans-serif';
    ctx.fillText('VOICE SIMILARITY ≠ PROOF', 263, 336);

    // Right: Identity Verification Shield Symbol
    roundRect(ctx, 546, 140, 430, 230, 20);
    ctx.fillStyle = 'rgba(20, 34, 56, 0.85)';
    ctx.fill();
    ctx.strokeStyle = '#22C55E';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(761, 175);
    ctx.lineTo(815, 198);
    ctx.lineTo(805, 265);
    ctx.lineTo(761, 295);
    ctx.lineTo(717, 265);
    ctx.lineTo(707, 198);
    ctx.closePath();
    ctx.fillStyle = 'rgba(34, 197, 94, 0.22)';
    ctx.fill();
    ctx.strokeStyle = '#22C55E';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#86EFAC';
    ctx.fillText('CALLBACK VERIFIES IDENTITY', 761, 336);

    // Bottom FTC-aligned limitation bar
    roundRect(ctx, 48, 420, 928, 148, 22);
    ctx.fillStyle = 'rgba(245, 158, 11, 0.14)';
    ctx.fill();
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#FDE68A';
    ctx.font = '800 28px Inter, sans-serif';
    ctx.fillText('AI DETECTION TOOLS ARE NOT 100% FOOLPROOF', W / 2, 504);
  }
}
