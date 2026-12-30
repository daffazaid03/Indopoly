import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { BOARD_DATA } from '../../data/boardData.js';
import { hasColorMonopoly } from '../../game/propertyManagement.js';
import { formatCompactCurrency } from '../../utils/formatCurrency.js';
import {
  createOceanWaveTexture,
  createTeakBatikTexture,
  createTileTexture,
} from '../../three/boardTextures.js';
import { createArchipelago3D } from '../../three/createArchipelago3D.js';
import { createDie3D, DIE_TOP_EULERS } from '../../three/createDice3D.js';
import { createEnvironment3D } from '../../three/createEnvironment3D.js';
import {
  createCandi3D,
  createHotelAdat3D,
  createHouseAdat3D,
  createMonas3D,
  createOwnerFlag3D,
  createPinisi3D,
  createRumahGadang3D,
} from '../../three/createLandmarks3D.js';
import { createToken3D, TOKEN_3D_CATALOG } from '../../three/createToken3D.js';
import {
  createCausticsTexture,
  createRoughnessMap,
  createWaterNormalMap,
  createWoodNormalMap,
} from '../../three/proceduralMaps.js';

const R_FRAME = 11.75;
const R_OUT = 11.05;
const R_IN = 8.4;
const TILE_H = ((R_OUT - R_IN) * Math.sqrt(3)) / 2; // ≈ 2.295
const TILE_W = R_IN / 9; // ≈ 0.933
const START_ANGLE_DEG = 60; // MULAI (#0) di kanan-bawah, bergerak ke kiri (searah jarum jam)

// Elevasi Y terpisah tegas — balok petak timbul 0.14 di atas dasar papan (nol z-fighting)
const Y_BASE_TOP = 0.0;
const Y_OCEAN_TOP = 0.02;
const TILE_BLOCK_HEIGHT = 0.14;
const Y_TILE_TOP = Y_BASE_TOP + TILE_BLOCK_HEIGHT; // +0.14
const TOKEN_BASE_SCALE = 1.5;

// Area pendaratan dadu di tengah-depan (bebas dari pulau & bangunan)
const DICE_ZONE_Z = 1.15;

// Hitung posisi kamera aman agar SELURUH 60 petak muat rapi di antara HUD atas & tombol bawah
const DEFAULT_CAM_TARGET = new THREE.Vector3(0, 0, 0.7);
const CAM_ELEV_RAD = (55 * Math.PI) / 180;

function computeSafeCamPos(width, height) {
  const aspect = Math.max(0.55, width / Math.max(1, height));
  const halfFovTan = Math.tan((38 * Math.PI) / 360);
  // Jarak vertikal agar 100% deretan atas & bawah bebas dari HUD atas & tombol bawah
  const dVertical = 30.8;
  // Jarak horizontal agar sisi kiri & kanan tidak terpotong di layar sempit/HP
  const dHorizontal = 24.8 / (0.86 * aspect * 2 * halfFovTan);
  const dist = Math.max(dVertical, dHorizontal);
  return new THREE.Vector3(
    0,
    dist * Math.sin(CAM_ELEV_RAD),
    dist * Math.cos(CAM_ELEV_RAD) + DEFAULT_CAM_TARGET.z
  );
}

// Posisi pion berdampingan rapi pada petak yang sama agar tidak bertumpuk
const TOKEN_SLOT_OFFSETS = [
  { u: -0.34, n: 0.42 },
  { u: 0.34, n: 0.42 },
  { u: -0.34, n: -0.2 },
  { u: 0.34, n: -0.2 },
];

function polarXZ(radius, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return new THREE.Vector2(radius * Math.cos(rad), radius * Math.sin(rad));
}

function buildHex3DLayout() {
  const outerVerts = Array.from({ length: 6 }, (_, k) => polarXZ(R_OUT, START_ANGLE_DEG + k * 60));
  const innerVerts = Array.from({ length: 6 }, (_, k) => polarXZ(R_IN, START_ANGLE_DEG + k * 60));
  const inset = (R_OUT - R_IN) / 2;

  const tiles = new Array(60);

  for (let k = 0; k < 6; k++) {
    const oStart = outerVerts[k];
    const oEnd = outerVerts[(k + 1) % 6];
    const iStart = innerVerts[k];
    const iEnd = innerVerts[(k + 1) % 6];

    const u = new THREE.Vector2().subVectors(iEnd, iStart).normalize();
    const pStart = oStart.clone().addScaledVector(u, inset);
    const pEnd = oEnd.clone().addScaledVector(u, -inset);
    const n = new THREE.Vector2().subVectors(pStart, iStart).normalize(); // normal keluar
    const outwardAngle = Math.atan2(n.x, n.y);

    // 1. Petak Sudut (kite presisi 4 titik)
    const prevK = (k + 5) % 6;
    const prevEdge = new THREE.Vector2().subVectors(innerVerts[k], innerVerts[prevK]).normalize();
    const prevPEnd = outerVerts[k].clone().addScaledVector(prevEdge, -inset);

    const cornerIndex = k * 10;
    const cornerCenter = new THREE.Vector2().addVectors(oStart, iStart).multiplyScalar(0.5);
    const cornerOutward = oStart.clone().normalize();
    const cornerTangent = new THREE.Vector2(cornerOutward.y, -cornerOutward.x);

    tiles[cornerIndex] = {
      index: cornerIndex,
      isCorner: true,
      center: cornerCenter,
      polygon: [oStart, prevPEnd, iStart, pStart],
      u: cornerTangent,
      n: cornerOutward,
      outwardAngle: Math.atan2(cornerOutward.x, cornerOutward.y),
    };

    // 2. Sembilan petak reguler di sisi k
    for (let slot = 0; slot < 9; slot++) {
      const tileIndex = cornerIndex + slot + 1;
      const tMid = (slot + 0.5) / 9;
      const iMid = new THREE.Vector2().lerpVectors(iStart, iEnd, tMid);
      const pMid = new THREE.Vector2().lerpVectors(pStart, pEnd, tMid);
      const center = new THREE.Vector2().addVectors(iMid, pMid).multiplyScalar(0.5);

      tiles[tileIndex] = {
        index: tileIndex,
        isCorner: false,
        center,
        u,
        n,
        outwardAngle,
      };
    }
  }

  return tiles;
}

