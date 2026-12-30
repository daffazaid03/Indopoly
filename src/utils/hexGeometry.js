/**
 * Utilitas geometri Regular Hexagon untuk papan SVG 60 petak (viewBox 1200 × 1200).
 *
 * Orientasi visual (searah jarum jam — klasik Monopoli):
 * - Vertex 0 (Index 0 / MULAI) berada di sudut kanan-bawah (60° dalam koordinat SVG).
 * - Pergerakan searah jarum jam (sudut bertambah +60° setiap sisi):
 *   Sisi 1 (0–9):  bawah (kanan → kiri)
 *   Sisi 2 (10–19): kiri-bawah → kiri
 *   Sisi 3 (20–29): kiri → kiri-atas
 *   Sisi 4 (30–39): atas (kiri → kanan)
 *   Sisi 5 (40–49): kanan-atas → kanan
 *   Sisi 6 (50–59): kanan → kanan-bawah
 *
 * Urutan index petak 0–59 tetap 100% identik.
 */

export const BOARD_VIEWBOX = 1200;
export const BOARD_CENTER = 600;
export const R_FRAME = 594;
export const R_OUT = 560;
export const R_IN = 424;
export const TILE_HEIGHT = ((R_OUT - R_IN) * Math.sqrt(3)) / 2; // ≈ 117.78
export const TILE_WIDTH = R_IN / 9; // ≈ 47.11

const DEG_TO_RAD = Math.PI / 180;
const START_ANGLE_DEG = 60; // Sudut kanan-bawah di SVG (y ke bawah)

export function polarPoint(radius, angleDeg) {
  const rad = angleDeg * DEG_TO_RAD;
  return {
    x: BOARD_CENTER + radius * Math.cos(rad),
    y: BOARD_CENTER + radius * Math.sin(rad),
  };
}

export function getHexVertices(radius) {
  // Bertambah +60° = bergerak searah jarum jam (dari kanan-bawah ke kiri)
  return Array.from({ length: 6 }, (_, k) => polarPoint(radius, START_ANGLE_DEG + k * 60));
}

export function pointsToSvgString(points) {
  return points.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');
}

/**
 * Hitung geometri lengkap untuk semua 60 petak (index 0–59).
 */
