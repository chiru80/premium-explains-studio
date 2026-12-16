/**
 * PREMIUM EXPLAINS — EP06 V2: Canvas UI Renderers for FlagshipPhoneV2 & Monitors
 * Completely deterministic (no Math.random, no Date.now). Every screen matches narration beats.
 */

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawStatusBar(ctx, timeLabel = '20:42') {
  ctx.fillStyle = '#E5E7EB';
  ctx.font = '700 20px Inter, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(timeLabel, 34, 44);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9CA3AF';
  ctx.font = '700 17px Inter, sans-serif';
  ctx.fillText('5G  92%', 478, 44);
  ctx.textAlign = 'left';
}

function drawLiveWave(ctx, cx, cy, width, height, bars, color, t, seed = 0) {
  const step = width / bars;
  const barW = Math.max(4, step * 0.56);
  const startX = cx - width * 0.5;
  ctx.fillStyle = color;
  for (let i = 0; i < bars; i++) {
    const env = Math.sin(((i + 0.5) / bars) * Math.PI);
    const wave = 0.25 + 0.75 * Math.abs(Math.sin(t * 7.5 + i * 0.58 + seed));
    const h = Math.max(8, height * env * wave);
    roundRect(ctx, startX + i * step, cy - h * 0.5, barW, h, barW * 0.5);
    ctx.fill();
  }
}

