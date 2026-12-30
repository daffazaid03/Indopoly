import { BOARD_DATA } from '../../data/boardData.js';
import { TOKEN_3D_CATALOG } from '../../three/createToken3D.js';
import AnimatedCurrency from '../common/AnimatedCurrency.jsx';

/**
 * Posisi 4 pojok layar untuk kartu pemain agar tidak menutupi petak papan.
 * P1: Kiri Atas | P2: Kanan Atas | P3: Kiri Bawah | P4: Kanan Bawah
 */
export const PLAYER_CORNER_POSITIONS = [
  { corner: 'top-left', cls: 'top-2.5 left-2.5 sm:top-3.5 sm:left-3.5', xPct: 12, yPct: 12 },
  { corner: 'top-right', cls: 'top-2.5 right-2.5 sm:top-3.5 sm:right-3.5', xPct: 88, yPct: 12 },
  { corner: 'bottom-left', cls: 'bottom-2.5 left-2.5 sm:bottom-3.5 sm:left-3.5', xPct: 12, yPct: 88 },
  { corner: 'bottom-right', cls: 'bottom-2.5 right-2.5 sm:bottom-3.5 sm:right-3.5', xPct: 88, yPct: 88 },
];

const AVATARS = ['🧭', '⛵', '👑', '🥁'];

export default function PlayerCornerCards({
  players = [],
  activePlayerId = null,
  skipAnimations = false,
}) {
  if (!players.length) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-20">
      {players.map((player, idx) => {
        const slot = PLAYER_CORNER_POSITIONS[idx % 4];
        const isCurrent = player.id === activePlayerId && !player.bankrupt;
        const tile = BOARD_DATA[player.position];
        const tokenMeta =
          TOKEN_3D_CATALOG.find((t) => t.id === player.tokenType) ??
          TOKEN_3D_CATALOG[idx % TOKEN_3D_CATALOG.length];
        const jailCards = Array.isArray(player.getOutOfJailCards)
          ? player.getOutOfJailCards.length
          : player.getOutOfJailCards ?? 0;

        return (
          <div
            key={player.id}
            className={`pointer-events-auto fixed ${slot.cls} transition-all duration-300 ${
              isCurrent ? 'z-30 scale-105 sm:scale-110' : 'z-20 scale-95 opacity-90'
            } ${player.bankrupt ? 'opacity-45 grayscale' : ''}`}
          >
            <div
              className={`flex w-40 items-center gap-2 rounded-2xl border-2 px-2.5 py-2 backdrop-blur-md sm:w-56 sm:gap-3 sm:px-3.5 sm:py-2.5 ${
                isCurrent
                  ? 'border-[#FDE047] bg-[#132622]/92 shadow-[0_0_26px_rgba(253,224,71,0.45)]'
                  : 'border-[#A88A5D]/60 bg-[#101B1B]/82 shadow-lg'
              }`}
              style={{
                borderLeftColor: player.color,
                borderLeftWidth: '5px',
              }}
            >
              {/* Avatar Karakter + Warna Pemain */}
              <div className="relative shrink-0">
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#FFF6E3] text-base shadow-md sm:h-11 sm:w-11 sm:text-xl"
                  style={{ backgroundColor: player.color }}
                  title={`${player.name} (${tokenMeta.name})`}
                >
                  <span>{tokenMeta.emoji || AVATARS[idx % AVATARS.length]}</span>
                </div>
                {isCurrent && (
                  <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#FDE047] text-[8px] font-black text-[#101B1B] shadow">
                    ★
                  </span>
                )}
              </div>

              {/* Info Pemain */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <p className="truncate text-xs font-extrabold text-[#FFF6E3] sm:text-sm">
                    {player.name}
                  </p>
                  {player.inJail && (
                    <span className="shrink-0 rounded bg-[#D75C54] px-1 py-0.5 text-[8px] font-extrabold text-white">
                      ⛓
                    </span>
                  )}
                  {jailCards > 0 && (
                    <span className="shrink-0 rounded bg-[#2BA7B5] px-1 py-0.5 text-[8px] font-extrabold text-white">
                      🎟{jailCards}
                    </span>
                  )}
                </div>

                <p className="truncate text-xs font-extrabold text-[#F3DCA4] sm:text-sm">
                  <AnimatedCurrency
                    value={player.balance}
                    instant={skipAnimations}
                    className="text-[#F3DCA4]"
                  />
                </p>

                <div className="mt-0.5 flex items-center justify-between text-[10px] text-[#CBD5E1]">
                  <span>🏠 {player.properties.length} Aset</span>
                  <span className="hidden truncate pl-1 opacity-80 sm:inline">
                    {tile?.shortName ?? 'MULAI'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
