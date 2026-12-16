/**
 * Detailed 3D Banking Ledger Workstation & Account Balance Terminal
 */
export function createLedgerTerminal(THREE, mats, {
  bankName = 'REMITTER BANK',
  accentHex = '#3B82F6',
  initialBalance = 12500,
} = {}) {
  const group = new THREE.Group();

  // Metallic desk stand + console base
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 1.3), mats.hardwoodTeak);
  desk.position.y = 0.85;
  desk.castShadow = true;
  desk.receiveShadow = true;
  group.add(desk);

  for (const sx of [-1.1, 1.1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.85, 1.1), mats.anodizedMetal);
    leg.position.set(sx, 0.425, 0);
    group.add(leg);
  }

  // Curved dual-pillar monitor stand + bezel
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 0.12), mats.anodizedMetal);
  stand.position.set(0, 1.18, -0.18);
  group.add(stand);

  const bezel = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.28, 0.08), mats.darkChassis);
  bezel.position.set(0, 1.62, -0.1);
  bezel.castShadow = true;
  group.add(bezel);

  // Dynamic Banking Monitor Canvas
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 460;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.96, 1.14),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  screen.position.set(0, 1.62, -0.055);
  group.add(screen);

  // Hardware keypad / HSM card reader on desk
  const hsmPad = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.08, 0.36), mats.mattePolymer);
  hsmPad.position.set(0, 0.95, 0.25);
  group.add(hsmPad);

  let lastKey = '';
  function draw({ status = 'READY', amountDelta = 0, progress = 0 } = {}) {
    const key = `${status}:${amountDelta}:${Math.round(progress * 20)}`;
    if (key === lastKey) return;
    lastKey = key;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 768, 460);

    // Header band
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 768, 72);
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 68, 768, 4);

    ctx.fillStyle = '#F5F3EE';
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(bankName, 32, 46);

    ctx.fillStyle = '#D6B779';
    ctx.textAlign = 'right';
    ctx.font = '600 20px Arial, sans-serif';
    ctx.fillText('CORE BANKING LEDGER', 736, 46);

    // Status pill
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(32, 102, 704, 88);
    ctx.fillStyle = '#9CA3AF';
    ctx.font = '600 20px Arial, sans-serif';
    ctx.fillText('TRANSACTION STATUS', 54, 134);
    ctx.fillStyle = status.includes('CREDIT') || status.includes('VERIFIED') ? '#22C55E' : '#F5F3EE';
    ctx.font = 'bold 28px Arial, sans-serif';
    ctx.fillText(status, 54, 172);

    // Balance readout
    const curBal = Math.round(initialBalance + amountDelta * progress);
    ctx.fillStyle = '#9CA3AF';
    ctx.font = '600 22px Arial, sans-serif';
    ctx.fillText('ACCOUNT BALANCE', 36, 246);

    ctx.fillStyle = '#F5F3EE';
    ctx.font = 'bold 68px Arial, sans-serif';
    ctx.fillText(`₹${curBal.toLocaleString('en-IN')}`, 36, 326);

    if (amountDelta !== 0) {
      const sign = amountDelta < 0 ? '-' : '+';
      ctx.fillStyle = amountDelta < 0 ? '#F59E0B' : '#22C55E';
      ctx.textAlign = 'right';
      ctx.font = 'bold 48px Arial, sans-serif';
      ctx.fillText(`${sign} ₹${Math.round(Math.abs(amountDelta) * progress)}`, 732, 320);
    }

    // Progress bar
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(36, 386, 696, 24);
    ctx.fillStyle = amountDelta < 0 ? '#F59E0B' : (amountDelta > 0 ? '#22C55E' : accentHex);
    ctx.fillRect(36, 386, Math.round(696 * progress), 24);

    tex.needsUpdate = true;
  }

  draw({ status: 'STANDBY', amountDelta: 0, progress: 0 });
  return { group, draw };
}
