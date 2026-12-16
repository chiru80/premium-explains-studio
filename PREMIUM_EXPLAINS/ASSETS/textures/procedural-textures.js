/**
 * High-Detail Procedural Canvas PBR Textures (zero external licensing cost).
 */
export function createTextureLibrary(THREE) {
  function makeCanvas(w, h, drawFn, repeat = [1, 1]) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    drawFn(c.getContext('2d'), w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
    return tex;
  }

  const wood = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#5a3822';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      const n = Math.sin(y * 0.06) * 14 + Math.cos(y * 0.21) * 7;
      ctx.fillStyle = `rgba(${78 + n}, ${46 + n * 0.6}, ${26 + n * 0.4}, 0.42)`;
      ctx.fillRect(0, y, w, 2);
    }
  }, [2, 2]);

  const marble = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#d7dde6';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(130, 145, 165, 0.35)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.moveTo((i * 73) % w, 0);
      ctx.bezierCurveTo((i * 127) % w, h * 0.35, (i * 197) % w, h * 0.65, ((i + 3) * 91) % w, h);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.3)';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, w / 2 - 2, h / 2 - 2);
    ctx.strokeRect(w / 2, h / 2, w / 2 - 2, h / 2 - 2);
  }, [4, 4]);

  const tile = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#c8bfb0';
    ctx.fillRect(0, 0, w, h);
    const step = 128;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const alt = ((x + y) / step) % 2 === 0;
        ctx.fillStyle = alt ? '#d8cfc0' : '#bfb4a2';
        ctx.fillRect(x + 3, y + 3, step - 6, step - 6);
      }
    }
  }, [5, 5]);

  const plasterWarm = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e7dcc8';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) {
      const x = (i * 97) % w;
      const y = (i * 193) % h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(190,175,150,0.16)' : 'rgba(255,250,240,0.16)';
      ctx.fillRect(x, y, 4, 4);
    }
  }, [2, 2]);

  const plasterCool = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#25354a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 2;
    for (let y = 0; y < h; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }, [2, 2]);

  const concrete = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#4b5563';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) {
      const x = (i * 131) % w;
      const y = (i * 251) % h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(30,41,59,0.2)' : 'rgba(226,232,240,0.12)';
      ctx.fillRect(x, y, 3, 3);
    }
  }, [3, 3]);

  const makeFabric = (baseHex, stripeHex) =>
    makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = stripeHex;
      for (let i = 0; i < w; i += 8) {
        ctx.fillRect(i, 0, 2, h);
        ctx.fillRect(0, i, w, 1);
      }
    }, [2, 2]);

  const fabricNavy = makeFabric('#1e3a5f', 'rgba(255,255,255,0.06)');
  const fabricCream = makeFabric('#e8e1d3', 'rgba(120,100,80,0.08)');
  const fabricSaffron = makeFabric('#c46d2c', 'rgba(255,230,180,0.10)');

  const shopSign = makeCanvas(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#142238';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#D6B779';
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = '#D6B779';
    ctx.font = 'bold 58px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SRI LAKSHMI KIRANA', w / 2, 118);
    ctx.fillStyle = '#F5F3EE';
    ctx.font = '600 32px Arial, sans-serif';
    ctx.fillText('DIGITAL PAYMENTS ACCEPTED HERE', w / 2, 186);
  });

  const qrStand = makeCanvas(512, 640, (ctx, w, h) => {
    ctx.fillStyle = '#F5F3EE';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#142238';
    ctx.fillRect(0, 0, w, 112);
    ctx.fillStyle = '#D6B779';
    ctx.font = 'bold 34px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('UPI SCAN & PAY', w / 2, 70);

    const padX = 76;
    const padY = 148;
    const size = 360;
    const N = 21;
    const cell = size / (N + 2);
    const drawFinder = (gx, gy) => {
      for (let r = 0; r < 7; r++) {
        for (let col = 0; col < 7; col++) {
          const edge = r === 0 || r === 6 || col === 0 || col === 6;
          const core = r >= 2 && r <= 4 && col >= 2 && col <= 4;
          if (edge || core) {
            ctx.fillStyle = '#101216';
            ctx.fillRect(padX + (gx + col + 1) * cell, padY + (gy + r + 1) * cell, cell + 0.5, cell + 0.5);
          }
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(N - 7, 0);
    drawFinder(0, N - 7);
    let seed = 998123;
    const nextBit = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return (seed >>> 24) & 1;
    };
    for (let r = 0; r < N; r++) {
      for (let col = 0; col < N; col++) {
        const inF = (r < 8 && col < 8) || (r < 8 && col >= N - 8) || (r >= N - 8 && col < 8);
        if (!inF && nextBit()) {
          ctx.fillStyle = '#101216';
          ctx.fillRect(padX + (col + 1) * cell, padY + (r + 1) * cell, cell + 0.5, cell + 0.5);
        }
      }
    }
    ctx.fillStyle = '#142238';
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillText('SRI LAKSHMI KIRANA', w / 2, 560);
    ctx.fillStyle = '#3B82F6';
    ctx.font = '600 20px Arial, sans-serif';
    ctx.fillText('VERIFIED MERCHANT VPA', w / 2, 598);
  });

  const serverRack = makeCanvas(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, w, h);
    for (let y = 18; y < h - 18; y += 34) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(18, y, w - 36, 24);
      ctx.fillStyle = y % 68 === 18 ? '#3B82F6' : '#22C55E';
      ctx.fillRect(28, y + 8, 10, 8);
      ctx.fillStyle = '#D6B779';
      ctx.fillRect(46, y + 8, 8, 8);
      ctx.fillStyle = '#334155';
      for (let x = 72; x < w - 32; x += 12) {
        ctx.fillRect(x, y + 6, 6, 12);
      }
    }
  });

  return {
    wood,
    marble,
    tile,
    plasterWarm,
    plasterCool,
    concrete,
    fabricNavy,
    fabricCream,
    fabricSaffron,
    shopSign,
    qrStand,
    serverRack,
  };
}
