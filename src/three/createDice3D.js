import * as THREE from 'three';
import { createDieFaceTexture } from './boardTextures.js';

/**
 * Dadu 3D Three.js yang berhenti tepat pada sisi atas (+Y) sesuai angka logika game (1–6).
 * Urutan material BoxGeometry: [+X, -X, +Y, -Y, +Z, -Z] -> [2, 5, 1, 6, 3, 4]
 */

export const DIE_TOP_EULERS = {
  1: new THREE.Euler(0, 0, 0),
  2: new THREE.Euler(0, 0, Math.PI / 2),
  3: new THREE.Euler(-Math.PI / 2, 0, 0),
  4: new THREE.Euler(Math.PI / 2, 0, 0),
  5: new THREE.Euler(0, 0, -Math.PI / 2),
  6: new THREE.Euler(Math.PI, 0, 0),
};

export function createDie3D(size = 0.72) {
  const faceValues = [2, 5, 1, 6, 3, 4];
  const materials = faceValues.map(
    (v) =>
      new THREE.MeshStandardMaterial({
        map: createDieFaceTexture(v),
        roughness: 0.3,
        metalness: 0.08,
      })
  );

  const geo = new THREE.BoxGeometry(size, size, size);
  const mesh = new THREE.Mesh(geo, materials);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
