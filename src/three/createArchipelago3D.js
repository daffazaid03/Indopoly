import * as THREE from 'three';
import {
  createContactAOTexture,
  createOrganicNoiseTexture,
  createSoftGlowTexture,
} from './proceduralMaps.js';

/**
 * Diorama 3D Kepulauan Indonesia HIDUP:
 * - Procedural noise pada pulau (#6FAF5A) & pantai pasir (#E8D5A3)
 * - Ombak putih pantai berdenyut lembut
 * - Pohon kelapa bergoyang ditiup angin (dengan Subsurface Scattering ringan di daun)
 * - Sawah terasering di Jawa & Bali
 * - Pasar kecil Nusantara dengan tenda warna-warni & lampu hangat (emissive bloom)
 * - Warga kecil berjalan di pulau
 * - Lumba-lumba sesekali melompat di laut
 * - Gunung berasap + kabut tipis di puncak gunung (volumetric mist tiruan)
 * - Contact AO lembut di bawah bangunan
 */

function createExtrudedIsland(pointsXZ, sandMat, greenMat, foamMat, heightGreen = 0.16) {
  const group = new THREE.Group();

  let cx = 0;
  let cz = 0;
  pointsXZ.forEach(([x, z]) => {
    cx += x;
    cz += z;
  });
  cx /= pointsXZ.length;
  cz /= pointsXZ.length;

  // Ombak busa pantai
  const foamShape = new THREE.Shape();
  pointsXZ.forEach(([x, z], i) => {
    const fx = cx + (x - cx) * 1.1;
    const fz = cz + (z - cz) * 1.1;
    if (i === 0) foamShape.moveTo(fx, -fz);
    else foamShape.lineTo(fx, -fz);
  });
  foamShape.closePath();
  const foamGeo = new THREE.ShapeGeometry(foamShape);
  foamGeo.rotateX(-Math.PI / 2);
  const foamMesh = new THREE.Mesh(foamGeo, foamMat);
  foamMesh.position.y = 0.014;
  group.add(foamMesh);

  // Pantai Pasir (#E8D5A3 + procedural noise)
  const sandShape = new THREE.Shape();
  pointsXZ.forEach(([x, z], i) => {
    if (i === 0) sandShape.moveTo(x, -z);
    else sandShape.lineTo(x, -z);
  });
  sandShape.closePath();

  const sandGeo = new THREE.ExtrudeGeometry(sandShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  sandGeo.rotateX(-Math.PI / 2);
  const sandMesh = new THREE.Mesh(sandGeo, sandMat);
  sandMesh.position.y = 0.015;
  sandMesh.receiveShadow = true;
  sandMesh.castShadow = true;
  group.add(sandMesh);

  // Pulau Hijau (#6FAF5A + procedural noise)
  const greenShape = new THREE.Shape();
  pointsXZ.forEach(([x, z], i) => {
    const gx = cx + (x - cx) * 0.84;
    const gz = cz + (z - cz) * 0.84;
    if (i === 0) greenShape.moveTo(gx, -gz);
    else greenShape.lineTo(gx, -gz);
  });
  greenShape.closePath();

  const greenGeo = new THREE.ExtrudeGeometry(greenShape, {
    depth: heightGreen,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.045,
    bevelSegments: 2,
  });
  greenGeo.rotateX(-Math.PI / 2);
  const greenMesh = new THREE.Mesh(greenGeo, greenMat);
  greenMesh.position.y = 0.095;
  greenMesh.receiveShadow = true;
  greenMesh.castShadow = true;
  group.add(greenMesh);

  return { group, foamMesh };
}

function createContactAODisc(radius, aoTex) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({
      map: aoTex,
      transparent: true,
      depthWrite: false,
    })
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

/**
 * Pohon kelapa bergoyang dengan tiruan Subsurface Scattering pada daun.
 */
function createSwayingPalmTree(x, y, z, scale, leafMat, phase) {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.046, 0.38, 6),
    new THREE.MeshStandardMaterial({ color: 0x8b5a3c, roughness: 0.85 })
  );
  trunk.position.y = 0.19;
  trunk.rotation.z = 0.11;
  trunk.castShadow = true;
  tree.add(trunk);

  const crown = new THREE.Group();
  crown.position.set(-0.04, 0.37, 0);
  for (let i = 0; i < 5; i++) {
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3, 3), leafMat);
    frond.scale.set(1, 1, 0.24);
    const a = (i / 5) * Math.PI * 2;
    frond.position.set(Math.cos(a) * 0.13, -0.02, Math.sin(a) * 0.13);
    frond.rotation.z = -Math.cos(a) * 1.12;
    frond.rotation.x = Math.sin(a) * 1.12;
    frond.castShadow = true;
    crown.add(frond);
  }
  tree.add(crown);

  tree.position.set(x, y, z);
  tree.scale.setScalar(scale);
  return { tree, crown, phase };
}