export function drawPhoneScreen(ctx, mode, progress = 0, t = 0) {
  const W = 512, H = 1024;
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0D131D');
  grad.addColorStop(0.55, '#111A2B');
  grad.addColorStop(1, '#090C12');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  drawStatusBar(ctx, mode === 'verified_amma' ? '20:46' : '20:42');

  const pulse = 0.5 + 0.5 * Math.sin(t * 5.0);

  if (mode === 'incoming_amma') {
    const answered = progress >= 0.40;
    const pausedFreeze = progress >= 0.96;

    // Header status pill
    ctx.fillStyle = pausedFreeze
      ? 'rgba(59, 130, 246, 0.28)'
      : answered
        ? 'rgba(239, 68, 68, 0.22)'
        : 'rgba(214, 183, 121, 0.18)';
    roundRect(ctx, 118, 86, 276, 40, 20);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = pausedFreeze ? '#93C5FD' : answered ? '#FCA5A5' : '#D6B779';
    ctx.font = '800 18px Inter, sans-serif';
    ctx.fillText(
      pausedFreeze ? 'PAUSE · REAL VOICE?' : answered ? 'ACTIVE VOICE CALL' : 'INCOMING CALL...',
      256,
      113
    );

    // Caller avatar & pulse ring
    if (!pausedFreeze) {
      ctx.strokeStyle = answered
        ? `rgba(239, 68, 68, ${(0.25 + 0.35 * pulse).toFixed(2)})`
        : `rgba(59, 130, 246, ${(0.3 + 0.4 * pulse).toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(256, 260, 86 + pulse * 14, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(256, 260, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pausedFreeze ? '#3B82F6' : '#D6B779';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#F5F3EE';
    ctx.font = '900 54px Inter, sans-serif';
    ctx.fillText('A', 256, 279);

    ctx.font = '900 48px Inter, sans-serif';
    ctx.fillText('AMMA', 256, 412);
    ctx.fillStyle = '#9CA3AF';
    ctx.font = '700 22px Inter, sans-serif';
    ctx.fillText('Home · +91 98XXX XX412', 256, 448);

    if (answered) {
      drawLiveWave(ctx, 256, 560, 320, 90, 24, pausedFreeze ? '#3B82F6' : '#F59E0B', pausedFreeze ? 10.6 : t, 0.3);
      ctx.fillStyle = pausedFreeze ? 'rgba(30, 58, 138, 0.45)' : 'rgba(153, 27, 27, 0.32)';
      roundRect(ctx, 44, 650, 424, 114, 20);
      ctx.fill();
      ctx.strokeStyle = pausedFreeze ? '#3B82F6' : '#EF4444';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#F5F3EE';
      ctx.font = '800 22px Inter, sans-serif';
      ctx.fillText(pausedFreeze ? 'WAIT — IS THIS REALLY AMMA?' : '"URGENT! SEND MONEY NOW"', 256, 698);
      ctx.fillStyle = pausedFreeze ? '#93C5FD' : '#FCA5A5';
      ctx.font = '700 18px Inter, sans-serif';
      ctx.fillText(pausedFreeze ? 'VOICE SOURCE UNVERIFIED' : 'CALL DURATION  00:08', 256, 734);
    } else {
      ctx.fillStyle = 'rgba(20, 34, 56, 0.85)';
      roundRect(ctx, 56, 540, 400, 96, 22);
      ctx.fill();
      ctx.fillStyle = '#F5F3EE';
      ctx.font = '800 22px Inter, sans-serif';
      ctx.fillText('RINGING...', 256, 596);
    }

    // Answer / Decline controls
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(136, 876, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 18px Inter, sans-serif';
    ctx.fillText('DECLINE', 136, 948);

    ctx.fillStyle = answered ? '#374151' : '#16A34A';
    ctx.beginPath();
    ctx.arc(376, 876, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(answered ? 'SPEAKER' : 'ANSWER', 376, 948);
  }

  else if (mode === 'scam_urgent') {
    // Caller status pill cleanly centered inside phone
    ctx.fillStyle = `rgba(185, 28, 28, ${(0.24 + 0.14 * pulse).toFixed(2)})`;
    roundRect(ctx, 56, 78, 400, 48, 16);
    ctx.fill();
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FCA5A5';
    ctx.font = '900 20px Inter, sans-serif';
    ctx.fillText('SPOOFED CALL · URGENT REQUEST', 256, 109);

    ctx.fillStyle = '#F5F3EE';
    ctx.font = '900 38px Inter, sans-serif';
    ctx.fillText('AMMA (SPOOFED)', 256, 188);
    ctx.fillStyle = '#F87171';
    ctx.font = '700 20px Inter, sans-serif';
    ctx.fillText('AI-Cloned Voice Pressure Call', 256, 224);

    drawLiveWave(ctx, 256, 305, 340, 74, 26, '#EF4444', t, 1.1);

    // Urgent Payment Card
    ctx.fillStyle = '#141C2B';
    roundRect(ctx, 36, 385, 440, 390, 26);
    ctx.fill();
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#FCA5A5';
    ctx.font = '800 20px Inter, sans-serif';
    ctx.fillText('URGENT TRANSFER REQUEST', 256, 440);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 68px Inter, sans-serif';
    ctx.fillText('₹ 15,000', 256, 535);

    // Urgency bar
    const secsLeft = Math.max(12, Math.round(90 - progress * 65));
    ctx.fillStyle = '#7F1D1D';
    roundRect(ctx, 68, 580, 376, 42, 12);
    ctx.fill();
    ctx.fillStyle = '#F5F3EE';
    ctx.font = '800 19px Inter, sans-serif';
    ctx.fillText(`"SEND IMMEDIATELY · ${String(Math.floor(secsLeft / 60)).padStart(2, '0')}:${String(secsLeft % 60).padStart(2, '0')}"`, 256, 608);

    ctx.fillStyle = '#9CA3AF';
    ctx.font = '700 18px Inter, sans-serif';
    ctx.fillText('Recipient: Unknown Instant Account', 256, 666);

    // Unconfirmed warning CTA
    ctx.fillStyle = `rgba(220, 38, 38, ${(0.82 + 0.16 * pulse).toFixed(2)})`;
    roundRect(ctx, 68, 700, 376, 56, 16);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 22px Inter, sans-serif';
    ctx.fillText('URGENT PAY REQUESTED', 256, 736);

    ctx.fillStyle = '#D6B779';
    ctx.font = '800 21px Inter, sans-serif';
    ctx.fillText('STOP — DO NOT RUSH PAYMENT', 256, 868);
  }

  else if (mode === 'trust_panic_decision') {
    // Scene 05 Pattern Interrupt: Psychological Trap -> Finger approaching PAY -> Freeze
    const freeze = progress >= 0.80;
    const panicMix = Math.min(1, progress * 1.4);

    ctx.fillStyle = 'rgba(20, 34, 56, 0.92)';
    roundRect(ctx, 34, 78, 444, 130, 20);
    ctx.fill();
    ctx.strokeStyle = freeze ? '#EF4444' : '#D6B779';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#D6B779';
    ctx.font = '800 18px Inter, sans-serif';
    ctx.fillText('PSYCHOLOGICAL TRAP', 256, 114);
    ctx.fillStyle = '#F5F3EE';
    ctx.font = '900 24px Inter, sans-serif';
    ctx.fillText('TRUST  +  PANIC  =  ERROR', 256, 152);
    ctx.fillStyle = '#FCA5A5';
    ctx.font = '700 18px Inter, sans-serif';
    ctx.fillText('Urgency Stops Critical Thinking', 256, 186);

    // Center payment screen under tension
    ctx.fillStyle = '#141B29';
    roundRect(ctx, 36, 245, 440, 560, 28);
    ctx.fill();
    ctx.strokeStyle = freeze ? '#EF4444' : `rgba(239, 68, 68, ${(0.4 + 0.5 * panicMix).toFixed(2)})`;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#9CA3AF';
    ctx.font = '700 20px Inter, sans-serif';
    ctx.fillText('Confirm Instant Transfer', 256, 310);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 72px Inter, sans-serif';
    ctx.fillText('₹ 15,000', 256, 408);

    ctx.fillStyle = 'rgba(220, 38, 38, 0.25)';
    roundRect(ctx, 66, 456, 380, 74, 16);
    ctx.fill();
    ctx.fillStyle = '#FCA5A5';
    ctx.font = '800 20px Inter, sans-serif';
    ctx.fillText('FAMILIAR VOICE ON CALL', 256, 492);
    ctx.font = '700 17px Inter, sans-serif';
    ctx.fillText('"Please hurry! Hospital emergency!"', 256, 518);

    // Target button
    const btnY = 610;
    ctx.fillStyle = freeze ? '#991B1B' : '#DC2626';
    roundRect(ctx, 64, btnY, 384, 90, 22);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 26px Inter, sans-serif';
    ctx.fillText('SEND MONEY NOW', 256, btnY + 55);

    // Animated cursor / finger ring approaching button (freezes right above tap!)
    const ringX = 330 - Math.min(1, progress / 0.8) * 74;
    const ringY = 795 - Math.min(1, progress / 0.8) * 140;
    ctx.strokeStyle = freeze ? '#F59E0B' : '#F5F3EE';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(ringX, ringY, 32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = freeze ? 'rgba(245, 158, 11, 0.35)' : 'rgba(245, 243, 238, 0.25)';
    ctx.fill();

    if (freeze) {
      ctx.fillStyle = '#F59E0B';
      roundRect(ctx, 76, 845, 360, 62, 16);
      ctx.fill();
      ctx.fillStyle = '#101216';
      ctx.font = '900 24px Inter, sans-serif';
      ctx.fillText('PAUSE BEFORE YOU TAP!', 256, 884);
    }
  }

  else if (mode === 'pause_pay') {
    // Scene 06_a & 06_b: Stop urgent money transfer
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(214, 183, 121, 0.20)';
    roundRect(ctx, 56, 84, 400, 48, 18);
    ctx.fill();
    ctx.fillStyle = '#D6B779';
    ctx.font = '900 20px Inter, sans-serif';
    ctx.fillText('STEP 1 · DO NOT TRANSFER', 256, 116);

    // Dimmed payment card with bold STOP seal
    ctx.fillStyle = '#131B29';
    roundRect(ctx, 40, 178, 432, 430, 26);
    ctx.fill();
    ctx.fillStyle = '#6B7280';
    ctx.font = '900 62px Inter, sans-serif';
    ctx.fillText('₹ 15,000', 256, 300);

    // Disabled Pay Button
    ctx.fillStyle = '#1F2937';
    roundRect(ctx, 72, 460, 368, 78, 18);
    ctx.fill();
    ctx.fillStyle = '#6B7280';
    ctx.font = '800 24px Inter, sans-serif';
    ctx.fillText('TRANSFER PAUSED', 256, 508);

    // Bright green/gold STOP hand shield overlay
    ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
    roundRect(ctx, 64, 345, 384, 100, 20);
    ctx.fill();
    ctx.strokeStyle = '#22C55E';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#4ADE80';
    ctx.font = '900 32px Inter, sans-serif';
    ctx.fillText('HOLD · VERIFY FIRST', 256, 406);

    ctx.fillStyle = '#F5F3EE';
    ctx.font = '800 22px Inter, sans-serif';
    ctx.fillText('Never send money under sudden panic', 256, 700);
  }

  else if (mode === 'end_call') {
    // Scene 06_c: Disconnect the suspicious call immediately
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
    roundRect(ctx, 56, 84, 400, 48, 18);
    ctx.fill();
    ctx.fillStyle = '#FCA5A5';
    ctx.font = '900 20px Inter, sans-serif';
    ctx.fillText('STEP 2 · END SUSPICIOUS CALL', 256, 116);

    ctx.fillStyle = '#141D2C';
    roundRect(ctx, 44, 190, 424, 520, 28);
    ctx.fill();

    ctx.fillStyle = '#F5F3EE';
    ctx.font = '900 40px Inter, sans-serif';
    ctx.fillText('AMMA?', 256, 280);
    ctx.fillStyle = '#9CA3AF';
    ctx.font = '700 20px Inter, sans-serif';
    ctx.fillText('Incoming Unverified Call', 256, 320);

    const cutDone = progress >= 0.45;
    if (cutDone) {
      ctx.fillStyle = 'rgba(220, 38, 38, 0.24)';
      roundRect(ctx, 84, 380, 344, 86, 18);
      ctx.fill();
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#FCA5A5';
      ctx.font = '900 26px Inter, sans-serif';
      ctx.fillText('CALL ENDED · 00:18', 256, 433);
    } else {
      drawLiveWave(ctx, 256, 420, 300, 65, 22, '#F59E0B', t, 0.2);
    }

    // Hero Red Hangup Button with tap ring
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(256, 596, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 22px Inter, sans-serif';
    ctx.fillText('END CALL', 256, 604);

    ctx.strokeStyle = '#F5F3EE';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(256, 596, 68 + pulse * 10, 0, Math.PI * 2);
    ctx.stroke();
  }

  else if (mode === 'contacts_dial') {
    // Scene 06_d: Open Saved Contacts & Call Back Known Number
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(59, 130, 246, 0.24)';
    roundRect(ctx, 48, 84, 416, 48, 18);
    ctx.fill();
    ctx.fillStyle = '#93C5FD';
    ctx.font = '900 19px Inter, sans-serif';
    ctx.fillText('STEP 3 · CALL SAVED CONTACT', 256, 116);

    ctx.fillStyle = '#141D2E';
    roundRect(ctx, 36, 174, 440, 620, 26);
    ctx.fill();
    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#9CA3AF';
    ctx.font = '800 18px Inter, sans-serif';
    ctx.fillText('YOUR SAVED CONTACTS', 68, 224);

    // Highlighted AMMA saved row
    ctx.fillStyle = 'rgba(34, 197, 94, 0.16)';
    roundRect(ctx, 56, 252, 400, 128, 20);
    ctx.fill();
    ctx.strokeStyle = '#22C55E';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#F5F3EE';
    ctx.font = '900 32px Inter, sans-serif';
    ctx.fillText('Amma (Saved)  ★', 80, 306);
    ctx.fillStyle = '#86EFAC';
    ctx.font = '700 20px Inter, sans-serif';
    ctx.fillText('+91 98XXX XX412  · Verified Contact', 80, 344);

    // Other contacts dimmed
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    roundRect(ctx, 56, 404, 400, 74, 16);
    ctx.fill();
    ctx.fillStyle = '#6B7280';
    ctx.font = '700 22px Inter, sans-serif';
    ctx.fillText('Akka', 80, 449);

    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    roundRect(ctx, 56, 494, 400, 74, 16);
    ctx.fill();
    ctx.fillText('Naanna', 80, 539);

    // Dialing status bar
    ctx.fillStyle = '#16A34A';
    roundRect(ctx, 64, 628, 384, 88, 22);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 24px Inter, sans-serif';
    ctx.fillText('DIALING ORIGINAL NUMBER...', 256, 681);
  }

  else if (mode === 'family_double_check') {
    // Scene 06_e: Cross-check another family member
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(214, 183, 121, 0.20)';
    roundRect(ctx, 42, 84, 428, 48, 18);
    ctx.fill();
    ctx.fillStyle = '#D6B779';
    ctx.font = '900 19px Inter, sans-serif';
    ctx.fillText('STEP 4 · ASK ANOTHER FAMILY MEMBER', 256, 116);

    const members = [
      { name: 'NAANNA', status: 'Confirmed: Amma is safe at home ✓', col: '#22C55E', y: 200 },
      { name: 'AKKA', status: 'Verified: No emergency! ✓', col: '#3B82F6', y: 400 },
    ];
    for (const m of members) {
      ctx.fillStyle = '#141D2E';
      roundRect(ctx, 36, m.y, 440, 168, 24);
      ctx.fill();
      ctx.strokeStyle = m.col;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#F5F3EE';
      ctx.font = '900 30px Inter, sans-serif';
      ctx.fillText(m.name, 66, m.y + 62);
      ctx.fillStyle = '#86EFAC';
      ctx.font = '700 20px Inter, sans-serif';
      ctx.fillText(m.status, 66, m.y + 114);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(34, 197, 94, 0.22)';
    roundRect(ctx, 56, 630, 400, 92, 20);
    ctx.fill();
    ctx.fillStyle = '#4ADE80';
    ctx.font = '900 24px Inter, sans-serif';
    ctx.fillText('SCAM STOPPED BY 2ND CHECK ✓', 256, 684);
  }

  else if (mode === 'lock_otp_pin') {
    // Scene 06_f: Never share UPI PIN, OTP, Banking Passwords
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(220, 38, 38, 0.24)';
    roundRect(ctx, 42, 84, 428, 48, 18);
    ctx.fill();
    ctx.fillStyle = '#FCA5A5';
    ctx.font = '900 19px Inter, sans-serif';
    ctx.fillText('STEP 5 · NEVER SHARE SECRETS', 256, 116);

    const secrets = [
      { label: 'UPI PIN', code: '• • • •  LOCKED', y: 196 },
      { label: 'BANK OTP', code: 'DO NOT SHARE', y: 392 },
      { label: 'PASSWORDS', code: 'KEEP PRIVATE', y: 588 },
    ];
    for (const s of secrets) {
      ctx.fillStyle = '#161C29';
      roundRect(ctx, 42, s.y, 428, 154, 22);
      ctx.fill();
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#D6B779';
      ctx.font = '900 24px Inter, sans-serif';
      ctx.fillText(s.label, 74, s.y + 58);

      ctx.fillStyle = '#FCA5A5';
      ctx.font = '900 28px Inter, sans-serif';
      ctx.fillText(s.code, 74, s.y + 110);

      // Bold X badge on right
      ctx.fillStyle = 'rgba(220, 38, 38, 0.28)';
      ctx.beginPath();
      ctx.arc(410, s.y + 77, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#EF4444';
      ctx.font = '900 30px Inter, sans-serif';
      ctx.fillText('✕', 410, s.y + 88);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#F5F3EE';
    ctx.font = '800 21px Inter, sans-serif';
    ctx.fillText('No genuine relative needs your PIN or OTP', 256, 822);
  }

  else if (mode === 'helpline_1930') {
    // Scene 08: Dedicated clean helpline UI (no fake logos)
    ctx.textAlign = 'center';
    ctx.fillStyle = '#D6B779';
    ctx.font = '800 20px Inter, sans-serif';
    ctx.fillText('CYBER FRAUD RESPONSE (INDIA)', 256, 128);

    ctx.fillStyle = '#142238';
    roundRect(ctx, 36, 178, 440, 340, 28);
    ctx.fill();
    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#93C5FD';
    ctx.font = '800 21px Inter, sans-serif';
    ctx.fillText('NATIONAL CYBER CRIME HELPLINE', 256, 240);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 116px Inter, sans-serif';
    ctx.fillText('1930', 256, 378);

    ctx.fillStyle = '#22C55E';
    roundRect(ctx, 96, 424, 320, 62, 31);
    ctx.fill();
    ctx.fillStyle = '#062010';
    ctx.font = '900 24px Inter, sans-serif';
    ctx.fillText('CALL IMMEDIATELY', 256, 463);

    // Website Portal Card
    ctx.fillStyle = '#121926';
    roundRect(ctx, 36, 560, 440, 210, 24);
    ctx.fill();
    ctx.strokeStyle = '#D6B779';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#9CA3AF';
    ctx.font = '800 19px Inter, sans-serif';
    ctx.fillText('OFFICIAL REPORTING PORTAL', 256, 616);

    ctx.fillStyle = '#D6B779';
    ctx.font = '900 32px Inter, sans-serif';
    ctx.fillText('cybercrime.gov.in', 256, 678);

    ctx.fillStyle = '#F5F3EE';
    ctx.font = '700 19px Inter, sans-serif';
    ctx.fillText('Report financial fraud right away', 256, 730);
  }

  else if (mode === 'verified_amma') {
    // Scene 09 Resolution: Real Amma Verified
    ctx.fillStyle = 'rgba(22, 163, 74, 0.22)';
    roundRect(ctx, 56, 86, 400, 48, 22);
    ctx.fill();
    ctx.strokeStyle = '#22C55E';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#4ADE80';
    ctx.font = '900 20px Inter, sans-serif';
    ctx.fillText('CALLBACK CONNECTED ✓', 256, 118);

    ctx.fillStyle = '#14532D';
    ctx.beginPath();
    ctx.arc(256, 260, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#22C55E';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 54px Inter, sans-serif';
    ctx.fillText('✓', 256, 281);

    ctx.font = '900 44px Inter, sans-serif';
    ctx.fillText('AMMA (REAL)', 256, 406);
    ctx.fillStyle = '#86EFAC';
    ctx.font = '800 22px Inter, sans-serif';
    ctx.fillText('Direct Callback Confirmed · Safe ✓', 256, 444);

    drawLiveWave(ctx, 256, 566, 320, 80, 22, '#22C55E', t, 0.7);

    ctx.fillStyle = '#142238';
    roundRect(ctx, 44, 672, 424, 118, 22);
    ctx.fill();
    ctx.strokeStyle = '#D6B779';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#D6B779';
    ctx.font = '900 24px Inter, sans-serif';
    ctx.fillText('IDENTITY VERIFIED', 256, 722);
    ctx.fillStyle = '#F5F3EE';
    ctx.font = '700 18px Inter, sans-serif';
    ctx.fillText('Money Protected · Stay Calm & Verify', 256, 756);
  }
}

export function drawMonitorScreen(ctx, mode, t = 0) {
  const W = 1024, H = 640;
  ctx.fillStyle = '#0D131F';
  ctx.fillRect(0, 0, W, H);

  if (mode === 'voice_analysis') {
    // Phase synced exactly to Scene 03 beats:
    // 03_a (22.77..24.67): Overview
    // 03_b (24.67..29.63): Human Vocal Signature
    // 03_c (29.63..36.27): AI Trait Analysis -> Generate New Words
    // 03_d (36.27..42.50): Output Without Live Human Speaker
    const phase = t < 24.67 ? 0 : t < 29.63 ? 1 : t < 36.27 ? 2 : 3;

    ctx.fillStyle = '#142238';
    ctx.fillRect(0, 0, W, 68);
    ctx.fillStyle = '#D6B779';
    ctx.font = '800 20px Inter, sans-serif';
    ctx.textAlign = 'left';
    const headers = [
      'HOW AI VOICE CLONING WORKS — CUTAWAY SYSTEM',
      'STEP 1 · UNIQUE HUMAN VOICE SIGNATURE',
      'STEP 2 · AI EXTRACTS TRAITS -> SYNTHETIC SPEECH',
      'STEP 3 · GENERATED SPEECH (NO REAL SPEAKER)',
    ];
    ctx.fillText(headers[phase], 32, 42);

    const panels = [
      { title: '1. HUMAN VOICE INPUT', sub: 'Pitch · Tone · Cadence', col: '#D6B779', x: 32, active: phase <= 1 || phase === 2 },
      { title: '2. AI MODEL ANALYSIS', sub: 'Extracts Vocal Patterns', col: '#3B82F6', x: 356, active: phase === 2 },
      { title: '3. SYNTHETIC OUTPUT', sub: 'New Words · No Speaker', col: '#22C55E', x: 680, active: phase >= 2 },
    ];

    panels.forEach((p, idx) => {
      const lit = (phase === 0) || (phase === 1 && idx === 0) || (phase === 2 && idx <= 1) || (phase === 3 && idx >= 1);
      ctx.fillStyle = lit ? '#16243D' : '#101827';
      roundRect(ctx, p.x, 96, 312, 390, 18);
      ctx.fill();
      ctx.strokeStyle = lit ? p.col : 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = lit ? 3 : 1.5;
      ctx.stroke();

      ctx.fillStyle = p.col;
      ctx.font = '900 20px Inter, sans-serif';
      ctx.fillText(p.title, p.x + 22, 140);
      ctx.fillStyle = '#CBD5E1';
      ctx.font = '700 17px Inter, sans-serif';
      ctx.fillText(p.sub, p.x + 22, 168);

      if (idx === 0) {
        drawLiveWave(ctx, p.x + 156, 315, 250, 130, 18, p.col, t, 0.1);
      } else if (idx === 1) {
        // Feature meters: Pitch, Timbre, Cadence
        const traits = [
          { name: 'PITCH', val: 0.72 + 0.16 * Math.sin(t * 2.1) },
          { name: 'TIMBRE', val: 0.84 + 0.10 * Math.cos(t * 1.7) },
          { name: 'RHYTHM', val: 0.68 + 0.18 * Math.sin(t * 2.5 + 1) },
        ];
        traits.forEach((tr, k) => {
          const yy = 232 + k * 76;
          ctx.fillStyle = '#9CA3AF';
          ctx.font = '800 15px Inter, sans-serif';
          ctx.fillText(tr.name, p.x + 24, yy);
          ctx.fillStyle = '#0F172A';
          roundRect(ctx, p.x + 24, yy + 10, 260, 22, 11);
          ctx.fill();
          ctx.fillStyle = '#3B82F6';
          roundRect(ctx, p.x + 24, yy + 10, 260 * Math.min(1, tr.val), 22, 11);
          ctx.fill();
        });
      } else {
        drawLiveWave(ctx, p.x + 156, 295, 250, 115, 18, phase === 3 ? '#22C55E' : '#38BDF8', t, 2.2);
        ctx.fillStyle = phase === 3 ? 'rgba(239, 68, 68, 0.25)' : 'rgba(34, 197, 94, 0.18)';
        roundRect(ctx, p.x + 22, 396, 268, 56, 12);
        ctx.fill();
        ctx.fillStyle = phase === 3 ? '#FCA5A5' : '#86EFAC';
        ctx.font = '800 17px Inter, sans-serif';
        ctx.fillText(phase === 3 ? 'HUMAN SPEAKER: ABSENT' : 'SYNTHETIC WORDS READY', p.x + 36, 430);
      }
    });

    // Bottom Summary Banner
    ctx.fillStyle = '#142238';
    roundRect(ctx, 32, 516, 960, 88, 16);
    ctx.fill();
    ctx.strokeStyle = '#D6B779';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#F5F3EE';
    ctx.font = '800 24px Inter, sans-serif';
    ctx.fillText(
      phase === 3
        ? 'WORDS GENERATED WITHOUT THE REAL PERSON SPEAKING'
        : 'HUMAN VOCAL FEATURES  →  AI ENCODER  →  CLONED SPEECH',
      W / 2,
      569
    );
  }

  else if (mode === 'detection_limits') {
    // Scene 07: Voice Similarity ≠ Verified Identity & Detection Tools NOT 100%
    ctx.fillStyle = '#142238';
    ctx.fillRect(0, 0, W, 68);
    ctx.fillStyle = '#F59E0B';
    ctx.font = '900 22px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('VOICE SIMILARITY  ≠  VERIFIED IDENTITY', W / 2, 43);

    // Side-by-side nearly identical waveforms
    const cards = [
      { label: 'REAL PERSON VOICE', col: '#22C55E', x: 36, seed: 0.2 },
      { label: 'AI CLONED VOICE', col: '#EF4444', x: 532, seed: 0.31 },
    ];
    for (const c of cards) {
      ctx.fillStyle = '#141D2E';
      roundRect(ctx, c.x, 96, 456, 238, 20);
      ctx.fill();
      ctx.strokeStyle = c.col;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = c.col;
      ctx.font = '900 21px Inter, sans-serif';
      ctx.fillText(c.label, c.x + 24, 138);
      drawLiveWave(ctx, c.x + 228, 240, 380, 118, 24, c.col, t, c.seed);
    }

    // Clean similarity badge at bottom between twin waveform cards and detector gauge
    ctx.fillStyle = '#0B111C';
    roundRect(ctx, 292, 322, 440, 38, 19);
    ctx.fill();
    ctx.strokeStyle = '#9CA3AF';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#F5F3EE';
    ctx.font = '900 20px Inter, sans-serif';
    ctx.fillText('≈ 97% ACOUSTIC SIMILARITY', W / 2, 348);

    // AI Detection Tools Uncertainty Meter (54% - 86% fluctuating, never 100%)
    ctx.fillStyle = '#141B29';
    roundRect(ctx, 36, 376, 952, 228, 22);
    ctx.fill();
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    const conf = 0.68 + 0.16 * Math.sin(t * 2.4) + 0.04 * Math.cos(t * 5.1);
    const pct = Math.round(conf * 100);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#D6B779';
    ctx.font = '900 22px Inter, sans-serif';
    ctx.fillText('AI VOICE DETECTION: UNCERTAIN', 68, 416);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#F59E0B';
    ctx.font = '900 30px Inter, sans-serif';
    ctx.fillText(`${pct}% (NOT 100%)`, 956, 418);

    // Gauge track
    ctx.fillStyle = '#0B1019';
    roundRect(ctx, 68, 446, 888, 46, 14);
    ctx.fill();
    ctx.fillStyle = '#F59E0B';
    roundRect(ctx, 68, 446, 888 * conf, 46, 14);
    ctx.fill();

    // 100% dashed marker at far right
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(950, 434, 4, 70);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FCA5A5';
    ctx.font = '800 22px Inter, sans-serif';
    ctx.fillText('VERIFY BY INDEPENDENT CALLBACK — NEVER TRUST AUDIO ALONE', W / 2, 558);
  }
}
