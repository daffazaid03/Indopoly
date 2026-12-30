import * as THREE from 'three';
import { createContactAOTexture, createFresnelRimMaterial } from './proceduralMaps.js';

let sharedTokenAOTex = null;
function getTokenAOTex() {
  if (!sharedTokenAOTex) sharedTokenAOTex = createContactAOTexture();
  return sharedTokenAOTex;
}

/**
 * 6 Pion Miniatur 3D khas Nusantara:
 * becak, pinisi, komodo, angklung, wayang, bajaj
 * Masing-masing berdiri tegak di atas pedestal emas dengan bayangan.
 */

export const TOKEN_3D_CATALOG = Object.freeze([
  { id: 'becak', name: 'Becak', emoji: '🛺' },
  { id: 'pinisi', name: 'Pinisi', emoji: '⛵' },
  { id: 'komodo', name: 'Komodo', emoji: '🦎' },
  { id: 'angklung', name: 'Angklung', emoji: '🎋' },
  { id: 'wayang', name: 'Wayang', emoji: '🎭' },
  { id: 'bajaj', name: 'Bajaj', emoji: '🚕' },
]);

function shadow(mesh) {
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function createToken3D(tokenType = 'becak', colorHex = '#E64B4B') {
  const group = new THREE.Group();
  const mainMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    roughness: 0.32,
    metalness: 0.18,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd9b56d,
    metalness: 0.65,
    roughness: 0.28,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xfff8e7, roughness: 0.5 });

  // Contact Ambient Occlusion lembut di bawah pedestal pion
  const aoDisc = new THREE.Mesh(
    new THREE.PlaneGeometry(1.05, 1.05),
    new THREE.MeshBasicMaterial({
      map: getTokenAOTex(),
      transparent: true,
      depthWrite: false,
    })
  );
  aoDisc.rotation.x = -Math.PI / 2;
  aoDisc.position.y = 0.008;
  group.add(aoDisc);

  // Pedestal emas bulat + cincin warna pemilik yang jelas di dasar pion
  const pedestal = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.37, 0.11, 20), goldMat));
  pedestal.position.y = 0.055;
  group.add(pedestal);

  const ownerRingMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(colorHex) });
  const ownerRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 10, 24), ownerRingMat);
  ownerRing.rotation.x = Math.PI / 2;
  ownerRing.position.y = 0.05;
  group.add(ownerRing);

  // Fresnel Rim Light shell (garis cahaya pada pion yang sedang giliran)
  const fresnelRim = new THREE.Mesh(
    new THREE.SphereGeometry(0.48, 16, 14),
    createFresnelRimMaterial('#FFF3B0')
  );
  fresnelRim.position.y = 0.42;
  fresnelRim.visible = false;
  group.add(fresnelRim);
  group.userData.fresnelRim = fresnelRim;

  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.11;

  switch (tokenType) {
    case 'becak': {
      // Kabin penumpang + kanopi + 3 roda
      const seat = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.34), mainMat));
      seat.position.set(0.04, 0.22, 0);
      bodyGroup.add(seat);

      const canopy = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.36, 10, 1, false, 0, Math.PI), ivoryMat));
      canopy.rotation.x = Math.PI / 2;
      canopy.rotation.z = Math.PI / 2;
      canopy.position.set(0.02, 0.38, 0);
      bodyGroup.add(canopy);

      [
        [0.14, 0.11, 0.2],
        [0.14, 0.11, -0.2],
        [-0.2, 0.11, 0],
      ].forEach(([wx, wy, wz]) => {
        const wheel = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 12), darkMat));
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(wx, wy, wz);
        bodyGroup.add(wheel);
      });
      break;
    }

    case 'pinisi': {
      const hull = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.24), mainMat));
      hull.position.y = 0.09;
      bodyGroup.add(hull);

      const mast = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.62, 8), darkMat));
      mast.position.set(-0.04, 0.42, 0);
      bodyGroup.add(mast);

      const sail1 = shadow(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.48, 3), ivoryMat));
      sail1.scale.set(1, 1, 0.2);
      sail1.position.set(0.06, 0.44, 0);
      bodyGroup.add(sail1);
      break;
    }

    case 'komodo': {
      const torso = shadow(new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.34, 6, 10), mainMat));
      torso.rotation.z = Math.PI / 2;
      torso.position.set(0, 0.16, 0);
      bodyGroup.add(torso);

      const head = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), mainMat));
      head.scale.set(1.3, 0.8, 0.9);
      head.position.set(0.26, 0.22, 0);
      bodyGroup.add(head);

      const tail = shadow(new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 8), mainMat));
      tail.rotation.z = Math.PI / 2.2;
      tail.position.set(-0.32, 0.11, 0);
      bodyGroup.add(tail);
      break;
    }

    case 'angklung': {
      // Bingkai bambu + 3 tabung vertikal
      const frameBot = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.08), darkMat));
      frameBot.position.y = 0.08;
      bodyGroup.add(frameBot);

      const frameTop = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.08), darkMat));
      frameTop.position.y = 0.54;
      bodyGroup.add(frameTop);

      [
        [-0.14, 0.48],
        [0, 0.38],
        [0.14, 0.28],
      ].forEach(([tx, h]) => {
        const tube = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, h, 10), mainMat));
        tube.position.set(tx, 0.1 + h / 2, 0);
        bodyGroup.add(tube);
      });
      break;
    }

    case 'wayang': {
      // Gunungan / Mahkota Wayang berdiri tegak
      const gunungan = shadow(new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.66, 6), mainMat));
      gunungan.scale.set(1, 1, 0.32);
      gunungan.position.y = 0.36;
      bodyGroup.add(gunungan);

      const crown = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), goldMat));
      crown.position.y = 0.72;
      bodyGroup.add(crown);
      break;
    }

    case 'bajaj':
    default: {
      // Badan Bajaj membulat khas Jakarta + 3 roda
      const lower = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.32), mainMat));
      lower.position.y = 0.17;
      bodyGroup.add(lower);

      const roof = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.2, 0.29), ivoryMat));
      roof.position.set(-0.02, 0.35, 0);
      bodyGroup.add(roof);

      const nose = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.16, 10), mainMat));
      nose.rotation.z = Math.PI / 2;
      nose.position.set(0.26, 0.18, 0);
      bodyGroup.add(nose);

      [
        [-0.16, 0.09, 0.17],
        [-0.16, 0.09, -0.17],
        [0.2, 0.09, 0],
      ].forEach(([wx, wy, wz]) => {
        const wheel = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 10), darkMat));
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(wx, wy, wz);
        bodyGroup.add(wheel);
      });
      break;
    }
  }

  group.add(bodyGroup);
  // Perbesar pion 1,5x agar mudah dilihat dari sudut kamera atas
  group.scale.setScalar(1.5);
  return group;
}