/**
 * Sawah terasering hijau-emas di Jawa / Bali.
 */
function createRicePaddy(x, y, z, rotY = 0) {
  const group = new THREE.Group();
  const colors = [0x8bc34a, 0x9ccc65, 0x7cb342];
  colors.forEach((col, i) => {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(0.68 - i * 0.14, 0.045, 0.42 - i * 0.08),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.82 })
    );
    step.position.y = 0.022 + i * 0.042;
    step.receiveShadow = true;
    group.add(step);
  });
  group.position.set(x, y, z);
  group.rotation.y = rotY;
  return group;
}

/**
 * Pasar kecil Nusantara (tenda warna-warni + lampu pasar hangat dengan emissive bloom).
 */
function createSmallMarket(x, y, z, rotY, aoTex, glowTex, bloomSprites) {
  const group = new THREE.Group();
  const ao = createContactAODisc(0.55, aoTex);
  ao.position.y = 0.008;
  group.add(ao);

  const stallColors = [0xd96bb5, 0xef913f, 0x2ba7b5];
  stallColors.forEach((col, i) => {
    const sx = (i - 1) * 0.28;
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.12, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x7a4a28, roughness: 0.8 })
    );
    base.position.set(sx, 0.06, 0);
    base.castShadow = true;
    group.add(base);

    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 0.04, 0.22),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.65 })
    );
    awning.position.set(sx, 0.17, 0);
    awning.rotation.x = 0.15;
    awning.castShadow = true;
    group.add(awning);
  });

  // Lampu pasar hangat + emissive bloom sprite
  const lamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfff3b0 })
  );
  lamp.position.set(0, 0.28, 0.12);
  group.add(lamp);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffd275,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  glow.position.copy(lamp.position);
  glow.scale.set(0.65, 0.65, 1);
  group.add(glow);
  bloomSprites.push(glow);

  group.position.set(x, y, z);
  group.rotation.y = rotY;
  return group;
}

/**
 * Warga kecil berjalan bolak-balik di jalur pulau.
 */
function createWalkingVillager(pA, pB, shirtHex, speed, phase) {
  const person = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.045, 0.12, 6),
    new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.7 })
  );
  body.position.y = 0.07;
  body.castShadow = true;
  person.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.036, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.7 })
  );
  head.position.y = 0.16;
  person.add(head);

  return { person, pA, pB, speed, phase };
}

/**
 * Lumba-lumba kecil yang sesekali melompat keluar dari laut.
 */
function createJumpingDolphin(cx, cz, radius, period, offset) {
  const dGroup = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0x4b7f9e,
    roughness: 0.28,
    metalness: 0.12,
  });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.26, 6, 8), mat);
  body.rotation.z = Math.PI / 2;
  dGroup.add(body);

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 3), mat);
  tail.rotation.z = Math.PI / 2;
  tail.position.x = -0.22;
  dGroup.add(tail);

  dGroup.visible = false;
  return { mesh: dGroup, cx, cz, radius, period, offset };
}

/**
 * Gunung berasap + kabut tipis di puncak gunung (volumetric mist tiruan).
 */
function createSmokingVolcano(x, y, z, scale, mistTex, mistSprites) {
  const vol = new THREE.Group();
  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(0.48, 0.66, 10),
    new THREE.MeshStandardMaterial({ color: 0x5c7c4e, roughness: 0.86 })
  );
  cone.position.y = 0.33;
  cone.castShadow = true;
  vol.add(cone);

  const crater = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.14, 0.06, 8),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 })
  );
  crater.position.y = 0.63;
  vol.add(crater);

  // Kabut tipis di puncak gunung (volumetric fog tiruan)
  const peakMist = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: mistTex,
      color: 0xf0f9ff,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    })
  );
  peakMist.position.set(0, 0.68, 0);
  peakMist.scale.set(1.35, 0.72, 1);
  vol.add(peakMist);
  mistSprites.push(peakMist);

  const smokePuffs = [];
  const smokeMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    transparent: true,
    opacity: 0.65,
    roughness: 1,
  });

  for (let i = 0; i < 3; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), smokeMat.clone());
    puff.position.set(0, 0.7 + i * 0.25, 0);
    vol.add(puff);
    smokePuffs.push({ mesh: puff, phase: i * 0.33 });
  }

  vol.position.set(x, y, z);
  vol.scale.setScalar(scale);
  return { vol, smokePuffs };
}

