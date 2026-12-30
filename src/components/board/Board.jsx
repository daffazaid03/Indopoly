import { useMemo } from 'react';
import { BOARD_DATA } from '../../data/boardData.js';
import {
  BOARD_CENTER,
  BOARD_VIEWBOX,
  buildHexBoardGeometry,
  getHexVertices,
  R_FRAME,
} from '../../utils/hexGeometry.js';
import BoardTile from './BoardTile.jsx';
import NusantaraMapArt from './NusantaraMapArt.jsx';
import PlayerToken from './PlayerToken.jsx';

const TOKEN_OFFSETS = [
  { dx: -13, dy: -9 },
  { dx: 13, dy: -9 },
  { dx: -13, dy: 11 },
  { dx: 13, dy: 11 },
];

export default function Board({
  players = [],
  displayPositions = {},
  hoppingPlayerId = null,
  highlightedTileIndex = null,
  viewMode = '3d',
  skipAnimations = false,
  properties = {},
  decks = null,
  activePlayer = null,
  lastDice = null,
  turnNumber = 1,
  latestMessage = null,
  selectedTile,
  onSelectTile,
  onHoverTile,
}) {
  const geometry = useMemo(() => buildHexBoardGeometry(), []);
  const frameVertices = useMemo(() => getHexVertices(R_FRAME - 14), []);
  const is3D = viewMode === '3d';

  // Kamera zoom halus mengikuti pion yang sedang melangkah, lalu kembali normal
  const cameraTransform = useMemo(() => {
    const baseTilt = is3D ? 'rotateX(29deg) translateY(-1.5%)' : 'rotateX(0deg)';
    if (!hoppingPlayerId || skipAnimations) {
      return `${baseTilt} scale(1)`;
    }
    const hopPos = displayPositions[hoppingPlayerId];
    const tileCenter = geometry.tiles[hopPos]?.center;
    if (!tileCenter) return `${baseTilt} scale(1)`;

    // Geser persentase berlawanan arah dari pusat papan agar pion berada di tengah fokus kamera
    const dxPct = ((BOARD_CENTER - tileCenter.x) / BOARD_VIEWBOX) * 28;
    const dyPct = ((BOARD_CENTER - tileCenter.y) / BOARD_VIEWBOX) * 28;
    return `${baseTilt} scale(1.18) translate(${dxPct.toFixed(2)}%, ${dyPct.toFixed(2)}%)`;
  }, [is3D, hoppingPlayerId, skipAnimations, displayPositions, geometry]);

  const playerColorById = useMemo(() => {
    const map = new Map();
    players.forEach((p) => map.set(p.id, p.color));
    return map;
  }, [players]);

  const playerIndexById = useMemo(() => {
    const map = new Map();
    players.forEach((p, idx) => map.set(p.id, idx));
    return map;
  }, [players]);

  // Hitung posisi visual pion (menggunakan displayPositions agar melompat petak demi petak)
  const tokenPlacements = useMemo(() => {
    const activeList = players.filter((p) => !p.bankrupt);
    const groupMap = new Map();
    activeList.forEach((player) => {
      const visualPos = displayPositions[player.id] ?? player.position;
      const list = groupMap.get(visualPos) || [];
      list.push(player);
      groupMap.set(visualPos, list);
    });

    const placements = [];
    for (const [tileIndex, tilePlayers] of groupMap.entries()) {
      const tileGeo = geometry.tiles[tileIndex];
      const anchor = tileGeo?.tokenAnchor;
      if (!anchor) continue;
      tilePlayers.forEach((player, idx) => {
        const offset =
          tilePlayers.length === 1
            ? { dx: 0, dy: 0 }
            : TOKEN_OFFSETS[idx % TOKEN_OFFSETS.length];
        placements.push({
          player,
          playerIndex: playerIndexById.get(player.id) ?? 0,
          x: anchor.x + offset.dx,
          y: anchor.y + offset.dy,
        });
      });
    }
    return placements;
  }, [players, displayPositions, geometry, playerIndexById]);

  const activeTile = activePlayer ? BOARD_DATA[activePlayer.position] : null;
  const trimmedMsg =
    latestMessage && latestMessage.length > 52
      ? latestMessage.slice(0, 51) + '…'
      : latestMessage;

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden p-1 sm:p-2"
      style={{ perspective: '1450px' }}
    >
      <div
        className="flex h-full w-full items-center justify-center"
        style={{
          transform: cameraTransform,
          transformStyle: 'preserve-3d',
          transition: skipAnimations
            ? 'none'
            : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <svg
          viewBox={`0 0 ${BOARD_VIEWBOX} ${BOARD_VIEWBOX}`}
          className={`h-full max-h-[calc(100vh-0.75rem)] w-auto max-w-full select-none ${
            is3D
              ? 'drop-shadow-[0_38px_46px_rgba(0,0,0,0.85)]'
              : 'drop-shadow-[0_24px_48px_rgba(0,0,0,0.68)]'
          }`}
          role="img"
          aria-label="Papan Monopoli Nusantara 60 Petak Segi Enam"
        >
        <defs>
          {/* Permukaan peta harta karun Nusantara (krem perkamen & laut lembut) */}
          <radialGradient id="boardSurfaceGrad" cx="50%" cy="46%" r="58%">
            <stop offset="0%" stopColor="#F5ECD7" />
            <stop offset="60%" stopColor="#E6D9BE" />
            <stop offset="100%" stopColor="#D2BE99" />
          </radialGradient>

          {/* Kayu jati berukir (Teak Wood Rim) */}
          <linearGradient id="woodRimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8C5932" />
            <stop offset="38%" stopColor="#6B3F20" />
            <stop offset="72%" stopColor="#522F16" />
            <stop offset="100%" stopColor="#3B200D" />
          </linearGradient>

          {/* Motif Batik Kawung Halus untuk bingkai kayu jati */}
          <pattern
            id="batikKawungPattern"
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="12" cy="12" r="7" fill="none" stroke="#D9B56D" strokeWidth="0.7" opacity="0.34" />
            <circle cx="0" cy="0" r="7" fill="none" stroke="#D9B56D" strokeWidth="0.7" opacity="0.34" />
            <circle cx="24" cy="0" r="7" fill="none" stroke="#D9B56D" strokeWidth="0.7" opacity="0.34" />
            <circle cx="0" cy="24" r="7" fill="none" stroke="#D9B56D" strokeWidth="0.7" opacity="0.34" />
            <circle cx="24" cy="24" r="7" fill="none" stroke="#D9B56D" strokeWidth="0.7" opacity="0.34" />
            <circle cx="12" cy="12" r="1.4" fill="#E8C97F" opacity="0.45" />
          </pattern>

          <linearGradient id="goldAccent" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#B88E44" />
            <stop offset="50%" stopColor="#F3DCA4" />
            <stop offset="100%" stopColor="#B88E44" />
          </linearGradient>

          <filter id="cardShadow" x="-15%" y="-15%" width="130%" height="135%">
            <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#101B1B" floodOpacity="0.34" />
          </filter>
        </defs>

        {/* Layer 1: Ketebalan 3D papan fisik kayu jati di atas meja */}
        <polygon
          points={geometry.framePolygonStr}
          transform={is3D ? 'translate(0, 24)' : 'translate(0, 12)'}
          fill="#221005"
          opacity="0.94"
        />
        {is3D && (
          <polygon
            points={geometry.framePolygonStr}
            transform="translate(0, 12)"
            fill="#472610"
            stroke="#2B1507"
            strokeWidth="2"
          />
        )}

        {/* Layer 2: Bingkai kayu jati berukir + overlay batik kawung */}
        <polygon
          points={geometry.framePolygonStr}
          fill="url(#woodRimGrad)"
          stroke="#D9B56D"
          strokeWidth="3"
        />
        <polygon
          points={geometry.framePolygonStr}
          fill="url(#batikKawungPattern)"
          pointerEvents="none"
        />

        {/* Paku kuningan emas di 6 sudut bingkai jati */}
        {frameVertices.map((pt, idx) => (
          <g key={idx} transform={`translate(${pt.x}, ${pt.y})`}>
            <circle cx="0" cy="0" r="6" fill="#3B200D" stroke="#D9B56D" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="2.2" fill="#F3DCA4" />
          </g>
        ))}

        {/* Layer 3: Dasar papan luar */}
        <polygon
          points={geometry.outerPolygonStr}
          fill="#E8DCC3"
          stroke="#D9B56D"
          strokeWidth="2"
        />

        {/* Layer 4: 60 Petak */}
        <g id="board-tiles">
          {BOARD_DATA.map((tile) => {
            const propState = properties[tile.index];
            const ownerColor = propState?.ownerId
              ? playerColorById.get(propState.ownerId) ?? null
              : null;
            return (
              <BoardTile
                key={tile.id}
                tile={tile}
                geometry={geometry.tiles[tile.index]}
                ownerColor={ownerColor}
                houses={propState?.houses ?? 0}
                isMortgaged={Boolean(propState?.mortgaged)}
                isSelected={selectedTile?.index === tile.index}
                isHighlighted={highlightedTileIndex === tile.index}
                onSelect={onSelectTile}
                onHover={onHoverTile}
              />
            );
          })}
        </g>

        {/* Layer 5: Area Tengah Papan — Peta Harta Karun Nusantara */}
        <g id="board-center">
          <polygon
            points={geometry.innerPolygonStr}
            fill="url(#boardSurfaceGrad)"
            stroke="#6E4526"
            strokeWidth="3.5"
          />
          <polygon
            points={geometry.innerDecoPolygonStr}
            fill="none"
            stroke="#A88A5D"
            strokeOpacity="0.55"
            strokeWidth="1.8"
            strokeDasharray="8 5"
          />

          {/* Ilustrasi SVG Peta Indonesia, ombak, kompas, & kapal Pinisi */}
          <NusantaraMapArt />

          {/* ZONA 1: BRANDING AREA */}
          <g transform={`translate(${BOARD_CENTER}, 392)`}>
            <rect
              x="-96"
              y="-54"
              width="192"
              height="24"
              rx="12"
              fill="#1F5C49"
              stroke="#D9B56D"
              strokeWidth="1.4"
            />
            <text
              x="0"
              y="-38"
              textAnchor="middle"
              fill="#F3DCA4"
              fontSize="11"
              fontWeight="800"
              letterSpacing="0.16em"
            >
              EDISI 60 PETAK
            </text>

            <text
              x="0"
              y="0"
              textAnchor="middle"
              fill="#172522"
              fontSize="38"
              fontWeight="800"
              letterSpacing="0.08em"
              style={{ fontFamily: 'Cinzel, Georgia, serif' }}
            >
              MONOPOLI
            </text>
            <text
              x="0"
              y="36"
              textAnchor="middle"
              fill="#1F5C49"
              fontSize="31"
              fontWeight="800"
              letterSpacing="0.14em"
              style={{ fontFamily: 'Cinzel, Georgia, serif' }}
            >
              NUSANTARA
            </text>

            <line
              x1="-130"
              y1="52"
              x2="130"
              y2="52"
              stroke="url(#goldAccent)"
              strokeWidth="2.2"
            />

            <text
              x="0"
              y="72"
              textAnchor="middle"
              fill="#4E3822"
              fontSize="12.5"
              fontWeight="700"
              fontStyle="italic"
            >
              “Jelajahi. Investasikan. Kuasai Nusantara.”
            </text>
          </g>

          {/* ZONA 2: CARD AREA (Dana Umum & Kesempatan) */}
          <g transform={`translate(${BOARD_CENTER}, 590)`}>
            <g transform="translate(-142, 0) rotate(-6)" filter="url(#cardShadow)">
              <rect
                x="-84"
                y="-54"
                width="168"
                height="108"
                rx="12"
                fill="#246655"
                transform="translate(5, 5)"
              />
              <rect
                x="-84"
                y="-54"
                width="168"
                height="108"
                rx="12"
                fill="#42A58C"
                stroke="#F3DCA4"
                strokeWidth="2.2"
              />
              <rect
                x="-75"
                y="-45"
                width="150"
                height="90"
                rx="8"
                fill="none"
                stroke="rgba(255,253,248,0.5)"
                strokeWidth="1.1"
                strokeDasharray="4 3"
              />
              <text x="0" y="-12" textAnchor="middle" fill="#FFFDF8" fontSize="22">
                ❖
              </text>
              <text
                x="0"
                y="13"
                textAnchor="middle"
                fill="#FFFDF8"
                fontSize="14.5"
                fontWeight="800"
                letterSpacing="0.08em"
              >
                DANA UMUM
              </text>
              <text
                x="0"
                y="32"
                textAnchor="middle"
                fill="rgba(255,253,248,0.9)"
                fontSize="10"
                fontWeight="700"
              >
                {decks?.community_chest?.length ?? 30} Kartu Aktif
              </text>
            </g>

            <g transform="translate(142, 0) rotate(6)" filter="url(#cardShadow)">
              <rect
                x="-84"
                y="-54"
                width="168"
                height="108"
                rx="12"
                fill="#A8651E"
                transform="translate(5, 5)"
              />
              <rect
                x="-84"
                y="-54"
                width="168"
                height="108"
                rx="12"
                fill="#E99A45"
                stroke="#FFFDF8"
                strokeWidth="2.2"
              />
              <rect
                x="-75"
                y="-45"
                width="150"
                height="90"
                rx="8"
                fill="none"
                stroke="rgba(255,253,248,0.55)"
                strokeWidth="1.1"
                strokeDasharray="4 3"
              />
              <text x="0" y="-10" textAnchor="middle" fill="#FFFDF8" fontSize="24" fontWeight="900">
                ?
              </text>
              <text
                x="0"
                y="13"
                textAnchor="middle"
                fill="#FFFDF8"
                fontSize="14.5"
                fontWeight="800"
                letterSpacing="0.08em"
              >
                KESEMPATAN
              </text>
              <text
                x="0"
                y="32"
                textAnchor="middle"
                fill="rgba(255,253,248,0.95)"
                fontSize="10"
                fontWeight="700"
              >
                {decks?.chance?.length ?? 30} Kartu Aktif
              </text>
            </g>
          </g>

          {/* ZONA 3: LIVE GAME INTERACTION STATUS */}
          <g transform={`translate(${BOARD_CENTER}, 782)`}>
            <rect
              x="-198"
              y="-62"
              width="396"
              height="124"
              rx="16"
              fill="#172522"
              fillOpacity="0.96"
              stroke="#D9B56D"
              strokeWidth="2"
            />
            {activePlayer ? (
              <>
                <text
                  x="0"
                  y="-32"
                  textAnchor="middle"
                  fill="#D9B56D"
                  fontSize="11.5"
                  fontWeight="800"
                  letterSpacing="0.14em"
                >
                  GILIRAN #{turnNumber} • {activePlayer.name.toUpperCase()}
                </text>
                <text
                  x="0"
                  y="-4"
                  textAnchor="middle"
                  fill="#F8FAF8"
                  fontSize="14.5"
                  fontWeight="700"
                >
                  {lastDice
                    ? `Dadu: ${lastDice.die1} + ${lastDice.die2} = ${lastDice.total}${
                        lastDice.isDouble ? ' (DOUBLE!)' : ''
                      }`
                    : `Siap lempar dadu di #${activeTile?.index ?? 0} ${activeTile?.shortName ?? 'MULAI'}`}
                </text>
                <text
                  x="0"
                  y="23"
                  textAnchor="middle"
                  fill="#CBD5E1"
                  fontSize="11"
                >
                  {trimmedMsg || 'Gunakan panel kanan untuk melempar dadu'}
                </text>
                <text
                  x="0"
                  y="46"
                  textAnchor="middle"
                  fill="#6EE7B7"
                  fontSize="10.5"
                  fontWeight="700"
                >
                  Posisi: #{activeTile?.index ?? 0} {activeTile?.name ?? 'MULAI'}
                </text>
              </>
            ) : (
              <>
                <text
                  x="0"
                  y="-18"
                  textAnchor="middle"
                  fill="#D9B56D"
                  fontSize="11.5"
                  fontWeight="800"
                  letterSpacing="0.14em"
                >
                  SETUP PERMAINAN
                </text>
                <text
                  x="0"
                  y="10"
                  textAnchor="middle"
                  fill="#F8FAF8"
                  fontSize="14"
                  fontWeight="600"
                >
                  Pilih 2–4 Pemain untuk Memulai
                </text>
              </>
            )}
          </g>
        </g>

        {/* Layer 6: Pion Miniatur Nusantara */}
        <g id="player-tokens">
          {tokenPlacements.map(({ player, playerIndex, x, y }) => (
            <PlayerToken
              key={player.id}
              player={player}
              playerIndex={playerIndex}
              x={x}
              y={y}
              isActive={activePlayer?.id === player.id}
              isHopping={hoppingPlayerId === player.id}
              is3D={is3D}
            />
          ))}
        </g>
        </svg>
      </div>
    </div>
  );
}
