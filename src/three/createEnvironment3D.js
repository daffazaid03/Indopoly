import * as THREE from 'three';
import { createSoftGlowTexture } from './proceduralMaps.js';

/**
 * Suasana luar papan:
 * - Lautan biru cerah yang luas di luar bingkai papan
 * - Awan 3D bergerak pelan di langit
 * - Perahu-perahu kecil berlayar santai di laut luar
 * - Burung-burung mengepakkan sayap melintas pelan di atas kepulauan
 */

function createCloud3D(scale = 1) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.9,
    metalness: 0,
    transparent: true,
    opacity: 0.9,
  });

  const puffs = [
    [0, 0, 0, 1.3],
    [1.1, -0.15, 0.2, 0.95],
    [-1.1, -0.2, -0.1, 1.0],
    [0.45, 0.35, -0.25, 0.85],
    [-0.5, 0.25, 0.3, 0.8],
  ];
  puffs.forEach(([x, y, z, r]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat);
    m.position.set(x, y, z);
    m.scale.y = 0.62;
    group.add(m);
  });

  group.scale.setScalar(scale);
  return group;
}

function createSmallBoat3D() {
  const group = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x7a4a28, roughness: 0.7 });
  const sailMat = new THREE.MeshStandardMaterial({
    color: 0xfff6e3,
    roughness: 0.6,
    side: THREE.DoubleSide,
  });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.18, 0.36), hullMat);
  hull.position.y = 0.08;
  group.add(hull);

  const sail = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.78, 3), sailMat);
  sail.scale.set(1, 1, 0.15);
  sail.position.set(0.05, 0.55, 0);
  group.add(sail);

  return group;
}

function createBird3D() {
  const group = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: 0xfffdf8, side: THREE.DoubleSide });

  const leftWing = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.16), mat);
  leftWing.rotation.x = -Math.PI / 2;
  leftWing.position.x = -0.22;

  const rightWing = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.16), mat);
  rightWing.rotation.x = -Math.PI / 2;
  rightWing.position.x = 0.22;

  group.add(leftWing);
  group.add(rightWing);
  group.userData = { leftWing, rightWing };
  return group;
}

export function createEnvironment3D(oceanTex) {
  const group = new THREE.Group();

  // Lautan luar cerah di sekeliling papan kayu
  const outerOceanTex = oceanTex.clone();
  outerOceanTex.repeat.set(9, 9);
  outerOceanTex.needsUpdate = true;

  const outerOcean = new THREE.Mesh(
    new THREE.CircleGeometry(62, 48),
    new THREE.MeshStandardMaterial({
      map: outerOceanTex,
      color: 0x45bfd0,
      roughness: 0.42,
      metalness: 0.06,
    })
  );
  outerOcean.rotation.x = -Math.PI / 2;
  outerOcean.position.y = -0.82;
  outerOcean.receiveShadow = true;
  group.add(outerOcean);

  // Awan 3D di sekeliling langit luar
  const clouds = [];
  const cloudSpecs = [
    { x: -24, y: 6.5, z: -18, s: 1.5, speed: 0.32 },
    { x: 18, y: 7.5, z: -22, s: 1.8, speed: 0.24 },
    { x: -16, y: 5.5, z: 20, s: 1.3, speed: 0.28 },
    { x: 24, y: 6.0, z: 16, s: 1.4, speed: 0.22 },
    { x: 0, y: 8.2, z: -26, s: 1.9, speed: 0.2 },
  ];
  cloudSpecs.forEach((c) => {
    const mesh = createCloud3D(c.s);
    mesh.position.set(c.x, c.y, c.z);
    group.add(mesh);
    clouds.push({ mesh, speed: c.speed, baseY: c.y });
  });

  // Perahu-perahu kecil berlayar santai di laut luar papan
  const boats = [];
  const boatSpecs = [
    { radius: 15.8, angle: 0.4, speed: 0.06 },
    { radius: 17.5, angle: 2.5, speed: -0.05 },
    { radius: 16.4, angle: 4.4, speed: 0.055 },
  ];
  boatSpecs.forEach((b) => {
    const mesh = createSmallBoat3D();
    group.add(mesh);
    boats.push({ mesh, ...b });
  });

  // Burung-burung melintas pelan di langit
  const birds = [];
  const birdSpecs = [
    { radius: 11.5, y: 5.2, angle: 0.2, speed: 0.22, phase: 0 },
    { radius: 12.2, y: 5.5, angle: 0.45, speed: 0.22, phase: 1.2 },
    { radius: 14.0, y: 6.1, angle: 3.1, speed: -0.18, phase: 2.5 },
  ];
  birdSpecs.forEach((b) => {
    const mesh = createBird3D();
    group.add(mesh);
    birds.push({ mesh, ...b });
  });

  // Kabut tipis cakrawala (Volumetric Fog tiruan ringan, mati di Rendah)
  const horizonMist = new THREE.Mesh(
    new THREE.CylinderGeometry(36, 36, 8, 32, 1, true),
    new THREE.MeshBasicMaterial({
      map: createSoftGlowTexture('rgba(255, 242, 220, 0.45)'),
      color: 0xffe8c8,
      transparent: true,
      opacity: 0.28,
      side: THREE.BackSide,
      depthWrite: false,
    })
  );
  horizonMist.position.y = 2.6;
  group.add(horizonMist);

  const setVolumetricEnabled = (enabled) => {
    horizonMist.visible = enabled;
  };

  const update = (elapsed, skipAnimations = false) => {
    if (skipAnimations) return;

    outerOceanTex.offset.x = (elapsed * 0.01) % 1;
    outerOceanTex.offset.y = Math.sin(elapsed * 0.25) * 0.02;

    clouds.forEach((c, idx) => {
      c.mesh.position.x += c.speed * 0.016;
      if (c.mesh.position.x > 34) c.mesh.position.x = -34;
      c.mesh.position.y = c.baseY + Math.sin(elapsed * 0.6 + idx) * 0.18;
    });

    boats.forEach((b, idx) => {
      const a = b.angle + elapsed * b.speed;
      b.mesh.position.set(
        Math.cos(a) * b.radius,
        -0.78 + Math.sin(elapsed * 2.1 + idx) * 0.03,
        Math.sin(a) * b.radius
      );
      b.mesh.rotation.y = -a + (b.speed > 0 ? 0 : Math.PI);
    });

    birds.forEach((b) => {
      const a = b.angle + elapsed * b.speed;
      b.mesh.position.set(
        Math.cos(a) * b.radius,
        b.y + Math.sin(elapsed * 1.4 + b.phase) * 0.25,
        Math.sin(a) * b.radius
      );
      b.mesh.rotation.y = -a + (b.speed > 0 ? 0 : Math.PI);
      const flap = Math.sin(elapsed * 8.5 + b.phase) * 0.45;
      b.mesh.userData.leftWing.rotation.z = flap;
      b.mesh.userData.rightWing.rotation.z = -flap;
    });
  };

  return { group, setVolumetricEnabled, update };
}