export function createArchipelago3D() {
  const group = new THREE.Group();
  const foamMeshes = [];
  const allSmokePuffs = [];
  const swayingPalms = [];
  const villagers = [];
  const dolphins = [];
  const bloomSprites = [];
  const mistSprites = [];

  // 1. Procedural noise textures untuk pulau & pantai pasir
  const sandTex = createOrganicNoiseTexture('#E8D5A3', '#D4BD87', '#F7EAD0', 10, 2);
  const greenTex = createOrganicNoiseTexture('#6FAF5A', '#569444', '#8AC770', 10, 2);
  const aoTex = createContactAOTexture();
  const glowTex = createSoftGlowTexture('rgba(255, 224, 130, 0.95)');
  const mistTex = createSoftGlowTexture('rgba(240, 250, 255, 0.75)');

  const sandMat = new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.85 });
  const greenMat = new THREE.MeshStandardMaterial({ map: greenTex, roughness: 0.78 });
  const foamMat = new THREE.MeshBasicMaterial({
    color: 0xebfcff,
    transparent: true,
    opacity: 0.55,
  });

  // Daun kelapa dengan tiruan Subsurface Scattering (diaktifkan sesuai kualitas)
  const palmLeafMat = new THREE.MeshStandardMaterial({
    color: 0x459a4a,
    emissive: new THREE.Color(0x63b848),
    emissiveIntensity: 0.24,
    roughness: 0.58,
    side: THREE.DoubleSide,
  });

  const islandDefs = [
    {
      pts: [
        [-6.5, -3.4], [-5.6, -3.9], [-4.2, -2.2], [-3.2, 0.0],
        [-3.6, 2.0], [-4.5, 2.2], [-5.6, 0.3], [-6.5, -1.6],
      ],
      h: 0.18,
    },
    {
      pts: [
        [-3.5, 3.6], [-1.6, 3.7], [0.8, 3.9], [2.3, 4.2],
        [2.0, 5.0], [-0.4, 4.9], [-2.7, 4.6], [-3.7, 4.2],
      ],
      h: 0.17,
    },
    { pts: [[2.7, 4.2], [3.5, 4.2], [3.4, 4.9], [2.6, 4.9]], h: 0.15 },
    { pts: [[3.9, 4.1], [4.9, 4.0], [4.9, 4.7], [3.9, 4.8]], h: 0.14 },
    {
      pts: [
        [-2.5, -4.6], [-0.5, -5.6], [1.2, -4.8], [1.3, -2.6],
        [0.2, -2.1], [-1.8, -2.2], [-2.7, -3.3],
      ],
      h: 0.2,
    },
    {
      pts: [
        [2.1, -3.5], [3.4, -3.9], [3.9, -3.2], [2.9, -2.6], [2.9, -1.5],
        [3.8, -1.0], [3.4, -0.2], [2.6, -0.7], [2.5, 0.7], [1.8, 0.5], [1.9, -1.9],
      ],
      h: 0.17,
    },
    {
      pts: [[4.8, 0.6], [6.1, 0.2], [7.1, 1.1], [7.0, 2.5], [5.7, 2.4], [4.6, 1.5]],
      h: 0.18,
    },
  ];

  islandDefs.forEach(({ pts, h }) => {
    const { group: isl, foamMesh } = createExtrudedIsland(pts, sandMat, greenMat, foamMat, h);
    group.add(isl);
    foamMeshes.push(foamMesh);
  });

  // Pohon kelapa bergoyang
  const palms = [
    [-5.8, 0.27, -2.4, 1.05],
    [-4.1, 0.27, 1.2, 0.95],
    [-1.4, 0.29, -4.2, 1.1],
    [0.5, 0.29, -3.8, 1.0],
    [-0.9, 0.29, -2.8, 0.9],
    [2.6, 0.26, -2.9, 0.95],
    [3.05, 0.24, 4.5, 0.9],
    [4.4, 0.24, 4.4, 0.85],
    [5.8, 0.27, 1.4, 1.1],
    [6.4, 0.27, 1.8, 0.9],
  ];
  palms.forEach(([x, y, z, s], i) => {
    const p = createSwayingPalmTree(x, y, z, s, palmLeafMat, i * 0.7);
    group.add(p.tree);
    swayingPalms.push(p);
  });

  // Sawah terasering di Jawa & Bali
  group.add(createRicePaddy(-1.35, 0.26, 4.25, 0.12));
  group.add(createRicePaddy(2.95, 0.24, 4.55, -0.15));

  // Pasar kecil Nusantara dengan tenda & lampu hangat
  group.add(createSmallMarket(-4.2, 0.27, 0.45, 0.35, aoTex, glowTex, bloomSprites));
  group.add(createSmallMarket(-0.35, 0.29, -3.35, 0.1, aoTex, glowTex, bloomSprites));

  // Warga kecil berjalan di Jawa, Sumatera, & Kalimantan
  const villagerSpecs = [
    { a: new THREE.Vector3(-2.1, 0.27, 4.15), b: new THREE.Vector3(-0.3, 0.27, 4.35), col: 0xe64b4b, spd: 0.32, ph: 0 },
    { a: new THREE.Vector3(-4.5, 0.28, -0.1), b: new THREE.Vector3(-3.9, 0.28, 1.1), col: 0x2ba7b5, spd: 0.28, ph: 1.4 },
    { a: new THREE.Vector3(-1.0, 0.3, -3.6), b: new THREE.Vector3(0.4, 0.3, -3.1), col: 0xe8c547, spd: 0.25, ph: 2.8 },
  ];
  villagerSpecs.forEach((v) => {
    const vw = createWalkingVillager(v.a, v.b, v.col, v.spd, v.ph);
    group.add(vw.person);
    villagers.push(vw);
  });

  // Lumba-lumba sesekali melompat di perairan Bali/Sulawesi (di luar area dadu!)
  const d1 = createJumpingDolphin(3.5, 2.3, 0.55, 7.5, 1.0);
  const d2 = createJumpingDolphin(-2.4, -0.5, 0.5, 9.2, 4.5);
  group.add(d1.mesh, d2.mesh);
  dolphins.push(d1, d2);

  // Gunung berasap + kabut puncak
  const v1 = createSmokingVolcano(1.55, 0.26, 4.45, 0.95, mistTex, mistSprites);
  const v2 = createSmokingVolcano(-5.5, 0.27, -2.7, 0.85, mistTex, mistSprites);
  group.add(v1.vol, v2.vol);
  allSmokePuffs.push(...v1.smokePuffs, ...v2.smokePuffs);

  const setQualityFlags = ({ enableSSS, enableVolumetricFog, enableBloom }) => {
    palmLeafMat.emissiveIntensity = enableSSS ? 0.24 : 0;
    mistSprites.forEach((s) => {
      s.visible = enableVolumetricFog;
    });
    bloomSprites.forEach((s) => {
      s.visible = enableBloom;
    });
  };

  const update = (elapsed, skipAnimations = false) => {
    if (skipAnimations) return;

    // Ombak pantai berdenyut
    const wavePulse = 1 + Math.sin(elapsed * 2.2) * 0.015;
    foamMeshes.forEach((f) => f.scale.set(wavePulse, 1, wavePulse));
    foamMat.opacity = 0.36 + (Math.sin(elapsed * 2.2) + 1) * 0.16;

    // Pohon kelapa bergoyang ditiup angin laut
    swayingPalms.forEach((p) => {
      p.crown.rotation.z = Math.sin(elapsed * 1.9 + p.phase) * 0.09;
      p.crown.rotation.x = Math.cos(elapsed * 1.5 + p.phase) * 0.06;
    });

    // Warga kecil berjalan bolak-balik
    villagers.forEach((v) => {
      const t = (Math.sin(elapsed * v.speed + v.phase) + 1) * 0.5;
      v.person.position.lerpVectors(v.pA, v.pB, t);
      v.person.position.y += Math.abs(Math.sin(elapsed * 9 + v.phase)) * 0.02;
    });

    // Lumba-lumba melompat periodik (muncul ~1.3 detik tiap siklus)
    dolphins.forEach((d) => {
      const cyc = (elapsed + d.offset) % d.period;
      if (cyc < 1.3) {
        const p = cyc / 1.3;
        d.mesh.visible = true;
        const x = d.cx + (p - 0.5) * d.radius * 2.2;
        const y = Math.sin(p * Math.PI) * 0.65 - 0.08;
        d.mesh.position.set(x, y, d.cz);
        d.mesh.rotation.z = (0.5 - p) * 1.6;
      } else {
        d.mesh.visible = false;
      }
    });

    // Asap gunung naik perlahan
    allSmokePuffs.forEach((sp) => {
      const cycle = (elapsed * 0.32 + sp.phase) % 1;
      sp.mesh.position.y = 0.66 + cycle * 0.85;
      sp.mesh.position.x = Math.sin(cycle * 4 + sp.phase * 6) * 0.08;
      const sc = 0.7 + cycle * 1.1;
      sp.mesh.scale.setScalar(sc);
      sp.mesh.material.opacity = (1 - cycle) * 0.55;
    });
  };

  return { group, aoTex, glowTex, mistTex, setQualityFlags, update };
}
