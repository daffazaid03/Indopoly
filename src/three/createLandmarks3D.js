import * as THREE from 'three';
import { createSoftGlowTexture } from './proceduralMaps.js';

/**
 * Miniatur 3D ikon Nusantara di tengah papan (Monas, Rumah Gadang, Candi Borobudur, Kapal Pinisi)
 * serta miniatur 3D Rumah Adat, Hotel Adat, dan Bendera Pemilik di atas petak properti.
 */

function shadowify(mesh) {
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function createMonas3D() {
  const group = new THREE.Group();
  const marble = new THREE.MeshStandardMaterial({ color: 0xf8f6f0, roughness: 0.35 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xe8c547, metalness: 0.7, roughness: 0.22 });
  const stone = new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.65 });

  // Pelataran bawah
  const base = shadowify(new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, 1.15), stone));
  base.position.y = 0.11;
  group.add(base);

  // Cawan Monas
  const cup = shadowify(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.22, 0.32, 4), marble));
  cup.rotation.y = Math.PI / 4;
  cup.position.y = 0.36;
  group.add(cup);

  // Tugu tinggi
  const shaft = shadowify(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 1.75, 4), marble));
  shaft.rotation.y = Math.PI / 4;
  shaft.position.y = 1.25;
  group.add(shaft);

  // Lidah Api Emas + Emissive Bloom selektif
  const flame = shadowify(new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.38, 8), gold));
  flame.position.y = 2.3;
  group.add(flame);

  const flameGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createSoftGlowTexture('rgba(255, 224, 120, 0.95)'),
      color: 0xffd266,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  flameGlow.position.set(0, 2.35, 0);
  flameGlow.scale.set(0.85, 0.85, 1);
  group.add(flameGlow);
  group.userData.bloomSprites = [flameGlow];

  return group;
}

export function createRumahGadang3D() {
  const group = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x6b3f20, roughness: 0.7 });
  const darkRoof = new THREE.MeshStandardMaterial({ color: 0x262626, roughness: 0.55 });
  const goldTrim = new THREE.MeshStandardMaterial({ color: 0xd9b56d, metalness: 0.45, roughness: 0.35 });

  // Tiang panggung
  const stilt = shadowify(new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.2, 0.55), wood));
  stilt.position.y = 0.1;
  group.add(stilt);

  // Badan rumah kayu
  const body = shadowify(new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.45, 0.62), wood));
  body.position.y = 0.42;
  group.add(body);

  // Lis emas
  const trim = shadowify(new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.06, 0.65), goldTrim));
  trim.position.y = 0.65;
  group.add(trim);

  // Atap Gonjong kiri & kanan (melengkung ke atas seperti tanduk)
  const leftHorn = shadowify(new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.95, 4), darkRoof));
  leftHorn.position.set(-0.46, 0.98, 0);
  leftHorn.rotation.z = 0.42;
  group.add(leftHorn);

  const rightHorn = shadowify(new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.95, 4), darkRoof));
  rightHorn.position.set(0.46, 0.98, 0);
  rightHorn.rotation.z = -0.42;
  group.add(rightHorn);

  const centerRoof = shadowify(new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 4), darkRoof));
  centerRoof.position.set(0, 0.92, 0);
  group.add(centerRoof);

  return group;
}

export function createCandi3D() {
  const group = new THREE.Group();
  const andesite = new THREE.MeshStandardMaterial({ color: 0x6b6861, roughness: 0.85 });
  const darkStone = new THREE.MeshStandardMaterial({ color: 0x4f4c46, roughness: 0.9 });

  // 3 undakan piramida Borobudur
  const tiers = [
    { size: 1.45, h: 0.22, y: 0.11 },
    { size: 1.12, h: 0.22, y: 0.33 },
    { size: 0.78, h: 0.22, y: 0.55 },
  ];
  tiers.forEach((t, i) => {
    const mesh = shadowify(
      new THREE.Mesh(new THREE.BoxGeometry(t.size, t.h, t.size), i % 2 === 0 ? andesite : darkStone)
    );
    mesh.position.y = t.y;
    group.add(mesh);
  });

  // Stupa utama di puncak
  const mainStupa = shadowify(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.28, 0.42, 12), andesite));
  mainStupa.position.y = 0.87;
  group.add(mainStupa);

  const spire = shadowify(new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 8), darkStone));
  spire.position.y = 1.2;
  group.add(spire);

  // 4 stupa kecil di sudut teras atas
  const miniCoords = [
    [-0.36, -0.36],
    [0.36, -0.36],
    [-0.36, 0.36],
    [0.36, 0.36],
  ];
  miniCoords.forEach(([x, z]) => {
    const s = shadowify(new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 8), darkStone));
    s.position.set(x, 0.76, z);
    group.add(s);
  });

  return group;
}