function createHexShape(radius) {
  const shape = new THREE.Shape();
  for (let k = 0; k < 6; k++) {
    const pt = polarXZ(radius, START_ANGLE_DEG + k * 60);
    if (k === 0) shape.moveTo(pt.x, -pt.y);
    else shape.lineTo(pt.x, -pt.y);
  }
  shape.closePath();
  return shape;
}

function createHollowHexRingShape(outerR, innerR) {
  const shape = createHexShape(outerR);
  const hole = new THREE.Path();
  for (let k = 5; k >= 0; k--) {
    const pt = polarXZ(innerR, START_ANGLE_DEG + k * 60);
    if (k === 5) hole.moveTo(pt.x, -pt.y);
    else hole.lineTo(pt.x, -pt.y);
  }
  hole.closePath();
  shape.holes.push(hole);
  return shape;
}

/**
 * Balok 3D timbul untuk petak sudut (sejajar persis dengan balok petak reguler, celah tipis rapi).
 */
function createCornerBlockMeshes(polygon, center, topMat, sideMat) {
  const insetPts = polygon.map((p) => new THREE.Vector2().lerpVectors(center, p, 0.962));

  // 1. Badan balok sudut (ExtrudeGeometry setinggi TILE_BLOCK_HEIGHT)
  const blockShape = new THREE.Shape();
  insetPts.forEach((p, i) => {
    if (i === 0) blockShape.moveTo(p.x, -p.y);
    else blockShape.lineTo(p.x, -p.y);
  });
  blockShape.closePath();

  const blockGeo = new THREE.ExtrudeGeometry(blockShape, {
    depth: TILE_BLOCK_HEIGHT,
    bevelEnabled: false,
  });
  blockGeo.rotateX(-Math.PI / 2);
  const blockMesh = new THREE.Mesh(blockGeo, sideMat);
  blockMesh.position.y = Y_BASE_TOP;
  blockMesh.castShadow = true;
  blockMesh.receiveShadow = true;

  // 2. Permukaan atas petak sudut dengan UV tepat & winding menghadap +Y
  const positions = new Float32Array([
    insetPts[0].x, 0, insetPts[0].y,
    insetPts[1].x, 0, insetPts[1].y,
    insetPts[2].x, 0, insetPts[2].y,
    insetPts[3].x, 0, insetPts[3].y,
  ]);
  const normals = new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]);
  const uvs = new Float32Array([
    0.5, 0.04,
    0.96, 0.5,
    0.5, 0.96,
    0.04, 0.5,
  ]);
  const topGeo = new THREE.BufferGeometry();
  topGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  topGeo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  topGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  topGeo.setIndex([0, 2, 3, 0, 1, 2]);

  const topMesh = new THREE.Mesh(topGeo, topMat);
  topMesh.position.y = Y_TILE_TOP + 0.004;

  return { blockMesh, topMesh };
}

/**
 * Bingkai tepi 3D warna pemilik yang memeluk sekeliling balok petak.
 */
function createTileOwnerBorderMesh(colorHex, isMonopoly) {
  const w = TILE_W * 0.935;
  const h = TILE_H * 0.955;
  const t = 0.06;

  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, -h / 2);
  shape.lineTo(w / 2, -h / 2);
  shape.lineTo(w / 2, h / 2);
  shape.lineTo(-w / 2, h / 2);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-w / 2 + t, -h / 2 + t);
  hole.lineTo(-w / 2 + t, h / 2 - t);
  hole.lineTo(w / 2 - t, h / 2 - t);
  hole.lineTo(w / 2 - t, -h / 2 + t);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ShapeGeometry(shape);
  geo.rotateX(-Math.PI / 2);

  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(colorHex),
    transparent: true,
    opacity: isMonopoly ? 0.98 : 0.9,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData = {
    isMonopoly,
    baseColor: new THREE.Color(colorHex),
  };
  return mesh;
}

