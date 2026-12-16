/**
 * Engine 2.0: Photorealistic Chamfered Flagship Smartphone (RoundedBoxGeometry + Clearcoat Glass + IBL)
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function createFlagshipPhoneV2(mats) {
  const group = new THREE.Group();

  // Chamfered brushed titanium chassis (16cm tall realistic proportions scaled to scene)
  const chassis = new THREE.Mesh(
    new RoundedBoxGeometry(0.112, 0.228, 0.011, 5, 0.012),
    mats.titaniumFrame
  );
  chassis.castShadow = true;
  group.add(chassis);

  // Subtle brass accent buttons on right rail
  const powerBtn = new THREE.Mesh(new RoundedBoxGeometry(0.004, 0.022, 0.004, 2, 0.0015), mats.champagneBrass);
  powerBtn.position.set(0.057, 0.032, 0);
  group.add(powerBtn);

  // Rear triple-camera housing
  const camIsland = new THREE.Mesh(
    new RoundedBoxGeometry(0.044, 0.052, 0.004, 3, 0.006),
    mats.mattePolymer
  );
  camIsland.position.set(-0.024, 0.072, -0.007);
  group.add(camIsland);
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0075, 0.0015, 10, 24), mats.champagneBrass);
    ring.position.set(-0.033 + (i % 2) * 0.018, 0.082 - Math.floor(i / 2) * 0.020, -0.0095);
    group.add(ring);
  }

  // Dynamic High-DPI OLED Display Canvas
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.102, 0.214),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  screenMesh.position.z = 0.0058;
  group.add(screenMesh);

  // Physical clearcoat glass cover over the OLED (catches real HDRI specular streaks!)
  const glassCover = new THREE.Mesh(
    new THREE.PlaneGeometry(0.104, 0.218),
    mats.screenCoverGlass
  );
  glassCover.position.z = 0.0062;
  group.add(glassCover);

  let lastKey = '';
  function drawScreen(mode, progress = 0) {
    const key = `${mode}:${Math.round(progress * 24)}`;
    if (key === lastKey) return;
    lastKey = key;

    const grad = ctx.createLinearGradient(0, 0, 0, 1024);
    grad.addColorStop(0, '#0f131a');
    grad.addColorStop(0.5, '#142238');
    grad.addColorStop(1, '#0d1117');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 1024);

    // Dynamic island notch + status bar
    ctx.fillStyle = '#06080b';
    ctx.beginPath();
    ctx.roundRect(186, 20, 140, 32, 16);
    ctx.fill();

    ctx.fillStyle = 'rgba(245, 243, 238, 0.78)';
    ctx.font = '600 20px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('9:41', 36, 44);
    ctx.textAlign = 'right';
    ctx.fillText('UPI 5G', 476, 44);

    if (mode === 'scan') {
      ctx.fillStyle = '#192334';
      ctx.beginPath();
      ctx.roundRect(30, 96, 452, 660, 26);
      ctx.fill();

      // Viewfinder QR preview
      ctx.fillStyle = '#F5F3EE';
      ctx.beginPath();
      ctx.roundRect(146, 286, 220, 220, 14);
      ctx.fill();
      ctx.fillStyle = '#101216';
      ctx.fillRect(166, 306, 48, 48);
      ctx.fillRect(298, 306, 48, 48);
      ctx.fillRect(166, 438, 48, 48);
      ctx.fillRect(234, 374, 44, 44);

      ctx.strokeStyle = '#3B82F6';
      ctx.lineWidth = 5;
      const x = 96, y = 220, s = 320, leg = 52;
      ctx.beginPath();
      ctx.moveTo(x, y + leg); ctx.lineTo(x, y); ctx.lineTo(x + leg, y);
      ctx.moveTo(x + s - leg, y); ctx.lineTo(x + s, y); ctx.lineTo(x + s, y + leg);
      ctx.moveTo(x, y + s - leg); ctx.lineTo(x, y + s); ctx.lineTo(x + leg, y + s);
      ctx.moveTo(x + s - leg, y + s); ctx.lineTo(x + s, y + s); ctx.lineTo(x + s, y + s - leg);
      ctx.stroke();

      const scanY = y + 26 + (s - 52) * (0.5 + 0.5 * Math.sin(progress * Math.PI * 2));
      ctx.strokeStyle = '#D6B779';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + 14, scanY);
      ctx.lineTo(x + s - 14, scanY);
      ctx.stroke();

      ctx.fillStyle = '#F5F3EE';
      ctx.font = 'bold 26px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SCANNING MERCHANT QR', 256, 845);
    } else if (mode === 'amount') {
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.strokeStyle = 'rgba(214,183,121,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(44, 120, 424, 132, 22);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#D6B779';
      ctx.beginPath();
      ctx.arc(102, 186, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#101216';
      ctx.font = 'bold 28px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('S', 102, 196);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#F5F3EE';
      ctx.font = 'bold 25px Arial, sans-serif';
      ctx.fillText('Sri Lakshmi Kirana', 148, 178);
      ctx.fillStyle = '#93C5FD';
      ctx.font = '500 19px Arial, sans-serif';
      ctx.fillText('srilakshmi@upi · Verified', 148, 214);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#F5F3EE';
      ctx.font = 'bold 116px Arial, sans-serif';
      ctx.fillText('₹100', 256, 445);

      ctx.fillStyle = '#3B82F6';
      ctx.beginPath();
      ctx.roundRect(68, 765, 376, 94, 47);
      ctx.fill();
      ctx.fillStyle = '#F5F3EE';
      ctx.font = 'bold 30px Arial, sans-serif';
      ctx.fillText('PAY ₹100', 256, 822);
    } else if (mode === 'pin') {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#D6B779';
      ctx.font = 'bold 28px Arial, sans-serif';
      ctx.fillText('ENTER UPI PIN', 256, 220);
      ctx.fillStyle = '#9CA3AF';
      ctx.font = '500 22px Arial, sans-serif';
      ctx.fillText('Authorizing ₹100 Transfer', 256, 264);

      const filled = Math.min(6, Math.floor(progress * 6.9));
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(106 + i * 60, 390, 15, 0, Math.PI * 2);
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
      ctx.roundRect(56, 512, 400, 62, 31);
      ctx.fill();
      ctx.fillStyle = '#93C5FD';
      ctx.font = 'bold 21px Arial, sans-serif';
      ctx.fillText('UPI PIN AUTHORIZATION', 256, 550);
      ctx.fillStyle = '#9CA3AF';
      ctx.font = '500 18px Arial, sans-serif';
      ctx.fillText('PRIVATE · NEVER SHARE PIN', 256, 616);
    } else if (mode === 'success') {
      ctx.fillStyle = 'rgba(34, 197, 94, 0.22)';
      ctx.beginPath();
      ctx.arc(256, 340, 108, 0, Math.PI * 2);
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
      ctx.font = 'bold 82px Arial, sans-serif';
      ctx.fillText('₹100', 256, 540);
      ctx.fillStyle = '#22C55E';
      ctx.font = 'bold 28px Arial, sans-serif';
      ctx.fillText('PAYMENT SUCCESSFUL', 256, 602);
      ctx.fillStyle = '#9CA3AF';
      ctx.font = '500 22px Arial, sans-serif';
      ctx.fillText('Sri Lakshmi Kirana', 256, 650);
    }
    tex.needsUpdate = true;
  }

  drawScreen('scan', 0);
  return { group, drawScreen };
}
