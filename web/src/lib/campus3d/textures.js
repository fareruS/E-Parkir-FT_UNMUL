import * as THREE from 'three';

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function configureTex(tex, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function hash2(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function createTextureLibrary() {
  const cache = {};

  // 1. Herringbone conblock paving (Photos 1-8) + bump + wet puddle roughness map (Photos 2 & 7)
  const drawHerringbone = (ctx, mode) => {
    const size = 512;
    ctx.fillStyle = mode === 'albedo' ? '#8c8882' : mode === 'bump' ? '#404040' : '#e6e6e6';
    ctx.fillRect(0, 0, size, size);

    const cell = 32; // brick = 32x16
    const bw = 32;
    const bh = 16;

    for (let gy = -2; gy < size / bh + 2; gy++) {
      for (let gx = -2; gx < size / bh + 2; gx++) {
        const horiz = (gx + gy) % 2 === 0;
        const x = gx * bh;
        const y = gy * bh;
        const n = hash2(gx + gy * 37, gy * 19);

        if (mode === 'albedo') {
          const base = 136 + Math.floor((n - 0.5) * 28);
          const warm = Math.floor((hash2(gx, gy + 41) - 0.5) * 14);
          ctx.fillStyle = `rgb(${base + warm}, ${base + Math.floor(warm * 0.4)}, ${base - 4})`;
          if (horiz) {
            ctx.fillRect(x + 1, y + 1, bw - 2, bh - 2);
          } else {
            ctx.fillRect(x + 1, y + 1, bh - 2, bw - 2);
          }
          // Occasional damp moss tint between bricks
          if (n > 0.87) {
            ctx.fillStyle = 'rgba(72, 86, 52, 0.22)';
            ctx.fillRect(x, y, bh, bh);
          }
        } else if (mode === 'bump') {
          const v = 185 + Math.floor(n * 45);
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          if (horiz) {
            ctx.fillRect(x + 1.5, y + 1.5, bw - 3, bh - 3);
          } else {
            ctx.fillRect(x + 1.5, y + 1.5, bh - 3, bw - 3);
          }
        }
      }
    }

    if (mode === 'albedo') {
      // Subtle rainwater darkening & weathering
      for (let i = 0; i < 45; i++) {
        const px = hash2(i, 11) * size;
        const py = hash2(i, 22) * size;
        const r = 10 + hash2(i, 33) * 26;
        ctx.fillStyle = i % 4 === 0 ? 'rgba(55, 58, 60, 0.22)' : 'rgba(95, 92, 85, 0.08)';
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (mode === 'rough') {
      // Base dry roughness ~0.90 (230); localized rainwater puddles ~0.10 (26)
      ctx.fillStyle = 'rgb(230,230,230)';
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < 12; i++) {
        const px = hash2(i, 11) * size;
        const py = hash2(i, 22) * size;
        const rx = 18 + hash2(i, 33) * 34;
        const ry = 12 + hash2(i, 44) * 22;
        const g = ctx.createRadialGradient(px, py, 2, px, py, Math.max(rx, ry));
        g.addColorStop(0, 'rgb(24,24,24)');
        g.addColorStop(0.7, 'rgb(65,65,65)');
        g.addColorStop(1, 'rgba(230,230,230,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(px, py, rx, ry, hash2(i, 55) * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  const conblockAlbedo = (() => {
    const { canvas, ctx } = makeCanvas(512, 512);
    drawHerringbone(ctx, 'albedo');
    return configureTex(new THREE.CanvasTexture(canvas), { repeatX: 18, repeatY: 18, srgb: true });
  })();

  const conblockBump = (() => {
    const { canvas, ctx } = makeCanvas(512, 512);
    drawHerringbone(ctx, 'bump');
    return configureTex(new THREE.CanvasTexture(canvas), { repeatX: 18, repeatY: 18, srgb: false });
  })();

  const conblockRoughness = (() => {
    const { canvas, ctx } = makeCanvas(512, 512);
    drawHerringbone(ctx, 'rough');
    return configureTex(new THREE.CanvasTexture(canvas), { repeatX: 14, repeatY: 14, srgb: false });
  })();

  // 2. Asphalt road texture for Jl. Sambaliung
  const asphaltAlbedo = (() => {
    const { canvas, ctx } = makeCanvas(512, 512);
    ctx.fillStyle = '#3f4246';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9000; i++) {
      const x = hash2(i, 11) * 512;
      const y = hash2(i, 23) * 512;
      const v = 46 + Math.floor(hash2(i, 37) * 44);
      ctx.fillStyle = `rgb(${v},${v + 1},${v + 3})`;
      ctx.fillRect(x, y, 2, 2);
    }
    for (let i = 0; i < 40; i++) {
      const x = hash2(i, 51) * 512;
      const y = hash2(i, 61) * 512;
      ctx.fillStyle = 'rgba(25,27,30,0.12)';
      ctx.beginPath();
      ctx.arc(x, y, 16 + hash2(i, 71) * 28, 0, Math.PI * 2);
      ctx.fill();
    }
    return configureTex(new THREE.CanvasTexture(canvas), { repeatX: 10, repeatY: 2, srgb: true });
  })();

  // 3. Dark chocolate-brown corrugated roof tile
  const roofAlbedo = (() => {
    const { canvas, ctx } = makeCanvas(512, 512);
    ctx.fillStyle = '#3d302d';
    ctx.fillRect(0, 0, 512, 512);

    const rows = 24;
    const cols = 32;
    const rh = 512 / rows;
    const cw = 512 / cols;
    for (let r = 0; r < rows; r++) {
      const grad = ctx.createLinearGradient(0, r * rh, 0, (r + 1) * rh);
      grad.addColorStop(0, '#2a201e');
      grad.addColorStop(0.2, '#4a3b37');
      grad.addColorStop(0.85, '#3b2e2b');
      grad.addColorStop(1, '#231b19');
      ctx.fillStyle = grad;
      ctx.fillRect(0, r * rh, 512, rh);

      for (let c = 0; c < cols; c++) {
        const n = hash2(c, r);
        ctx.fillStyle = n > 0.5 ? 'rgba(255,235,220,0.05)' : 'rgba(15,10,8,0.14)';
        ctx.fillRect(c * cw, r * rh, cw - 1, rh);
      }
    }
    return configureTex(new THREE.CanvasTexture(canvas), { repeatX: 6, repeatY: 4, srgb: true });
  })();

  const roofBump = (() => {
    const { canvas, ctx } = makeCanvas(512, 512);
    const rows = 24;
    const cols = 32;
    const rh = 512 / rows;
    const cw = 512 / cols;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const g = ctx.createLinearGradient(c * cw, 0, (c + 1) * cw, 0);
        g.addColorStop(0, '#505050');
        g.addColorStop(0.5, '#e8e8e8');
        g.addColorStop(1, '#484848');
        ctx.fillStyle = g;
        ctx.fillRect(c * cw, r * rh + 1, cw, rh - 2);
      }
    }
    return configureTex(new THREE.CanvasTexture(canvas), { repeatX: 6, repeatY: 4, srgb: false });
  })();

  // 4. Tropical Samarinda grass lawn texture
  const grassAlbedo = (() => {
    const { canvas, ctx } = makeCanvas(512, 512);
    ctx.fillStyle = '#4a6f2d';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 6000; i++) {
      const x = hash2(i, 3) * 512;
      const y = hash2(i, 7) * 512;
      const pick = hash2(i, 13);
      ctx.fillStyle =
        pick > 0.72
          ? 'rgba(116, 148, 56, 0.35)'
          : pick > 0.35
            ? 'rgba(58, 94, 34, 0.38)'
            : 'rgba(92, 86, 48, 0.25)';
      ctx.fillRect(x, y, 3, 5);
    }
    for (let i = 0; i < 65; i++) {
      const x = hash2(i, 91) * 512;
      const y = hash2(i, 97) * 512;
      ctx.fillStyle = hash2(i, 101) > 0.5 ? 'rgba(94, 78, 44, 0.14)' : 'rgba(72, 118, 40, 0.16)';
      ctx.beginPath();
      ctx.arc(x, y, 12 + hash2(i, 103) * 28, 0, Math.PI * 2);
      ctx.fill();
    }
    return configureTex(new THREE.CanvasTexture(canvas), { repeatX: 28, repeatY: 28, srgb: true });
  })();

  // 5. Warm cream travertine/plaster facade
  const plasterAlbedo = (() => {
    const { canvas, ctx } = makeCanvas(512, 512);
    ctx.fillStyle = '#ebe6dc';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 3500; i++) {
      const x = hash2(i, 5) * 512;
      const y = hash2(i, 9) * 512;
      ctx.fillStyle = hash2(i, 12) > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(175,165,150,0.12)';
      ctx.fillRect(x, y, 4, 2);
    }
    ctx.strokeStyle = 'rgba(160, 152, 138, 0.28)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= 512; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }
    return configureTex(new THREE.CanvasTexture(canvas), { repeatX: 4, repeatY: 2, srgb: true });
  })();

  // 6. White-backed Emerald Dayak geometric lattice screen (Photos 2, 7, 8)
  const jadeLatticeAlbedo = (() => {
    const { canvas, ctx } = makeCanvas(256, 512);
    ctx.fillStyle = '#edf0ee';
    ctx.fillRect(0, 0, 256, 512);

    const step = 32;
    for (let y = 0; y < 512; y += step) {
      for (let x = 0; x < 256; x += step) {
        ctx.strokeStyle = '#2f9e5b';
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 2, y + 2, step - 4, step - 4);

        ctx.beginPath();
        ctx.moveTo(x + step * 0.5, y + 4);
        ctx.lineTo(x + step - 4, y + step * 0.5);
        ctx.lineTo(x + step * 0.5, y + step - 4);
        ctx.lineTo(x + 4, y + step * 0.5);
        ctx.closePath();
        ctx.stroke();

        ctx.fillStyle = '#247e47';
        ctx.beginPath();
        ctx.arc(x + step * 0.5, y + step * 0.5, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return configureTex(new THREE.CanvasTexture(canvas), { repeatX: 2, repeatY: 5, srgb: true });
  })();

  // 7. Ground-floor horizontal white louver slats (Photos 7 & 8)
  const lowerLouverAlbedo = (() => {
    const { canvas, ctx } = makeCanvas(256, 128);
    ctx.fillStyle = '#d4d8dd';
    ctx.fillRect(0, 0, 256, 128);
    for (let y = 0; y < 128; y += 8) {
      ctx.fillStyle = '#f4f6f8';
      ctx.fillRect(0, y, 256, 4);
      ctx.fillStyle = '#8b939e';
      ctx.fillRect(0, y + 5, 256, 2);
    }
    return configureTex(new THREE.CanvasTexture(canvas), { repeatX: 2, repeatY: 1, srgb: true });
  })();

  // 8. Black-and-yellow striped car parking curb bars (Photos 2, 7, 8)
  const wheelStopStripes = (() => {
    const { canvas, ctx } = makeCanvas(512, 64);
    const stripes = 16;
    const sw = 512 / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#eab308' : '#1f2329';
      ctx.fillRect(i * sw, 0, sw, 64);
    }
    return configureTex(new THREE.CanvasTexture(canvas), { repeatX: 1, repeatY: 1, srgb: true });
  })();

  // 9. Intricate golden Dayak gable carving
  const dayakGableAlbedo = (() => {
    const { canvas, ctx } = makeCanvas(1024, 512);
    ctx.fillStyle = '#332408';
    ctx.fillRect(0, 0, 1024, 512);

    const goldGrad = ctx.createLinearGradient(0, 0, 1024, 512);
    goldGrad.addColorStop(0, '#f3ca38');
    goldGrad.addColorStop(0.5, '#ffd94a');
    goldGrad.addColorStop(1, '#d9a41e');

    ctx.strokeStyle = goldGrad;
    ctx.fillStyle = goldGrad;

    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(24, 494);
    ctx.lineTo(512, 24);
    ctx.lineTo(1000, 494);
    ctx.closePath();
    ctx.stroke();

    ctx.lineWidth = 7;
    for (let row = 0; row < 6; row++) {
      const y = 460 - row * 68;
      const halfSpan = Math.max(40, (y - 40) * 0.92);
      const count = Math.max(1, Math.floor(halfSpan / 58));
      for (let i = -count; i <= count; i++) {
        const cx = 512 + i * 58;
        if (Math.abs(cx - 512) > halfSpan - 18) continue;

        ctx.beginPath();
        ctx.arc(cx, y, 22, 0, Math.PI * 1.65);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + 12, y - 10, 11, Math.PI * 0.3, Math.PI * 1.9);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx - 12, y + 8, 9, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(512, 60);
    ctx.lineTo(512, 480);
    ctx.stroke();

    return configureTex(new THREE.CanvasTexture(canvas), { repeatX: 1, repeatY: 1, srgb: true });
  })();

  function makeTextBanner({
    lines,
    width = 1024,
    height = 192,
    bgColor = null,
    textColor = '#3a3e44',
    fontWeight = '700',
    fontFamily = 'Arial, sans-serif',
    border = false,
  }) {
    const { canvas, ctx } = makeCanvas(width, height);
    if (bgColor) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, width, height);
    } else {
      ctx.clearRect(0, 0, width, height);
    }
    if (border) {
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, width - 8, height - 8);
    }
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const lineHeight = height / (lines.length + 0.4);
    lines.forEach((line, idx) => {
      const size = line.size || Math.floor(lineHeight * 0.72);
      ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
      const y = ((idx + 0.7) / (lines.length + 0.4)) * height;
      ctx.fillText(line.text ?? line, width / 2, y);
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }

  cache.conblockAlbedo = conblockAlbedo;
  cache.conblockBump = conblockBump;
  cache.conblockRoughness = conblockRoughness;
  cache.asphaltAlbedo = asphaltAlbedo;
  cache.roofAlbedo = roofAlbedo;
  cache.roofBump = roofBump;
  cache.grassAlbedo = grassAlbedo;
  cache.plasterAlbedo = plasterAlbedo;
  cache.jadeLatticeAlbedo = jadeLatticeAlbedo;
  cache.lowerLouverAlbedo = lowerLouverAlbedo;
  cache.wheelStopStripes = wheelStopStripes;
  cache.dayakGableAlbedo = dayakGableAlbedo;

  cache.signLecture = makeTextBanner({
    lines: [{ text: 'LECTURE BUILDING', size: 78 }],
    textColor: '#45484f',
  });
  cache.signLab = makeTextBanner({
    lines: [{ text: 'LABORATORY BUILDING', size: 70 }],
    textColor: '#45484f',
  });
  cache.signFaculty = makeTextBanner({
    lines: [{ text: 'FACULTY OF ENGINEERING', size: 68 }],
    textColor: '#2f3338',
  });
  cache.signMasjaya = makeTextBanner({
    lines: [
      { text: 'GEDUNG', size: 54 },
      { text: 'Prof. Dr. H. Masjaya, M. Si', size: 68 },
    ],
    width: 1024,
    height: 256,
    bgColor: '#373c44',
    textColor: '#f3f5f8',
    border: true,
  });
  cache.signDriveway = makeTextBanner({
    lines: [
      { text: 'HATI - HATI', size: 58 },
      { text: 'KELUAR MASUK', size: 50 },
      { text: 'KENDARAAN', size: 50 },
    ],
    width: 512,
    height: 320,
    bgColor: '#f4f2ec',
    textColor: '#b91c1c',
    border: true,
  });
  cache.signDosenParkir = makeTextBanner({
    lines: [
      { text: 'AREA PARKIR', size: 68 },
      { text: 'DOSEN & STAFF', size: 54 },
      { text: 'FAKULTAS TEKNIK', size: 42 },
    ],
    width: 512,
    height: 320,
    bgColor: '#0f766e',
    textColor: '#ffffff',
    border: true,
  });

  cache.materials = {
    plaster: new THREE.MeshStandardMaterial({
      map: plasterAlbedo,
      roughness: 0.82,
      metalness: 0.02,
    }),
    concrete: new THREE.MeshStandardMaterial({
      color: '#cfd0cc',
      roughness: 0.88,
      metalness: 0.02,
    }),
    darkMetal: new THREE.MeshStandardMaterial({
      color: '#282c32',
      roughness: 0.45,
      metalness: 0.65,
    }),
    glass: new THREE.MeshStandardMaterial({
      color: '#223645',
      roughness: 0.08,
      metalness: 0.25,
      envMapIntensity: 1.45,
    }),
    lowerLouver: new THREE.MeshStandardMaterial({
      map: lowerLouverAlbedo,
      roughness: 0.65,
      metalness: 0.08,
    }),
    roof: new THREE.MeshStandardMaterial({
      map: roofAlbedo,
      bumpMap: roofBump,
      bumpScale: 0.12,
      roughness: 0.72,
      metalness: 0.08,
    }),
    serbagunaRoof: new THREE.MeshStandardMaterial({
      map: roofAlbedo,
      bumpMap: roofBump,
      bumpScale: 0.12,
      color: '#7a4d50',
      roughness: 0.7,
      metalness: 0.06,
    }),
    jadeLattice: new THREE.MeshStandardMaterial({
      map: jadeLatticeAlbedo,
      roughness: 0.68,
      metalness: 0.04,
    }),
    dayakGable: new THREE.MeshStandardMaterial({
      map: dayakGableAlbedo,
      roughness: 0.36,
      metalness: 0.55,
    }),
    conblock: new THREE.MeshStandardMaterial({
      map: conblockAlbedo,
      bumpMap: conblockBump,
      bumpScale: 0.05,
      roughnessMap: conblockRoughness,
      roughness: 1.0,
      metalness: 0.04,
      envMapIntensity: 0.9,
    }),
    asphalt: new THREE.MeshStandardMaterial({
      map: asphaltAlbedo,
      roughness: 0.88,
      metalness: 0.04,
    }),
    grass: new THREE.MeshStandardMaterial({
      map: grassAlbedo,
      roughness: 0.94,
      metalness: 0.0,
    }),
    waterTank: new THREE.MeshStandardMaterial({
      color: '#1b95e0',
      roughness: 0.28,
      metalness: 0.12,
    }),
    yellowDoor: new THREE.MeshStandardMaterial({
      color: '#eab308',
      roughness: 0.42,
      metalness: 0.35,
    }),
    wheelStopStripe: new THREE.MeshStandardMaterial({
      map: wheelStopStripes,
      roughness: 0.72,
      metalness: 0.05,
    }),
  };

  return cache;
}