export function createPinisi3D() {
  const group = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x5c3418, roughness: 0.65 });
  const mastMat = new THREE.MeshStandardMaterial({ color: 0x3b200d, roughness: 0.7 });
  // Layar Pinisi dengan Subsurface Scattering (tiruan ringan, hanya di layar kapal)
  const sailMat = new THREE.MeshStandardMaterial({
    color: 0xfff8e7,
    emissive: new THREE.Color(0xffe4a8),
    emissiveIntensity: 0.24,
    roughness: 0.55,
    side: THREE.DoubleSide,
  });
  group.userData.sssMaterials = [sailMat];
  const redMat = new THREE.MeshStandardMaterial({ color: 0xd75c54, roughness: 0.5 });

  // Lambung kapal
  const hull = shadowify(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.28, 0.48), hullMat));
  hull.position.y = 0.16;
  group.add(hull);

  const bow = shadowify(new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.55, 4), hullMat));
  bow.rotation.z = -Math.PI / 2;
  bow.position.set(0.95, 0.2, 0);
  group.add(bow);

  // Dua tiang utama
  [-0.28, 0.32].forEach((mx, i) => {
    const h = i === 0 ? 1.25 : 1.45;
    const mast = shadowify(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, h, 8), mastMat));
    mast.position.set(mx, 0.28 + h / 2, 0);
    group.add(mast);

    const sail = shadowify(new THREE.Mesh(new THREE.ConeGeometry(0.38, h * 0.78, 3), sailMat));
    sail.scale.set(1, 1, 0.16);
    sail.position.set(mx + 0.18, 0.28 + h * 0.48, 0);
    group.add(sail);
  });

  // Bendera merah di puncak tiang depan
  const flag = shadowify(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.02), redMat));
  flag.position.set(0.43, 1.66, 0);
  group.add(flag);

  return group;
}

/**
 * Miniatur 3D Rumah Adat berwarna pemilik (jelas terlihat dari jauh, skala 1.35x).
 */
export function createHouseAdat3D(ownerColorHex = '#1F5C49') {
  const group = new THREE.Group();
  const ownerCol = new THREE.Color(ownerColorHex);
  const wallMat = new THREE.MeshStandardMaterial({ color: ownerCol, roughness: 0.42 });
  const roofMat = new THREE.MeshStandardMaterial({
    color: ownerCol.clone().lerp(new THREE.Color(0xfff6e3), 0.28),
    roughness: 0.35,
    metalness: 0.18,
  });

  const body = shadowify(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.26), wallMat));
  body.position.y = 0.12;
  group.add(body);

  const roof = shadowify(new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.22, 4), roofMat));
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 0.34;
  group.add(roof);

  return group;
}

/**
 * Miniatur 3D Hotel Pendopo Emas beraksen warna pemilik untuk level 5.
 */
export function createHotelAdat3D(ownerColorHex = '#8C5932') {
  const group = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(ownerColorHex),
    roughness: 0.38,
  });
  const goldRoof = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    metalness: 0.65,
    roughness: 0.22,
  });

  const body = shadowify(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.4), baseMat));
  body.position.y = 0.18;
  group.add(body);

  const roof = shadowify(new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.32, 4), goldRoof));
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 0.5;
  group.add(roof);

  return group;
}

/**
 * Bendera 3D warna pemilik yang lebih tinggi & tegas di atas properti yang dibeli.
 */
export function createOwnerFlag3D(colorHex, isMortgaged = false) {
  const group = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xfde047, metalness: 0.6, roughness: 0.3 });
  const flagMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    roughness: 0.35,
    transparent: isMortgaged,
    opacity: isMortgaged ? 0.45 : 1,
  });

  const pole = shadowify(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 8), poleMat));
  pole.position.y = 0.36;
  group.add(pole);

  const cloth = shadowify(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.04), flagMat));
  cloth.position.set(0.18, 0.58, 0);
  group.add(cloth);

  return group;
}