export default function Board3D({
  players = [],
  displayPositions = {},
  hoppingPlayerId = null,
  highlightedTileIndex = null,
  purchaseCelebration = null,
  onSkipCelebration,
  properties = {},
  activePlayer = null,
  lastDice = null,
  rollingTargetDice = null,
  isRollingDice = false,
  skipAnimations = false,
  graphicsQuality = 'medium',
  resetCameraSignal = 0,
  onSelectTile,
}) {
  const mountRef = useRef(null);
  const sceneCtxRef = useRef(null);
  const [hoverLabel, setHoverLabel] = useState(null);
  const propsRef = useRef({
    players,
    displayPositions,
    hoppingPlayerId,
    highlightedTileIndex,
    purchaseCelebration,
    properties,
    activePlayer,
    lastDice,
    rollingTargetDice,
    isRollingDice,
    skipAnimations,
    graphicsQuality,
    onSelectTile,
  });

  propsRef.current = {
    players,
    displayPositions,
    hoppingPlayerId,
    highlightedTileIndex,
    purchaseCelebration,
    properties,
    activePlayer,
    lastDice,
    rollingTargetDice,
    isRollingDice,
    skipAnimations,
    graphicsQuality,
    onSelectTile,
  };

  const handleResetCamera = useCallback(() => {
    const ctx = sceneCtxRef.current;
    if (!ctx) return;
    ctx.resetAnim = { active: true };
  }, []);

  useEffect(() => {
    if (resetCameraSignal > 0) {
      handleResetCamera();
    }
  }, [resetCameraSignal, handleResetCamera]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const layout = buildHex3DLayout();

    const scene = new THREE.Scene();
    // Langit biru tropis cerah dengan kabut cakrawala lembut
    scene.background = new THREE.Color('#86D2F0');
    scene.fog = new THREE.Fog('#A5E0F5', 38, 78);

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 700;
    const safeCamPos = computeSafeCamPos(width, height);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.5, 110);
    camera.position.copy(safeCamPos);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // 12. ACES Filmic Tone Mapping — exposure diatur agar warna tetap cerah
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(DEFAULT_CAM_TARGET);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 11;
    controls.maxDistance = Math.max(44, safeCamPos.length() * 1.4);
    controls.minPolarAngle = 0.18;
    controls.maxPolarAngle = Math.PI / 2.25;
    controls.update();

    // 5. Soft directional shadows — matahari sore yang hangat
    const ambient = new THREE.AmbientLight(0xfff5e4, 0.65);
    scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0xfff4e0, 0x6b4f35, 0.72);
    scene.add(hemi);

    const sunLight = new THREE.DirectionalLight(0xffdfb0, 1.52);
    sunLight.position.set(14, 19, 13);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 4;
    sunLight.shadow.camera.far = 55;
    const d = 14.5;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.radius = 3.5;
    scene.add(sunLight);

    // Bidang bayangan halus di bawah papan (di atas latar polos gelap)
    const shadowCatcher = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 46),
      new THREE.ShadowMaterial({ opacity: 0.42 })
    );
    shadowCatcher.rotation.x = -Math.PI / 2;
    shadowCatcher.position.y = -0.78;
    shadowCatcher.receiveShadow = true;
    scene.add(shadowCatcher);

    // 1. Dasar kayu papan solid di bawah balok petak (top ketat di Y_BASE_TOP = 0.00)
    const baseShape = createHexShape(R_OUT + 0.02);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.76,
      bevelEnabled: false,
    });
    baseGeo.rotateX(-Math.PI / 2);
    const baseMesh = new THREE.Mesh(
      baseGeo,
      new THREE.MeshStandardMaterial({ color: 0x4f2e17, roughness: 0.78 })
    );
    baseMesh.position.y = Y_BASE_TOP - 0.76;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    scene.add(baseMesh);

    // 2. Bingkai kayu jati (#7A4A28) berukir MOTIF BATIK + Normal Map serat kayu + Roughness Map setengah mengilap
    const teakTex = createTeakBatikTexture(maxAnisotropy);
    const woodNormalMap = createWoodNormalMap();
    const woodRoughnessMap = createRoughnessMap(0.4, 0.58, 8, 4);
    const rimShape = createHollowHexRingShape(R_FRAME, R_OUT);
    const rimGeo = new THREE.ExtrudeGeometry(rimShape, {
      depth: 0.94,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.06,
      bevelSegments: 2,
    });
    rimGeo.rotateX(-Math.PI / 2);
    const rimMesh = new THREE.Mesh(
      rimGeo,
      new THREE.MeshStandardMaterial({
        map: teakTex,
        normalMap: woodNormalMap,
        normalScale: new THREE.Vector2(0.75, 0.75),
        roughnessMap: woodRoughnessMap,
        roughness: 0.85,
        metalness: 0.08,
      })
    );
    rimMesh.position.y = Y_BASE_TOP - 0.76;
    rimMesh.castShadow = true;
    rimMesh.receiveShadow = true;
    scene.add(rimMesh);

    // 3. 60 Balok Petak Timbul (doff roughness 0.92, celah gelap AO, teks tajam unlit)
    const tileSideMat = new THREE.MeshStandardMaterial({
      color: 0xe2cfa9,
      roughness: 0.92,
      metalness: 0.0,
    });
    const tileMeshes = [];
    const tileMats = new Map();

    BOARD_DATA.forEach((tile) => {
      const geoInfo = layout[tile.index];
      const tex = createTileTexture(tile, maxAnisotropy);
      const topMat = new THREE.MeshBasicMaterial({
        map: tex,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      tileMats.set(tile.index, topMat);

      if (geoInfo.isCorner) {
        const cornerSideMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(tile.color).multiplyScalar(0.82),
          roughness: 0.6,
        });
        const { blockMesh, topMesh } = createCornerBlockMeshes(
          geoInfo.polygon,
          geoInfo.center,
          topMat,
          cornerSideMat
        );
        topMesh.userData = { tileIndex: tile.index };
        blockMesh.userData = { tileIndex: tile.index };
        scene.add(blockMesh);
        scene.add(topMesh);
        tileMeshes.push(topMesh, blockMesh);
      } else {
        // Balok petak reguler sedikit timbul dengan celah tipis antarpetak
        const boxGeo = new THREE.BoxGeometry(
          TILE_W * 0.935,
          TILE_BLOCK_HEIGHT,
          TILE_H * 0.955
        );
        const materials = [
          tileSideMat, // +X
          tileSideMat, // -X
          topMat, // +Y (atas: unlit tekstur tajam)
          tileSideMat, // -Y
          tileSideMat, // +Z
          tileSideMat, // -Z
        ];
        const mesh = new THREE.Mesh(boxGeo, materials);
        mesh.position.set(
          geoInfo.center.x,
          Y_BASE_TOP + TILE_BLOCK_HEIGHT / 2,
          geoInfo.center.y
        );
        mesh.rotation.y = geoInfo.outwardAngle;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { tileIndex: tile.index };
        scene.add(mesh);
        tileMeshes.push(mesh);
      }
    });

    // 4. Laut Tengah (#2BA7B5): Planar Reflection + Normal Map riak + Roughness mengilap + Water Caustics
    const oceanTex = createOceanWaveTexture(maxAnisotropy);
    const waterNormalMap = createWaterNormalMap();
    const waterRoughnessMap = createRoughnessMap(0.12, 0.24, 10, 3);
    const causticsTex = createCausticsTexture();

    const oceanShape = createHexShape(R_IN - 0.02);
    const oceanGeo = new THREE.ShapeGeometry(oceanShape);
    oceanGeo.rotateX(-Math.PI / 2);

    // 7. Planar Reflection HANYA pada laut di tengah papan (dimatikan di kualitas Rendah)
    const reflectorGeo = new THREE.ShapeGeometry(createHexShape(R_IN - 0.05));
    const planarReflector = new Reflector(reflectorGeo, {
      clipBias: 0.003,
      textureWidth: 256,
      textureHeight: 256,
      color: 0x3ba9b8,
    });
    planarReflector.rotation.x = -Math.PI / 2;
    planarReflector.position.y = Y_OCEAN_TOP - 0.006;
    scene.add(planarReflector);

    const oceanMat = new THREE.MeshStandardMaterial({
      map: oceanTex,
      normalMap: waterNormalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: waterRoughnessMap,
      roughness: 0.22,
      metalness: 0.14,
      transparent: true,
      opacity: 0.76,
    });
    const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    oceanMesh.position.y = Y_OCEAN_TOP;
    oceanMesh.receiveShadow = true;
    scene.add(oceanMesh);

    // 8. Water Caustics di perairan dangkal tengah (dimatikan di kualitas Rendah)
    const causticsMesh = new THREE.Mesh(
      oceanGeo,
      new THREE.MeshBasicMaterial({
        map: causticsTex,
        color: 0xdffbff,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    causticsMesh.position.y = Y_OCEAN_TOP + 0.006;
    scene.add(causticsMesh);

    // Penanda halus area kosong tengah-depan tempat dadu mendarat
    const diceZoneRing = new THREE.Mesh(
      new THREE.RingGeometry(1.58, 1.72, 36),
      new THREE.MeshBasicMaterial({
        color: 0xe8d5a3,
        transparent: true,
        opacity: 0.6,
        side: THREE.DoubleSide,
      })
    );
    diceZoneRing.rotation.x = -Math.PI / 2;
    diceZoneRing.position.set(0, Y_OCEAN_TOP + 0.015, DICE_ZONE_Z);
    scene.add(diceZoneRing);

    // Peta Indonesia 3D timbul hidup (pohon kelapa, rumah kecil, gunung berasap, ombak pantai)
    const archipelago = createArchipelago3D();
    archipelago.group.position.y = Y_OCEAN_TOP;
    scene.add(archipelago.group);

    // Suasana luar papan: laut luas cerah, awan 3D, perahu berlayar, burung terbang
    const environment = createEnvironment3D(oceanTex);
    scene.add(environment.group);

    // Miniatur 3D di pulaunya + Contact AO disc lembut di bawah tiap bangunan
    const addContactAO = (x, y, z, r) => {
      const ao = new THREE.Mesh(
        new THREE.PlaneGeometry(r * 2, r * 2),
        new THREE.MeshBasicMaterial({
          map: archipelago.aoTex,
          transparent: true,
          depthWrite: false,
        })
      );
      ao.rotation.x = -Math.PI / 2;
      ao.position.set(x, y, z);
      scene.add(ao);
    };

    const rumahGadang = createRumahGadang3D();
    rumahGadang.position.set(-4.8, Y_OCEAN_TOP + 0.27, -0.9); // Sumatra
    rumahGadang.rotation.y = 0.55;
    scene.add(rumahGadang);
    addContactAO(-4.8, Y_OCEAN_TOP + 0.275, -0.9, 0.95);

    const monas = createMonas3D();
    monas.position.set(-2.45, Y_OCEAN_TOP + 0.26, 4.1); // Jawa Barat / Jakarta
    scene.add(monas);
    addContactAO(-2.45, Y_OCEAN_TOP + 0.265, 4.1, 0.85);

    const candi = createCandi3D();
    candi.position.set(0.45, Y_OCEAN_TOP + 0.26, 4.35); // Jawa Tengah
    candi.rotation.y = -0.15;
    scene.add(candi);
    addContactAO(0.45, Y_OCEAN_TOP + 0.265, 4.35, 1.0);

    const pinisi = createPinisi3D();
    pinisi.position.set(4.1, Y_OCEAN_TOP + 0.03, -0.9); // Berlayar antarpulau di perairan Sulawesi
    scene.add(pinisi);

    // 5. Dua Dadu 3D di Area Kosong Tengah-Depan
    const die1Mesh = createDie3D(0.76);
    const die2Mesh = createDie3D(0.76);
    die1Mesh.position.set(-0.62, Y_OCEAN_TOP + 0.4, DICE_ZONE_Z + 0.12);
    die2Mesh.position.set(0.62, Y_OCEAN_TOP + 0.4, DICE_ZONE_Z - 0.12);
    scene.add(die1Mesh);
    scene.add(die2Mesh);

    // 6. Grup dinamis Pion 3D, Kepemilikan/Bangunan 3D, & Koin 3D Selebrasi
    const tokensGroup = new THREE.Group();
    const buildingsGroup = new THREE.Group();
    const coinsGroup = new THREE.Group();
    scene.add(tokensGroup);
    scene.add(buildingsGroup);
    scene.add(coinsGroup);

    // Halo emas pemain aktif
    const haloGeo = new THREE.RingGeometry(0.68, 0.82, 28);
    haloGeo.rotateX(-Math.PI / 2);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95,
    });
    const activeHalo = new THREE.Mesh(haloGeo, haloMat);
    activeHalo.position.y = Y_TILE_TOP + 0.02;
    activeHalo.visible = false;
    scene.add(activeHalo);

    // Raycaster klik petak
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e) => {
      downX = e.clientX;
      downY = e.clientY;
      if (sceneCtxRef.current) sceneCtxRef.current.resetAnim.active = false;
    };

    const onPointerUp = (e) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(tileMeshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.tileIndex;
        const tile = BOARD_DATA[idx];
        if (tile) propsRef.current.onSelectTile?.(tile);
      }
    };

    let lastHoverIdx = -1;

    const onPointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(tileMeshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.tileIndex;
        const tile = BOARD_DATA[idx];
        const tileGeo = layout[idx];
        if (tile && tileGeo) {
          const worldPt = new THREE.Vector3(tileGeo.center.x, Y_TILE_TOP + 0.5, tileGeo.center.y);
          worldPt.project(camera);
          const sx = (worldPt.x * 0.5 + 0.5) * rect.width;
          const sy = (-worldPt.y * 0.5 + 0.5) * rect.height;
          lastHoverIdx = idx;
          setHoverLabel({ tile, x: sx, y: sy });
          return;
        }
      }
      if (lastHoverIdx !== -1) {
        lastHoverIdx = -1;
        setHoverLabel(null);
      }
    };

    const onPointerLeave = () => {
      lastHoverIdx = -1;
      setHoverLabel(null);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    const ctx = {
      scene,
      camera,
      renderer,
      controls,
      layout,
      safeCamPos,
      tokensGroup,
      buildingsGroup,
      coinsGroup,
      tokenMap: new Map(),
      tileMats,
      monopolyBorders: [],
      dropAnimations: [], // rumah jatuh dari atas & membal saat membeli
      coinParticles: [], // koin 3D berhamburan saat membeli
      prevPropKeys: new Set(),
      oceanTex,
      waterNormalMap,
      causticsTex,
      oceanMat,
      planarReflector,
      causticsMesh,
      archipelago,
      environment,
      pinisi,
      monas,
      die1Mesh,
      die2Mesh,
      activeHalo,
      diceAnim: {
        active: false,
        startTime: 0,
        duration: 900,
        target1: new THREE.Quaternion(),
        target2: new THREE.Quaternion(),
      },
      resetAnim: { active: false },
      wasFollowing: false,
    };
    sceneCtxRef.current = ctx;

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        ctx.safeCamPos = computeSafeCamPos(w, h);
        controls.maxDistance = Math.max(44, ctx.safeCamPos.length() * 1.4);
      }
    });
    resizeObserver.observe(container);

    let rafId = null;
    const clock = new THREE.Clock();
    const goldShimmer = new THREE.Color(0xfff3b0);

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();
      const p = propsRef.current;

      // 1. Ombak laut, riak normal map, caustics, Pinisi berlayar antarpulau, suasana luar, & pulau hidup
      if (!p.skipAnimations) {
        ctx.oceanTex.offset.x = (elapsed * 0.018) % 1;
        ctx.oceanTex.offset.y = Math.sin(elapsed * 0.35) * 0.025;
        ctx.waterNormalMap.offset.x = (elapsed * 0.024) % 1;
        ctx.waterNormalMap.offset.y = (elapsed * 0.015) % 1;
        ctx.causticsTex.offset.x = -(elapsed * 0.022) % 1;
        ctx.causticsTex.offset.y = (elapsed * 0.018) % 1;

        // Pinisi berlayar melingkar halus antarpulau di perairan Sulawesi–Kalimantan–Maluku
        const sailAngle = elapsed * 0.22;
        const px = 4.05 + Math.cos(sailAngle) * 1.15;
        const pz = -0.85 + Math.sin(sailAngle) * 1.55;
        const nextPx = 4.05 + Math.cos(sailAngle + 0.05) * 1.15;
        const nextPz = -0.85 + Math.sin(sailAngle + 0.05) * 1.55;
        pinisi.position.set(px, Y_OCEAN_TOP + 0.03 + Math.sin(elapsed * 2.2) * 0.03, pz);
        pinisi.rotation.y = Math.atan2(-(nextPz - pz), nextPx - px);
        pinisi.rotation.z = Math.sin(elapsed * 1.7) * 0.04;
      }
      archipelago.update(elapsed, p.skipAnimations);
      environment.update(elapsed, p.skipAnimations);

      // 1b. Animasi rumah jatuh dari atas & membal saat membeli/membangun
      if (ctx.dropAnimations.length > 0) {
        ctx.dropAnimations = ctx.dropAnimations.filter((anim) => {
          anim.t = Math.min(1, anim.t + dt * 1.9);
          const t = anim.t;
          const bounce = Math.abs(Math.sin(t * Math.PI * 2.5)) * Math.pow(1 - t, 1.8) * 2.2;
          anim.obj.position.y = anim.baseY + bounce;
          const squash = t > 0.35 ? Math.sin(t * Math.PI * 5) * (1 - t) * 0.22 : 0;
          anim.obj.scale.set(1 + squash * 0.5, 1 - squash, 1 + squash * 0.5);
          if (t >= 1) {
            anim.obj.position.y = anim.baseY;
            anim.obj.scale.set(1, 1, 1);
          }
          return t < 1;
        });
      }

      // 1c. Animasi koin 3D berhamburan saat membeli properti
      if (ctx.coinParticles.length > 0) {
        ctx.coinParticles = ctx.coinParticles.filter((c) => {
          c.age += dt;
          c.vel.y -= 9.5 * dt;
          c.mesh.position.addScaledVector(c.vel, dt);
          if (c.mesh.position.y < Y_TILE_TOP + 0.08) {
            c.mesh.position.y = Y_TILE_TOP + 0.08;
            c.vel.y = Math.abs(c.vel.y) * 0.42;
            c.vel.x *= 0.8;
            c.vel.z *= 0.8;
          }
          c.mesh.rotation.y += dt * 10;
          c.mesh.rotation.x += dt * 6;
          if (c.age >= c.life) {
            ctx.coinsGroup.remove(c.mesh);
            return false;
          }
          return true;
        });
      }

      // 2. Tepi petak grup warna lengkap (monopoli) berkilau pelan
      if (ctx.monopolyBorders.length > 0) {
        const pulse = (Math.sin(elapsed * 2.6) + 1) * 0.5; // 0..1 pelan
        for (const borderMesh of ctx.monopolyBorders) {
          borderMesh.material.color
            .copy(borderMesh.userData.baseColor)
            .lerp(goldShimmer, p.skipAnimations ? 0.25 : pulse * 0.55);
          borderMesh.material.opacity = 0.72 + pulse * 0.28;
        }
      }

      // 3. Animasi lompatan pion + efek membal saat mendarat
      let followPos = null;
      for (const [playerId, entry] of ctx.tokenMap.entries()) {
        if (entry.hopT < 1) {
          entry.hopT = Math.min(1, entry.hopT + dt * (p.skipAnimations ? 20 : 6.2));
          const t = entry.hopT;
          entry.curPos.lerpVectors(entry.startPos, entry.targetPos, t);
          const arcY = Math.sin(t * Math.PI) * 1.25;
          entry.mesh.position.set(entry.curPos.x, Y_TILE_TOP + 0.01 + arcY, entry.curPos.z);

          if (t >= 1) entry.bounceT = 0;
        } else if (entry.bounceT < 1) {
          entry.bounceT = Math.min(1, entry.bounceT + dt * 5.5);
          const b = entry.bounceT;
          const squash = Math.sin(b * Math.PI * 2) * (1 - b) * 0.2;
          entry.mesh.scale.set(
            TOKEN_BASE_SCALE * (1 + squash * 0.6),
            TOKEN_BASE_SCALE * (1 - squash),
            TOKEN_BASE_SCALE * (1 + squash * 0.6)
          );
          entry.mesh.position.set(
            entry.targetPos.x,
            Y_TILE_TOP + 0.01 + Math.max(0, Math.sin(b * Math.PI) * 0.16 * (1 - b)),
            entry.targetPos.z
          );
          if (b >= 1) {
            entry.mesh.scale.setScalar(TOKEN_BASE_SCALE);
            entry.mesh.position.set(entry.targetPos.x, Y_TILE_TOP + 0.01, entry.targetPos.z);
          }
        }

        if (playerId === p.hoppingPlayerId) followPos = entry.mesh.position;
        const isCurrentPlayer = p.activePlayer?.id === playerId;
        if (entry.mesh.userData.fresnelRim) {
          entry.mesh.userData.fresnelRim.visible = isCurrentPlayer;
        }
        if (isCurrentPlayer) {
          ctx.activeHalo.visible = true;
          ctx.activeHalo.position.set(
            entry.mesh.position.x,
            Y_TILE_TOP + 0.015,
            entry.mesh.position.z
          );
          ctx.activeHalo.rotation.z = elapsed * 1.2;
        }
      }

      // 4. Animasi Dadu 3D memantul di area kosong tengah-depan
      if (ctx.diceAnim.active) {
        const now = performance.now();
        const progress = Math.min(1, (now - ctx.diceAnim.startTime) / ctx.diceAnim.duration);
        const bounce =
          Math.abs(Math.sin(progress * Math.PI * 3)) * Math.pow(1 - progress, 1.55) * 3.0;
        const yPos = Y_OCEAN_TOP + 0.4 + bounce;
        const spread = (1 - progress) * 0.72;

        ctx.die1Mesh.position.set(
          -0.62 - spread * 0.45,
          yPos,
          DICE_ZONE_Z + 0.12 + Math.sin(progress * 6) * spread * 0.3
        );
        ctx.die2Mesh.position.set(
          0.62 + spread * 0.45,
          yPos,
          DICE_ZONE_Z - 0.12 - Math.cos(progress * 6) * spread * 0.3
        );

        if (progress < 0.72) {
          ctx.die1Mesh.rotation.x += dt * 15;
          ctx.die1Mesh.rotation.y += dt * 12;
          ctx.die2Mesh.rotation.x -= dt * 14;
          ctx.die2Mesh.rotation.z += dt * 13;
        } else {
          const settleT = (progress - 0.72) / 0.28;
          ctx.die1Mesh.quaternion.slerp(ctx.diceAnim.target1, Math.min(1, settleT * 0.45 + 0.15));
          ctx.die2Mesh.quaternion.slerp(ctx.diceAnim.target2, Math.min(1, settleT * 0.45 + 0.15));
        }

        if (progress >= 1) {
          ctx.diceAnim.active = false;
          ctx.die1Mesh.position.set(-0.62, Y_OCEAN_TOP + 0.4, DICE_ZONE_Z + 0.12);
          ctx.die2Mesh.position.set(0.62, Y_OCEAN_TOP + 0.4, DICE_ZONE_Z - 0.12);
          ctx.die1Mesh.quaternion.copy(ctx.diceAnim.target1);
          ctx.die2Mesh.quaternion.copy(ctx.diceAnim.target2);
        }
      }

      // 5. Kamera: zoom ke petak saat membeli, ikuti pion saat jalan, lalu kembali aman ke seluruh papan
      const celebTile =
        p.purchaseCelebration && !p.skipAnimations
          ? ctx.layout[p.purchaseCelebration.tileIndex]
          : null;

      if (celebTile) {
        ctx.wasFollowing = true;
        ctx.resetAnim.active = false;
        const desiredTarget = new THREE.Vector3(celebTile.center.x, 0.35, celebTile.center.y);
        const desiredCam = new THREE.Vector3(
          celebTile.center.x * 1.15,
          9.8,
          celebTile.center.y * 1.15 + 6.5
        );
        controls.target.lerp(desiredTarget, 0.11);
        camera.position.lerp(desiredCam, 0.09);
      } else if (followPos && !p.skipAnimations) {
        ctx.wasFollowing = true;
        ctx.resetAnim.active = false;
        const desiredTarget = new THREE.Vector3(followPos.x * 0.65, 0.2, followPos.z * 0.65);
        const desiredCam = new THREE.Vector3(followPos.x * 0.75, 16.0, followPos.z * 0.75 + 11.2);
        controls.target.lerp(desiredTarget, 0.08);
        camera.position.lerp(desiredCam, 0.06);
      } else if (ctx.wasFollowing) {
        ctx.wasFollowing = false;
        ctx.resetAnim.active = true;
      }

      if (ctx.resetAnim.active) {
        controls.target.lerp(DEFAULT_CAM_TARGET, 0.09);
        camera.position.lerp(ctx.safeCamPos, 0.09);
        if (
          camera.position.distanceTo(ctx.safeCamPos) < 0.08 &&
          controls.target.distanceTo(DEFAULT_CAM_TARGET) < 0.05
        ) {
          camera.position.copy(ctx.safeCamPos);
          controls.target.copy(DEFAULT_CAM_TARGET);
          ctx.resetAnim.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneCtxRef.current = null;
    };
  }, []);

  // Sinkronisasi pion 3D
  useEffect(() => {
    const ctx = sceneCtxRef.current;
    if (!ctx) return;

    const activePlayers = players.filter((p) => !p.bankrupt);
    const activeIds = new Set(activePlayers.map((p) => p.id));

    for (const [id, entry] of ctx.tokenMap.entries()) {
      if (!activeIds.has(id)) {
        ctx.tokensGroup.remove(entry.mesh);
        ctx.tokenMap.delete(id);
      }
    }

    const byTile = new Map();
    activePlayers.forEach((pl) => {
      const posIdx = displayPositions[pl.id] ?? pl.position;
      const list = byTile.get(posIdx) || [];
      list.push(pl);
      byTile.set(posIdx, list);
    });

    activePlayers.forEach((pl, pIdx) => {
      const posIdx = displayPositions[pl.id] ?? pl.position;
      const tileGeo = ctx.layout[posIdx];
      if (!tileGeo) return;

      const siblings = byTile.get(posIdx) || [pl];
      const slotIdx = siblings.findIndex((s) => s.id === pl.id);
      const slot =
        siblings.length === 1
          ? { u: 0, n: 0.25 }
          : TOKEN_SLOT_OFFSETS[slotIdx % TOKEN_SLOT_OFFSETS.length];

      const worldX = tileGeo.center.x + tileGeo.u.x * slot.u + tileGeo.n.x * slot.n;
      const worldZ = tileGeo.center.y + tileGeo.u.y * slot.u + tileGeo.n.y * slot.n;
      const targetVec = new THREE.Vector3(worldX, Y_TILE_TOP + 0.01, worldZ);

      let entry = ctx.tokenMap.get(pl.id);
      const tokenType = pl.tokenType || TOKEN_3D_CATALOG[pIdx % TOKEN_3D_CATALOG.length].id;

      if (!entry || entry.tokenType !== tokenType || entry.color !== pl.color) {
        if (entry) ctx.tokensGroup.remove(entry.mesh);
        const mesh = createToken3D(tokenType, pl.color);
        mesh.position.copy(targetVec);
        ctx.tokensGroup.add(mesh);
        entry = {
          mesh,
          tokenType,
          color: pl.color,
          curPos: targetVec.clone(),
          startPos: targetVec.clone(),
          targetPos: targetVec.clone(),
          hopT: 1,
          bounceT: 1,
        };
        ctx.tokenMap.set(pl.id, entry);
      } else if (entry.targetPos.distanceTo(targetVec) > 0.02) {
        entry.startPos.copy(entry.mesh.position);
        entry.startPos.y = Y_TILE_TOP + 0.01;
        entry.targetPos.copy(targetVec);
        entry.hopT = skipAnimations ? 1 : 0;
        entry.bounceT = skipAnimations ? 1 : 0;
        if (skipAnimations) entry.mesh.position.copy(targetVec);
      }
    });
  }, [players, displayPositions, skipAnimations]);

  // Sinkronisasi Kualitas Grafis (Rendah / Sedang / Tinggi) — efek berat (6,7,8,10,11) mati di Rendah
  useEffect(() => {
    const ctx = sceneCtxRef.current;
    if (!ctx) return;

    const isLow = graphicsQuality === 'low';
    const isHigh = graphicsQuality === 'high';

    ctx.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, isLow ? 1.2 : isHigh ? 2 : 1.5)
    );

    // 7. Planar Reflection hanya aktif di Sedang/Tinggi
    ctx.planarReflector.visible = !isLow;
    ctx.oceanMat.opacity = isLow ? 0.98 : 0.74;

    // 8. Water Caustics hanya aktif di Sedang/Tinggi
    ctx.causticsMesh.visible = !isLow;

    // 6 (SSS), 10 (Volumetric Fog), 11 (Emissive Bloom)
    ctx.archipelago.setQualityFlags({
      enableSSS: !isLow,
      enableVolumetricFog: !isLow,
      enableBloom: !isLow,
    });
    ctx.environment.setVolumetricEnabled(!isLow);

    if (ctx.pinisi.userData.sssMaterials) {
      ctx.pinisi.userData.sssMaterials.forEach((m) => {
        m.emissiveIntensity = isLow ? 0 : 0.24;
      });
    }
    if (ctx.monas.userData.bloomSprites) {
      ctx.monas.userData.bloomSprites.forEach((s) => {
        s.visible = !isLow;
      });
    }
  }, [graphicsQuality]);

  // Sinkronisasi nyala petak saat dilewati pion
  useEffect(() => {
    const ctx = sceneCtxRef.current;
    if (!ctx) return;
    for (const [idx, mat] of ctx.tileMats.entries()) {
      mat.color.setHex(idx === highlightedTileIndex ? 0xfff099 : 0xffffff);
    }
  }, [highlightedTileIndex]);

  // TAHAP 3: Sinkronisasi Kepemilikan (Bendera + Tepi Warna Pemilik + Kilau Grup Lengkap + Bangunan)
  useEffect(() => {
    const ctx = sceneCtxRef.current;
    if (!ctx) return;

    while (ctx.buildingsGroup.children.length > 0) {
      ctx.buildingsGroup.remove(ctx.buildingsGroup.children[0]);
    }
    ctx.monopolyBorders = [];

    const colorById = new Map(players.map((p) => [p.id, p.color]));

    for (const [idxStr, prop] of Object.entries(properties ?? {})) {
      if (!prop?.ownerId) continue;
      const idx = Number(idxStr);
      const tile = BOARD_DATA[idx];
      const tileGeo = ctx.layout[idx];
      if (!tile || !tileGeo || tileGeo.isCorner) continue;

      const ownerColor = colorById.get(prop.ownerId) || '#D9B56D';
      const isMonopoly =
        tile.type === 'property' &&
        hasColorMonopoly(properties, prop.ownerId, tile.group);

      // 1. Pita tebal warna pemilik di tepi luar petak (jelas terlihat dari jauh!)
      const ribbonMesh = new THREE.Mesh(
        new THREE.BoxGeometry(TILE_W * 0.94, 0.075, 0.38),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(ownerColor),
          transparent: Boolean(prop.mortgaged),
          opacity: prop.mortgaged ? 0.45 : 1,
        })
      );
      ribbonMesh.position.set(
        tileGeo.center.x + tileGeo.n.x * 0.92,
        Y_TILE_TOP + 0.038,
        tileGeo.center.y + tileGeo.n.y * 0.92
      );
      ribbonMesh.rotation.y = tileGeo.outwardAngle;
      ctx.buildingsGroup.add(ribbonMesh);

      // Bingkai tepi keliling (berkilau pelan bila monopoli lengkap)
      const borderMesh = createTileOwnerBorderMesh(ownerColor, isMonopoly);
      borderMesh.position.set(tileGeo.center.x, Y_TILE_TOP + 0.008, tileGeo.center.y);
      borderMesh.rotation.y = tileGeo.outwardAngle;
      ctx.buildingsGroup.add(borderMesh);
      if (isMonopoly) ctx.monopolyBorders.push(borderMesh);

      // 2. Bendera pemilik + miniatur Rumah Adat berwarna pemilik di tepi dalam petak
      const holder = new THREE.Group();
      const holderBaseY = Y_TILE_TOP + 0.005;
      holder.position.set(
        tileGeo.center.x - tileGeo.n.x * 0.84,
        holderBaseY,
        tileGeo.center.y - tileGeo.n.y * 0.84
      );
      holder.rotation.y = tileGeo.outwardAngle;

      const houses = prop.houses ?? 0;
      const flag = createOwnerFlag3D(ownerColor, Boolean(prop.mortgaged));
      flag.position.set(-0.34, 0, 0);
      holder.add(flag);

      if (houses === 5) {
        const hotel = createHotelAdat3D(ownerColor);
        hotel.position.set(0.14, 0, 0);
        holder.add(hotel);
      } else if (houses > 0) {
        for (let h = 0; h < houses; h++) {
          const house = createHouseAdat3D(ownerColor);
          house.scale.setScalar(0.88);
          house.position.set(-0.04 + h * 0.24, 0, 0);
          holder.add(house);
        }
      } else {
        // Begitu tanah dibeli, langsung muncul 1 miniatur rumah penanda berwarna pemilik!
        const starterHouse = createHouseAdat3D(ownerColor);
        starterHouse.scale.setScalar(0.85);
        starterHouse.position.set(0.12, 0, 0);
        holder.add(starterHouse);
      }

      const propKey = `${idx}_${prop.ownerId}_${houses}`;
      if (!ctx.prevPropKeys.has(propKey) && !skipAnimations) {
        holder.position.y = holderBaseY + 2.2;
        ctx.dropAnimations.push({ obj: holder, baseY: holderBaseY, t: 0 });
      }
      ctx.buildingsGroup.add(holder);
    }

    ctx.prevPropKeys = new Set(
      Object.entries(properties ?? {})
        .filter(([, pr]) => pr?.ownerId)
        .map(([i, pr]) => `${i}_${pr.ownerId}_${pr.houses ?? 0}`)
    );
  }, [properties, players, skipAnimations]);

  // Spawn 14 koin 3D berhamburan saat selebrasi pembelian properti
  useEffect(() => {
    const ctx = sceneCtxRef.current;
    if (!ctx || !purchaseCelebration || skipAnimations) return;

    const tileGeo = ctx.layout[purchaseCelebration.tileIndex];
    if (!tileGeo) return;

    const coinGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.04, 12);
    coinGeo.rotateX(Math.PI / 2);
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      metalness: 0.75,
      roughness: 0.2,
    });

    for (let i = 0; i < 14; i++) {
      const coin = new THREE.Mesh(coinGeo, coinMat);
      coin.position.set(tileGeo.center.x, Y_TILE_TOP + 0.35, tileGeo.center.y);
      const angle = (i / 14) * Math.PI * 2 + Math.random() * 0.3;
      const spd = 1.1 + Math.random() * 1.4;
      ctx.coinsGroup.add(coin);
      ctx.coinParticles.push({
        mesh: coin,
        vel: new THREE.Vector3(
          Math.cos(angle) * spd,
          2.8 + Math.random() * 2.0,
          Math.sin(angle) * spd
        ),
        age: 0,
        life: 1.45,
      });
    }
  }, [purchaseCelebration, skipAnimations]);

  // Sinkronisasi lemparan Dadu 3D
  useEffect(() => {
    const ctx = sceneCtxRef.current;
    if (!ctx) return;

    if (isRollingDice && rollingTargetDice) {
      const q1 = new THREE.Quaternion().setFromEuler(
        DIE_TOP_EULERS[rollingTargetDice.die1] || DIE_TOP_EULERS[1]
      );
      const q2 = new THREE.Quaternion().setFromEuler(
        DIE_TOP_EULERS[rollingTargetDice.die2] || DIE_TOP_EULERS[1]
      );
      ctx.diceAnim = {
        active: true,
        startTime: performance.now(),
        duration: skipAnimations ? 50 : 900,
        target1: q1,
        target2: q2,
      };
    } else if (!isRollingDice && lastDice) {
      const q1 = new THREE.Quaternion().setFromEuler(
        DIE_TOP_EULERS[lastDice.die1] || DIE_TOP_EULERS[1]
      );
      const q2 = new THREE.Quaternion().setFromEuler(
        DIE_TOP_EULERS[lastDice.die2] || DIE_TOP_EULERS[1]
      );
      ctx.die1Mesh.quaternion.copy(q1);
      ctx.die2Mesh.quaternion.copy(q2);
    }
  }, [isRollingDice, rollingTargetDice, lastDice, skipAnimations]);

  const hoveredProp = hoverLabel ? properties?.[hoverLabel.tile.index] : null;
  const hoveredOwner = hoveredProp?.ownerId
    ? players.find((p) => p.id === hoveredProp.ownerId)
    : null;

  return (
    <div className="relative h-full w-full">
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Label nama besar melayang tepat di atas petak saat hover */}
      {hoverLabel && !purchaseCelebration && (
        <div
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full"
          style={{
            left: `${hoverLabel.x}px`,
            top: `${Math.max(58, hoverLabel.y - 12)}px`,
          }}
        >
          <div className="flex items-center gap-2 rounded-xl border-2 border-[#FFF6E3] bg-[#101B1B]/95 px-3.5 py-1.5 shadow-[0_10px_24px_rgba(0,0,0,0.65)] backdrop-blur-sm">
            <span
              className="h-3.5 w-3.5 shrink-0 rounded-sm border border-white/50"
              style={{ backgroundColor: hoverLabel.tile.color }}
            />
            <span className="whitespace-nowrap text-sm font-black tracking-wide text-[#FFF6E3]">
              {hoverLabel.tile.name}
            </span>
            {hoverLabel.tile.price && (
              <span className="whitespace-nowrap text-xs font-extrabold text-[#FDE047]">
                {formatCompactCurrency(hoverLabel.tile.price)}
              </span>
            )}
            {hoveredOwner && (
              <span
                className="rounded-full px-2 py-0.5 text-[10px] font-extrabold text-white"
                style={{ backgroundColor: hoveredOwner.color }}
              >
                {hoveredOwner.name}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Tombol Lewati saat selebrasi zoom beli properti */}
      {purchaseCelebration && (
        <button
          type="button"
          onClick={onSkipCelebration}
          className="pointer-events-auto fixed bottom-24 left-1/2 z-40 -translate-x-1/2 cursor-pointer rounded-full border border-[#F3DCA4] bg-[#101B1B]/90 px-4 py-1.5 text-xs font-bold text-[#F3DCA4] shadow-xl hover:bg-[#1F5C49]"
        >
          Lewati ⏭
        </button>
      )}
    </div>
  );
}