export function buildHexBoardGeometry() {
  const outerVerts = getHexVertices(R_OUT);
  const innerVerts = getHexVertices(R_IN);

  // Vektor satuan tiap sisi (dari vertex k ke k+1) & normal mengarah keluar
  const sides = Array.from({ length: 6 }, (_, k) => {
    const oStart = outerVerts[k];
    const oEnd = outerVerts[(k + 1) % 6];
    const iStart = innerVerts[k];
    const iEnd = innerVerts[(k + 1) % 6];

    const dx = iEnd.x - iStart.x;
    const dy = iEnd.y - iStart.y;
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;

    // Proyeksi tegak lurus iStart & iEnd pada tepi luar (berjarak 0.5*(R_OUT - R_IN) dari sudut luar)
    const inset = (R_OUT - R_IN) / 2;
    const pStart = { x: oStart.x + ux * inset, y: oStart.y + uy * inset };
    const pEnd = { x: oEnd.x - ux * inset, y: oEnd.y - uy * inset };

    // Normal mengarah keluar (dari iStart ke pStart)
    const nx = (pStart.x - iStart.x) / TILE_HEIGHT;
    const ny = (pStart.y - iStart.y) / TILE_HEIGHT;

    // Sudut arah sisi (derajat) & rotasi teks agar tidak pernah terbalik (>90° atau <-90°)
    const edgeAngleDeg = (Math.atan2(uy, ux) * 180) / Math.PI;
    const isFlipped = edgeAngleDeg > 90.01 || edgeAngleDeg < -90.01;
    const textRotation = isFlipped ? normalizeAngle(edgeAngleDeg + 180) : normalizeAngle(edgeAngleDeg);

    return {
      k,
      oStart,
      oEnd,
      iStart,
      iEnd,
      pStart,
      pEnd,
      u: { x: ux, y: uy },
      n: { x: nx, y: ny },
      edgeAngleDeg,
      textRotation,
      isFlipped,
    };
  });

  const tiles = new Array(60);

  for (let k = 0; k < 6; k++) {
    const side = sides[k];
    const prevSide = sides[(k + 5) % 6];

    // 1. Petak sudut (Corner index = k * 10)
    const cornerIndex = k * 10;
    const cornerPolygon = [
      side.oStart, // titik sudut luar
      side.pStart, // batas awal sisi k
      side.iStart, // titik sudut dalam
      prevSide.pEnd, // batas akhir sisi k-1
    ];
    const cornerCenter = {
      x: (side.oStart.x + side.iStart.x) / 2,
      y: (side.oStart.y + side.iStart.y) / 2,
    };

    // Orientasi teks sudut: selalu horizontal (0°) agar paling mudah dibaca di keenam sudut
    tiles[cornerIndex] = {
      index: cornerIndex,
      sideIndex: k,
      isCorner: true,
      polygon: cornerPolygon,
      polygonStr: pointsToSvgString(cornerPolygon),
      center: cornerCenter,
      tokenAnchor: cornerCenter,
      textRotation: 0,
      width: 96,
      height: 96,
    };

    // 2. Sembilan petak reguler di sisi k (slot 1..9)
    for (let slot = 0; slot < 9; slot++) {
      const tileIndex = cornerIndex + slot + 1;
      const t0 = slot / 9;
      const t1 = (slot + 1) / 9;

      const innerA = lerpPoint(side.iStart, side.iEnd, t0);
      const innerB = lerpPoint(side.iStart, side.iEnd, t1);
      const outerB = lerpPoint(side.pStart, side.pEnd, t1);
      const outerA = lerpPoint(side.pStart, side.pEnd, t0);

      // Strip warna di sisi dalam (menghadap pusat papan, tinggi 22px)
      const stripRatio = 22 / TILE_HEIGHT;
      const stripOuterA = lerpPoint(innerA, outerA, stripRatio);
      const stripOuterB = lerpPoint(innerB, outerB, stripRatio);

      const center = {
        x: (innerA.x + innerB.x + outerA.x + outerB.x) / 4,
        y: (innerA.y + innerB.y + outerA.y + outerB.y) / 4,
      };

      // Pusat konten teks (sedikit menjauh dari strip warna)
      const contentCenter = {
        x: center.x + side.n.x * 7,
        y: center.y + side.n.y * 7,
      };

      // Zona parkir pion di tepi luar petak agar tidak menutupi teks kota
      const tokenAnchor = {
        x: center.x + side.n.x * 36,
        y: center.y + side.n.y * 36,
      };

      tiles[tileIndex] = {
        index: tileIndex,
        sideIndex: k,
        isCorner: false,
        polygon: [innerA, innerB, outerB, outerA],
        polygonStr: pointsToSvgString([innerA, innerB, outerB, outerA]),
        colorStripPolygonStr: pointsToSvgString([innerA, innerB, stripOuterB, stripOuterA]),
        center,
        contentCenter,
        tokenAnchor,
        edgeAngleDeg: side.edgeAngleDeg,
        textRotation: side.textRotation,
        isFlipped: side.isFlipped,
        normal: side.n,
        tangent: side.u,
        width: TILE_WIDTH,
        height: TILE_HEIGHT,
      };
    }
  }

  return {
    framePolygonStr: pointsToSvgString(getHexVertices(R_FRAME)),
    outerPolygonStr: pointsToSvgString(outerVerts),
    innerPolygonStr: pointsToSvgString(innerVerts),
    innerDecoPolygonStr: pointsToSvgString(getHexVertices(R_IN - 14)),
    tiles,
  };
}

function lerpPoint(a, b, t) {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  };
}

function normalizeAngle(deg) {
  let a = ((deg + 180) % 360 + 360) % 360 - 180;
  if (a === -180) a = 180;
  return a;
}
