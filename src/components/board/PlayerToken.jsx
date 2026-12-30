/**
 * Pion miniatur khas Nusantara:
 * P1: Becak | P2: Kapal Pinisi | P3: Komodo | P4: Angklung
 * Dilengkapi bayangan lembut dan halo emas saat aktif.
 */

export const TOKEN_THEMES = [
  { key: 'becak', name: 'Becak' },
  { key: 'pinisi', name: 'Pinisi' },
  { key: 'komodo', name: 'Komodo' },
  { key: 'angklung', name: 'Angklung' },
  { key: 'wayang', name: 'Wayang' },
  { key: 'bajaj', name: 'Bajaj' },
];

function MiniatureShape({ shapeKey }) {
  switch (shapeKey) {
    case 'becak':
      // Miniatur Becak
      return (
        <g fill="none" stroke="#FFFDF8" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M-6,-2 L2,-2 L4,3 L-5,3 Z" fill="#FFFDF8" fillOpacity="0.25" />
          <path d="M-6,-2 Q-3,-7 2,-5" />
          <circle cx="-4" cy="5.5" r="2.1" fill="#FFFDF8" />
          <circle cx="4.5" cy="5.5" r="2.1" fill="#FFFDF8" />
          <line x1="2" y1="-2" x2="5" y2="3" />
        </g>
      );
    case 'pinisi':
      // Miniatur Kapal Pinisi
      return (
        <g fill="#FFFDF8" stroke="#FFFDF8" strokeWidth="0.9" strokeLinejoin="round">
          <path d="M-7,3 L7,3 L4.5,6.5 L-4.5,6.5 Z" />
          <path d="M-1,2.5 L-1,-6 L-6,1.5 Z" fillOpacity="0.92" />
          <path d="M1,2.5 L1,-7 L6.5,1.5 Z" fillOpacity="0.82" />
        </g>
      );
    case 'komodo':
      // Miniatur Komodo
      return (
        <g fill="none" stroke="#FFFDF8" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M-7,4 Q-2,0 3,0 L7,-2" />
          <path d="M-2,2 L-4,6 M2,1 L4,5" />
          <circle cx="5.5" cy="-1.8" r="1" fill="#FFFDF8" />
        </g>
      );
    case 'wayang':
      return (
        <g fill="#FFFDF8" fillOpacity="0.3" stroke="#FFFDF8" strokeWidth="1.35" strokeLinejoin="round">
          <path d="M0,-7 C4,-2 5,2 4,6 L-4,6 C-5,2 -4,-2 0,-7 Z" />
          <line x1="0" y1="-4" x2="0" y2="6" />
        </g>
      );
    case 'bajaj':
      return (
        <g fill="none" stroke="#FFFDF8" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <rect x="-6" y="-4" width="10" height="7" rx="2" fill="#FFFDF8" fillOpacity="0.28" />
          <path d="M4,-1 L7,1 L7,3 L4,3" />
          <circle cx="-3.5" cy="5.2" r="1.8" fill="#FFFDF8" />
          <circle cx="4.5" cy="5.2" r="1.8" fill="#FFFDF8" />
        </g>
      );
    case 'angklung':
    default:
      // Miniatur Angklung
      return (
        <g fill="none" stroke="#FFFDF8" strokeWidth="1.35" strokeLinecap="round">
          <line x1="-6" y1="6" x2="6" y2="6" />
          <line x1="-6" y1="-5" x2="6" y2="-5" />
          <rect x="-4.5" y="-5" width="2.8" height="10.5" rx="0.8" fill="#FFFDF8" fillOpacity="0.35" />
          <rect x="0.5" y="-2.5" width="2.8" height="8" rx="0.8" fill="#FFFDF8" fillOpacity="0.35" />
        </g>
      );
  }
}

export default function PlayerToken({
  player,
  playerIndex = 0,
  x,
  y,
  isActive,
  isHopping = false,
  is3D = false,
}) {
  const shapeKey = player?.tokenType || TOKEN_THEMES[playerIndex % TOKEN_THEMES.length].key;
  const tokenLabelName =
    TOKEN_THEMES.find((t) => t.key === shapeKey)?.name ?? 'Pion';

  return (
    <g
      style={{
        transform: `translate(${x}px, ${y}px)`,
        transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      aria-label={`${player.name} (${tokenLabelName}) di petak ${player.position}`}
    >
      {/* Halo emas berputar halus untuk pemain aktif */}
      {isActive && (
        <circle
          cx={0}
          cy={0}
          r={16.5}
          fill="none"
          stroke="#F3DCA4"
          strokeWidth="2.4"
          strokeDasharray="5 3"
          opacity="0.95"
        />
      )}

      {/* Bayangan 3D pion di papan */}
      <ellipse
        cx={is3D ? 2 : 0}
        cy={is3D ? 12 : 10}
        rx={is3D ? 12.5 : 11.5}
        ry={is3D ? 5.5 : 4.5}
        fill="#101B1B"
        opacity="0.5"
      />

      {/* Alas pedestal pion berdiri tegak di mode 2.5D */}
      {is3D && (
        <ellipse
          cx={0}
          cy={8}
          rx={9.5}
          ry={3.8}
          fill="#3B200D"
          stroke="#D9B56D"
          strokeWidth="1"
        />
      )}

      {/* Badan miniatur berdiri tegak & melompat naik saat hopping */}
      <g
        style={{
          transform: isHopping
            ? `translateY(${is3D ? '-16px' : '-9px'}) scale(1.14, ${is3D ? '1.26' : '1.14'})`
            : is3D
              ? 'translateY(-6px) scale(1, 1.15)'
              : 'translateY(0px) scale(1)',
          transition: 'transform 140ms ease-out',
        }}
      >
        <circle
          cx={0}
          cy={0}
          r={12.5}
          fill={player.color}
          stroke={isActive ? '#F3DCA4' : '#FFFDF8'}
          strokeWidth={isActive ? 2.5 : 1.8}
        />
        <circle
          cx={0}
          cy={0}
          r={10.5}
          fill="none"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="0.9"
        />
        <g transform="scale(0.95)">
          <MiniatureShape shapeKey={shapeKey} />
        </g>
      </g>

      {/* Penanda status penjara */}
      {player.inJail && (
        <g transform="translate(9, -9)">
          <circle cx={0} cy={0} r={5.5} fill="#D75C54" stroke="#FFFDF8" strokeWidth="1.2" />
          <text x={0} y={2.4} textAnchor="middle" fill="#FFFDF8" fontSize="6.5" fontWeight="900">
            ⛓
          </text>
        </g>
      )}
    </g>
  );
}
