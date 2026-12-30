import * as THREE from 'three';

/**
 * Generator peta tekstur prosedural ringan (60 fps friendly):
 * 1. Procedural Noise (FBM 2D) untuk variasi alami pulau, pasir, dan ombak
 * 2. Normal Mapping untuk serat kayu bingkai & riak air
 * 3. Roughness Map untuk kayu setengah mengilap & air mengilap
 * 4. Contact Ambient Occlusion (AO) disc lembut di bawah bangunan, pion, & petak
 * 5. Water Caustics untuk perairan dangkal
 * 6. Fresnel Rim ShaderMaterial untuk pion yang sedang giliran
 */

function hash2D(ix, iy) {
  const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function valueNoise2D(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

export function fbm2D(x, y, octaves = 3) {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * valueNoise2D(x * freq, y * freq);
    freq *= 2;
    amp *= 0.5;
  }
  return val;
}

/**
 * 1. Tekstur Noise Alami untuk Pulau (#6FAF5A) atau Pasir (#E8D5A3)
 */
export function createOrganicNoiseTexture(baseHex, darkHex, lightHex, scale = 8, repeat = 2) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);

  const base = new THREE.Color(baseHex);
  const dark = new THREE.Color(darkHex);
  const light = new THREE.Color(lightHex);
  const tmp = new THREE.Color();

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Tileable periodic noise approximation
      const nx = (x / size) * scale;
      const ny = (y / size) * scale;
      const n = fbm2D(nx, ny, 3);
      if (n < 0.5) {
        tmp.copy(dark).lerp(base, n * 2);
      } else {
        tmp.copy(base).lerp(light, (n - 0.5) * 2);
      }
      const idx = (y * size + x) * 4;
      img.data[idx] = Math.round(tmp.r * 255);
      img.data[idx + 1] = Math.round(tmp.g * 255);
      img.data[idx + 2] = Math.round(tmp.b * 255);
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  return tex;
}

/**
 * 2. Normal Map prosedural (dari height function) untuk serat kayu & riak air
 */
function buildNormalMapFromHeight(size, heightFn, strength = 2.0, repeat = 3) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);

  const hGrid = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      hGrid[y * size + x] = heightFn(x / size, y / size);
    }
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const ym = (y - 1 + size) % size;
      const yp = (y + 1) % size;

      const dx = (hGrid[y * size + xp] - hGrid[y * size + xm]) * strength;
      const dy = (hGrid[yp * size + x] - hGrid[ym * size + x]) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, dz);

      const idx = (y * size + x) * 4;
      img.data[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      img.data[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      img.data[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  return tex;
}

export function createWoodNormalMap() {
  return buildNormalMapFromHeight(
    128,
    (u, v) =>
      Math.sin(v * Math.PI * 16 + fbm2D(u * 6, v * 6, 2) * 3.0) * 0.5 +
      fbm2D(u * 12, v * 4, 2) * 0.4,
    1.8,
    4
  );
}

export function createWaterNormalMap() {
  return buildNormalMapFromHeight(
    128,
    (u, v) =>
      Math.sin((u * 4 + v * 2) * Math.PI * 2) * 0.35 +
      Math.cos((u * 2 - v * 5) * Math.PI * 2) * 0.35 +
      fbm2D(u * 10, v * 10, 2) * 0.45,
    2.2,
    4
  );
}

/**
 * 3. Roughness Map prosedural (kayu setengah mengilap / air mengilap)
 */
export function createRoughnessMap(minR = 0.38, maxR = 0.62, scale = 8, repeat = 3) {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = fbm2D((x / size) * scale, (y / size) * scale, 2);
      const v = Math.round((minR + (maxR - minR) * n) * 255);
      const idx = (y * size + x) * 4;
      img.data[idx] = v;
      img.data[idx + 1] = v;
      img.data[idx + 2] = v;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  return tex;
}

/**
 * 4. Contact Ambient Occlusion (AO) radial texture
 */
export function createContactAOTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const g = ctx.createRadialGradient(size / 2, size / 2, 8, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(12, 22, 18, 0.62)');
  g.addColorStop(0.55, 'rgba(12, 22, 18, 0.28)');
  g.addColorStop(1, 'rgba(12, 22, 18, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

/**
 * 5. Water Caustics texture (pola cahaya di perairan dangkal)
 */
export function createCausticsTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(195, 248, 255, 0.65)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 24; i++) {
    const cx = hash2D(i, 1) * size;
    const cy = hash2D(i, 2) * size;
    const r = 18 + hash2D(i, 3) * 32;
    // Gambar pola jaring cahaya tileable
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        ctx.beginPath();
        ctx.ellipse(cx + ox, cy + oy, r, r * 0.65, hash2D(i, 4) * Math.PI, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.2, 3.2);
  return tex;
}

/**
 * 6. Soft Glow Sprite Texture (untuk emissive bloom selektif & kabut puncak gunung)
 */
export function createSoftGlowTexture(innerRgba = 'rgba(255, 232, 150, 0.9)') {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  g.addColorStop(0, innerRgba);
  g.addColorStop(0.45, innerRgba.replace(/[\d.]+\)$/, '0.35)'));
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  return new THREE.CanvasTexture(canvas);
}

/**
 * 7. Fresnel Rim Light ShaderMaterial untuk pion yang sedang giliran
 */
export function createFresnelRimMaterial(colorHex = '#FDE047') {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: 1.25 },
      uPower: { value: 2.2 },
    },
    vertexShader: `
      varying vec3 vNormalW;
      varying vec3 vViewDirW;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDirW = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      uniform float uPower;
      varying vec3 vNormalW;
      varying vec3 vViewDirW;
      void main() {
        float fresnel = pow(1.0 - max(dot(normalize(vNormalW), normalize(vViewDirW)), 0.0), uPower);
        gl_FragColor = vec4(uColor, clamp(fresnel * uIntensity, 0.0, 0.92));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
  });
}
