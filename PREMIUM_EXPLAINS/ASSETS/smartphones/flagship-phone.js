/**
 * Detailed 3D Flagship Smartphone with Dynamic High-DPI OLED Canvas Display.
 */
export function createFlagshipPhone(THREE, mats) {
  const group = new THREE.Group();

  // Chassis + anodized metallic side rails
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.56, 0.055), mats.anodizedMetal);
  frame.castShadow = true;
  group.add(frame);

  const backGlass = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.52, 0.015), mats.darkChassis);
  backGlass.position.z = -0.028;
  group.add(backGlass);

  // Brass accent side button
  const powerBtn = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.14, 0.02), mats.brushedBrass);
  powerBtn.position.set(0.388, 0.2, 0);
  group.add(powerBtn);

  // Camera island on back
  const camIsland = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.022), mats.darkChassis);
  camIsland.position.set(-0.18, 0.52, -0.042);
  group.add(camIsland);
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.016, 20), mats.brushedBrass);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(-0.24 + (i % 2) * 0.12, 0.59 - Math.floor(i / 2) * 0.13, -0.054);
    group.add(ring);
    const glassLens = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.018, 18), mats.cyanAccent);
    glassLens.rotation.x = Math.PI / 2;
    glassLens.position.copy(ring.position);
    glassLens.position.z -= 0.002;
    group.add(glassLens);
  }

  // Dynamic OLED Screen Canvas
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const screenTex = new THREE.CanvasTexture(canvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;

  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.69, 1.47),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  screenMesh.position.z = 0.03;
  group.add(screenMesh);

  let lastKey = '';
  function drawScreen(mode, progress = 0) {
    const key = `${mode}:${Math.round(progress * 20)}`;
    if (key === lastKey) return;
    lastKey = key;

    const grad = ctx.createLinearGradient(0, 0, 0, 1024);
    grad.addColorStop(0, '#101216');
    grad.addColorStop(0.55, '#142238');
    grad.addColorStop(1, '#101216');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 1024);

    // Top bar
    ctx.fillStyle = 'rgba(245, 243, 238, 0.72)';
    ctx.font = '600 22px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('UPI PAY', 40, 58);
    ctx.textAlign = 'right';
    ctx.fillText('BHIM / UPI', 472, 58);

    if (mode === 'scan') {
      // Camera preview background
      ctx.fillStyle = '#1b2638';
      ctx.fillRect(36, 110, 440, 620);
      // Mini QR preview inside viewfinder
      ctx.fillStyle = '#F5F3EE';
      ctx.fillRect(156, 280, 200, 200);
      ctx.fillStyle = '#101216';
      ctx.fillRect(172, 296, 46, 46);
      ctx.fillRect(294, 296, 46, 46);
      ctx.fillRect(172, 418, 46, 46);
      ctx.fillRect(236, 356, 40, 40);

      ctx.strokeStyle = '#3B82F6';
      ctx.lineWidth = 5;
      const x = 96, y = 210, s = 320, leg = 52;
      ctx.beginPath();
      ctx.moveTo(x, y + leg); ctx.lineTo(x, y); ctx.lineTo(x + leg, y);
      ctx.moveTo(x + s - leg, y); ctx.lineTo(x + s, y); ctx.lineTo(x + s, y + leg);
      ctx.moveTo(x, y + s - leg); ctx.lineTo(x, y + s); ctx.lineTo(x + leg, y + s);
      ctx.moveTo(x + s - leg, y + s); ctx.lineTo(x + s, y + s); ctx.lineTo(x + s, y + s - leg);
      ctx.stroke();

      const scanY = y + 24 + (s - 48) * (0.5 + 0.5 * Math.sin(progress * Math.PI * 2));
      ctx.strokeStyle = '#D6B779';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + 14, scanY);
      ctx.lineTo(x + s - 14, scanY);
      ctx.stroke();

      ctx.fillStyle = '#F5F3EE';
      ctx.font = 'bold 26px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SCANNING MERCHANT QR', 256, 820);
    } else if (mode === 'amount') {
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.strokeStyle = '#D6B779';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(48, 130, 416, 130, 20);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#D6B779';
      ctx.beginPath();
      ctx.arc(106, 195, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#101216';
      ctx.font = 'bold 28px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('S', 106, 205);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#F5F3EE';
      ctx.font = 'bold 25px Arial, sans-serif';
      ctx.fillText('Sri Lakshmi Kirana', 152, 186);
      ctx.fillStyle = '#93C5FD';
      ctx.font = '500 21px Arial, sans-serif';
      ctx.fillText('merchant@upibank', 152, 222);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#F5F3EE';
      ctx.font = 'bold 112px Arial, sans-serif';
      ctx.fillText('₹100', 256, 440);

      ctx.fillStyle = '#3B82F6';
      ctx.beginPath();
      ctx.roundRect(72, 760, 368, 92, 46);
      ctx.fill();
      ctx.fillStyle = '#F5F3EE';
      ctx.font = 'bold 30px Arial, sans-serif';
      ctx.fillText('PAY ₹100', 256, 816);
    } else if (mode === 'pin') {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#D6B779';
      ctx.font = 'bold 28px Arial, sans-serif';
      ctx.fillText('ENTER 6-DIGIT UPI PIN', 256, 220);
      ctx.fillStyle = '#9CA3AF';
      ctx.font = '500 22px Arial, sans-serif';
      ctx.fillText('PAYING ₹100 TO KIRANA STORE', 256, 265);

      const filled = Math.min(6, Math.floor(progress * 6.9));
      for (let i = 0; i < 6; i++) {
        const cx = 106 + i * 60;
        ctx.beginPath();
        ctx.arc(cx, 390, 15, 0, Math.PI * 2);
        if (i < filled) {
          ctx.fillStyle = '#D6B779';
          ctx.fill();
        } else {
          ctx.strokeStyle = '#9CA3AF';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      }
      ctx.fillStyle = 'rgba(59, 130, 246, 0.25)';
      ctx.beginPath();
      ctx.roundRect(84, 520, 344, 60, 30);
      ctx.fill();
      ctx.fillStyle = '#93C5FD';
      ctx.font = 'bold 21px Arial, sans-serif';
      ctx.fillText('ENCRYPTED BY REMITTER BANK', 256, 557);
    } else if (mode === 'success') {
      ctx.fillStyle = 'rgba(34, 197, 94, 0.22)';
      ctx.beginPath();
      ctx.arc(256, 340, 106, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#22C55E';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(256, 340, 82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#F5F3EE';
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(222, 344);
      ctx.lineTo(248, 370);
      ctx.lineTo(296, 316);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#F5F3EE';
      ctx.font = 'bold 80px Arial, sans-serif';
      ctx.fillText('₹100', 256, 540);
      ctx.fillStyle = '#22C55E';
      ctx.font = 'bold 28px Arial, sans-serif';
      ctx.fillText('PAYMENT SUCCESSFUL', 256, 602);
      ctx.fillStyle = '#9CA3AF';
      ctx.font = '500 22px Arial, sans-serif';
      ctx.fillText('Paid to Sri Lakshmi Kirana', 256, 650);
    }
    screenTex.needsUpdate = true;
  }

  drawScreen('scan', 0);
  return { group, drawScreen };
}
