import * as THREE from 'three';

/**
 * Generator CanvasTexture beresolusi tinggi untuk papan 3D Monopoli Nusantara.
 *
 * Isi petak (dari tepi dalam ke luar):
 * 1. Strip warna grup (tegas)
 * 2. Ikon besar khas petak/kota
 * 3. Nama petak (maksimal 2 baris, #1F2A24)
 * Harga & nomor petak TIDAK ditampilkan di permukaan petak (hanya di kartu detail).
 */

function wrapTextTwoLines(ctx, text, maxWidth) {
  const words = String(text || '').split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 2);
}

/**
 * Menggambar ikon vektor besar yang tajam & mudah dikenali di tengah kanvas petak.
 */
function drawTileIconCanvas(ctx, tile, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const ink = '#1F2A24';
  const accent = tile.color || '#1F5C49';

  if (tile.type === 'station') {
    ctx.strokeStyle = ink;
    ctx.fillStyle = '#475569';
    ctx.lineWidth = 7;
    if (tile.index === 5) {
      // Pelabuhan (Kapal Ferry)
      ctx.beginPath();
      ctx.moveTo(-62, 14);
      ctx.lineTo(62, 14);
      ctx.lineTo(42, 48);
      ctx.lineTo(-42, 48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF6E3';
      ctx.fillRect(-34, -22, 68, 36);
      ctx.strokeRect(-34, -22, 68, 36);
      ctx.fillStyle = '#D97724';
      ctx.fillRect(-10, -48, 20, 26);
      ctx.strokeRect(-10, -48, 20, 26);
    } else if (tile.index === 15) {
      // Stasiun Gambir (Kereta)
      ctx.beginPath();
      ctx.roundRect(-42, -52, 84, 86, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#BAE6FD';
      ctx.fillRect(-28, -36, 56, 30);
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.arc(-20, 14, 8, 0, Math.PI * 2);
      ctx.arc(20, 14, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-26, 34);
      ctx.lineTo(-40, 56);
      ctx.moveTo(26, 34);
      ctx.lineTo(40, 56);
      ctx.stroke();
    } else {
      // Bandara (Pesawat)
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(0, -62);
      ctx.lineTo(14, -14);
      ctx.lineTo(64, 8);
      ctx.lineTo(64, 24);
      ctx.lineTo(14, 12);
      ctx.lineTo(14, 42);
      ctx.lineTo(34, 54);
      ctx.lineTo(34, 64);
      ctx.lineTo(0, 54);
      ctx.lineTo(-34, 64);
      ctx.lineTo(-34, 54);
      ctx.lineTo(-14, 42);
      ctx.lineTo(-14, 12);
      ctx.lineTo(-64, 24);
      ctx.lineTo(-64, 8);
      ctx.lineTo(-14, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (tile.type === 'utility') {
    ctx.lineWidth = 7;
    ctx.strokeStyle = ink;
    if (tile.index === 12) {
      // PLN (Petir)
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.moveTo(10, -60);
      ctx.lineTo(-42, 8);
      ctx.lineTo(2, 8);
      ctx.lineTo(-12, 60);
      ctx.lineTo(42, -8);
      ctx.lineTo(-2, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (tile.index === 32) {
      // PDAM (Tetes Air)
      ctx.fillStyle = '#2BA7B5';
      ctx.beginPath();
      ctx.moveTo(0, -60);
      ctx.bezierCurveTo(42, -6, 46, 20, 40, 36);
      ctx.arc(0, 26, 40, 0.2, Math.PI - 0.2);
      ctx.bezierCurveTo(-46, 20, -42, -6, 0, -60);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // Telkom (Sinyal)
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(0, 56);
      ctx.moveTo(-30, 56);
      ctx.lineTo(30, 56);
      ctx.stroke();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(0, -24, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#2BA7B5';
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.arc(0, -24, 28, dir > 0 ? -0.7 : Math.PI - 0.7, dir > 0 ? 0.7 : Math.PI + 0.7);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -24, 46, dir > 0 ? -0.7 : Math.PI - 0.7, dir > 0 ? 0.7 : Math.PI + 0.7);
        ctx.stroke();
      });
    }
    ctx.restore();
    return;
  }

  if (tile.type === 'community_chest') {
    // Peti / Lambang Dana Umum
    ctx.fillStyle = '#2BA7B5';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(-52, -32, 104, 72, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F3DCA4';
    ctx.fillRect(-52, -4, 104, 16);
    ctx.strokeRect(-52, -4, 104, 16);
    ctx.beginPath();
    ctx.arc(0, 4, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (tile.type === 'chance') {
    ctx.fillStyle = '#E99A45';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6;
    ctx.font = '900 132px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', 0, 8);
    ctx.strokeText('?', 0, 8);
    ctx.restore();
    return;
  }

  if (tile.type === 'tax') {
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFF6E3';
    ctx.font = '900 54px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Rp', 0, 4);
    ctx.restore();
    return;
  }

  // Ikon kota properti (bold, tegas, sesuai karakter daerah)
  ctx.strokeStyle = ink;
  ctx.fillStyle = accent;
  ctx.lineWidth = 6.5;

  const idx = tile.index;
  if ([1, 17, 46].includes(idx)) {
    // Atap adat melengkung (Padang / Solo / Jayapura)
    ctx.beginPath();
    ctx.moveTo(-58, -12);
    ctx.quadraticCurveTo(-24, 18, 0, -34);
    ctx.quadraticCurveTo(24, 18, 58, -12);
    ctx.lineTo(42, 46);
    ctx.lineTo(-42, 46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if ([3, 31].includes(idx)) {
    // Jembatan (Ampera / Palu)
    ctx.beginPath();
    ctx.moveTo(-60, 32);
    ctx.lineTo(60, 32);
    ctx.moveTo(-34, 32);
    ctx.lineTo(-34, -36);
    ctx.lineTo(-20, -36);
    ctx.lineTo(-20, 32);
    ctx.moveTo(20, 32);
    ctx.lineTo(20, -36);
    ctx.lineTo(34, -36);
    ctx.lineTo(34, 32);
    ctx.moveTo(-34, -22);
    ctx.lineTo(34, -22);
    ctx.stroke();
  } else if ([19, 41].includes(idx)) {
    // Candi / Gapura (Yogyakarta / Denpasar)
    ctx.fillRect(-52, 24, 104, 22);
    ctx.strokeRect(-52, 24, 104, 22);
    ctx.fillRect(-38, 0, 76, 24);
    ctx.strokeRect(-38, 0, 76, 24);
    ctx.beginPath();
    ctx.arc(0, 0, 26, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -52);
    ctx.lineTo(0, -26);
    ctx.stroke();
  } else if ([24, 43].includes(idx)) {
    // Tugu Khatulistiwa / Gong
    ctx.beginPath();
    ctx.arc(0, -8, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-56, -8);
    ctx.lineTo(56, -8);
    ctx.moveTo(-22, 24);
    ctx.lineTo(-22, 52);
    ctx.moveTo(22, 24);
    ctx.lineTo(22, 52);
    ctx.stroke();
  } else if ([26, 36, 52].includes(idx)) {
    // Perahu / Bahari (Banjarmasin / Makassar / Raja Ampat)
    ctx.beginPath();
    ctx.moveTo(-56, 22);
    ctx.lineTo(56, 22);
    ctx.lineTo(38, 48);
    ctx.lineTo(-38, 48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFF6E3';
    ctx.beginPath();
    ctx.moveTo(-4, 18);
    ctx.lineTo(-4, -48);
    ctx.lineTo(44, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if ([39, 51, 33, 49, 47].includes(idx)) {
    // Gunung / Alam Nusantara (Lombok / Ubud / Manado / Labuan Bajo / Sorong)
    ctx.beginPath();
    ctx.moveTo(-60, 44);
    ctx.lineTo(-10, -44);
    ctx.lineTo(34, 44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 44);
    ctx.lineTo(32, -16);
    ctx.lineTo(62, 44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if ([56, 58, 59, 22, 8].includes(idx)) {
    // Monumen / Pencakar Langit (Menteng / Sudirman / SCBD / Surabaya / Bogor)
    ctx.fillRect(-46, -6, 28, 54);
    ctx.strokeRect(-46, -6, 28, 54);
    ctx.fillRect(-14, -50, 32, 98);
    ctx.strokeRect(-14, -50, 32, 98);
    ctx.fillRect(22, 10, 26, 38);
    ctx.strokeRect(22, 10, 26, 38);
  } else {
    // Bangunan Heritage / Kubah (Medan / Bandung / Semarang / Cirebon / Mataram / Depok / Malang / Balikpapan / Ambon)
    ctx.beginPath();
    ctx.arc(0, -10, 30, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-48, -10, 96, 54);
    ctx.strokeRect(-48, -10, 96, 54);
    ctx.fillStyle = '#FFF6E3';
    ctx.fillRect(-14, 10, 28, 34);
    ctx.strokeRect(-14, 10, 28, 34);
  }

  ctx.restore();
}

export function createTileTexture(tile, maxAnisotropy = 8) {
  const isCorner = tile.type === 'corner';
  const width = isCorner ? 768 : 512;
  const height = isCorner ? 768 : 1024;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (isCorner) {
    const isLight = tile.cornerType === 'jail';
    ctx.fillStyle = tile.color;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = isLight ? '#1F2A24' : '#FFF6E3';
    ctx.lineWidth = 14;
    ctx.strokeRect(26, 26, width - 52, height - 52);

    ctx.fillStyle = isLight ? '#1F2A24' : '#FFF6E3';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const icons = {
      start: '★',
      jail: '⛓',
      free_parking: 'P',
      terminal_mudik: '🛣',
      go_to_jail: '⚠',
      stock_market: '▲',
    };

    ctx.font = 'bold 148px sans-serif';
    ctx.fillText(icons[tile.cornerType] || '●', width / 2, 275);

    ctx.font = '900 84px "Plus Jakarta Sans", sans-serif';
    const lines = wrapTextTwoLines(ctx, tile.shortName, width - 170);
    lines.forEach((line, i) => {
      ctx.fillText(line, width / 2, 465 + i * 92);
    });
  } else {
    // Warna permukaan petak: #FFF6E3
    ctx.fillStyle = '#FFF6E3';
    ctx.fillRect(0, 0, width, height);

    // Garis tepi halus petak
    ctx.strokeStyle = '#C9B18A';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, width - 10, height - 10);

    // 1. Strip warna grup di tepi dalam (atas kanvas)
    const stripH = 225;
    if (tile.type === 'property') {
      ctx.fillStyle = tile.color;
      ctx.fillRect(10, 10, width - 20, stripH);
      ctx.strokeStyle = '#7A4A28';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(10, 10 + stripH);
      ctx.lineTo(width - 10, 10 + stripH);
      ctx.stroke();
    } else {
      ctx.fillStyle = tile.color;
      ctx.globalAlpha = 0.28;
      ctx.fillRect(10, 10, width - 20, stripH * 0.72);
      ctx.globalAlpha = 1;
    }

    // 2. Ikon besar di tengah petak (proporsional agar nama bisa ekstra besar)
    drawTileIconCanvas(ctx, tile, width / 2, tile.type === 'property' ? 425 : 370, 1.38);

    // 3. Nama petak EKSTRA BESAR & TAJAM (#1F2A24, maksimal 2 baris, terbaca tanpa zoom)
    ctx.fillStyle = '#0F172A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 100px "Plus Jakarta Sans", sans-serif';

    const lines = wrapTextTwoLines(ctx, tile.shortName, width - 34);
    const baseY = lines.length > 1 ? 730 : 790;
    lines.forEach((line, i) => {
      ctx.fillText(line, width / 2, baseY + i * 112);
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Tekstur bingkai kayu jati (#7A4A28) berukir motif batik (HANYA untuk bingkai luar).
 */
export function createTeakBatikTexture(maxAnisotropy = 8) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#8D5832');
  grad.addColorStop(0.5, '#7A4A28');
  grad.addColorStop(1, '#5A341A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Serat kayu halus
  ctx.strokeStyle = 'rgba(255, 240, 210, 0.08)';
  ctx.lineWidth = 2;
  for (let y = 0; y < size; y += 9) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(size * 0.3, y + 4, size * 0.7, y - 4, size, y);
    ctx.stroke();
  }

  // Motif ukiran Batik Kawung emas halus
  const step = 48;
  ctx.strokeStyle = 'rgba(232, 213, 163, 0.45)';
  ctx.lineWidth = 2;
  for (let y = 0; y <= size; y += step) {
    for (let x = 0; x <= size; x += step) {
      ctx.beginPath();
      ctx.arc(x, y, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 246, 227, 0.42)';
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  texture.anisotropy = maxAnisotropy;
  return texture;
}

/**
 * Tekstur laut biru cerah (#2BA7B5) berulang dengan riak ombak halus untuk animasi ombak bergerak pelan.
 */
export function createOceanWaveTexture(maxAnisotropy = 8) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#2BA7B5';
  ctx.fillRect(0, 0, size, size);

  // Nuansa kedalaman air lembut
  for (let i = 0; i < 18; i++) {
    const x = (i * 97) % size;
    const y = (i * 131) % size;
    const g = ctx.createRadialGradient(x, y, 10, x, y, 90);
    g.addColorStop(0, 'rgba(92, 212, 224, 0.22)');
    g.addColorStop(1, 'rgba(43, 167, 181, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }

  // Garis ombak putih-biru lembut (tileable)
  ctx.strokeStyle = 'rgba(232, 252, 255, 0.32)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let row = 0; row < 8; row++) {
    const y = row * 64 + 28;
    const offset = (row % 2) * 32;
    for (let x = -64; x < size + 64; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x + offset, y);
      ctx.quadraticCurveTo(x + offset + 32, y - 9, x + offset + 64, y);
      ctx.quadraticCurveTo(x + offset + 96, y + 9, x + offset + 128, y);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2.4, 2.4);
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function createDieFaceTexture(value, maxAnisotropy = 8) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FFF6E3';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#7A4A28';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, size - 14, size - 14);

  const pips = {
    1: [[128, 128]],
    2: [[72, 72], [184, 184]],
    3: [[72, 72], [128, 128], [184, 184]],
    4: [[72, 72], [184, 72], [72, 184], [184, 184]],
    5: [[72, 72], [184, 72], [128, 128], [72, 184], [184, 184]],
    6: [[72, 60], [184, 60], [72, 128], [184, 128], [72, 196], [184, 196]],
  };

  ctx.fillStyle = value === 1 ? '#C93B3B' : '#1F2A24';
  for (const [x, y] of pips[value] || pips[1]) {
    ctx.beginPath();
    ctx.arc(x, y, 25, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}
