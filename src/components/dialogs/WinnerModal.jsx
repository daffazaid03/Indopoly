import { calculatePlayerNetWorth } from '../../game/bankruptcyManagement.js';
import { formatCurrency } from '../../utils/formatCurrency.js';

const CONFETTI_PIECES = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  left: `${(i * 3.4) % 100}%`,
  color: ['#D9B56D', '#2BA7B5', '#E99A45', '#E64B4B', '#6FAF5A', '#FDE047'][i % 6],
  delay: `${(i * 0.14) % 2.2}s`,
  duration: `${2.3 + (i % 4) * 0.5}s`,
  size: i % 2 === 0 ? 'h-3 w-2' : 'h-2.5 w-2.5 rounded-full',
}));

const FIREWORKS = [
  { id: 1, left: '16%', top: '22%', color: '#FDE047', delay: '0s' },
  { id: 2, left: '84%', top: '20%', color: '#2BA7B5', delay: '0.45s' },
  { id: 3, left: '24%', top: '74%', color: '#FB7185', delay: '0.9s' },
  { id: 4, left: '78%', top: '72%', color: '#4ADE80', delay: '1.25s' },
  { id: 5, left: '50%', top: '12%', color: '#F59E0B', delay: '0.65s' },
];

export default function WinnerModal({
  winnerId,
  players,
  properties,
  turnNumber,
  skipAnimations = false,
  onPlayAgain,
}) {
  const winner = players.find((p) => p.id === winnerId);
  if (!winner) return null;

  const ranked = [...players].sort((a, b) => {
    if (a.id === winner.id) return -1;
    if (b.id === winner.id) return 1;
    return calculatePlayerNetWorth(b, properties) - calculatePlayerNetWorth(a, properties);
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#091010]/82 p-4 backdrop-blur-sm">
      {/* Kembang Api & Konfeti Kemenangan */}
      {!skipAnimations && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          {FIREWORKS.map((fw) => (
            <div
              key={fw.id}
              className="animate-firework absolute h-28 w-28 -translate-x-1/2 -translate-y-1/2"
              style={{ left: fw.left, top: fw.top, animationDelay: fw.delay }}
            >
              <svg viewBox="0 0 100 100" className="h-full w-full">
                {Array.from({ length: 12 }).map((_, idx) => {
                  const rad = (idx / 12) * Math.PI * 2;
                  const x1 = 50 + Math.cos(rad) * 14;
                  const y1 = 50 + Math.sin(rad) * 14;
                  const x2 = 50 + Math.cos(rad) * 44;
                  const y2 = 50 + Math.sin(rad) * 44;
                  return (
                    <line
                      key={idx}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={fw.color}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  );
                })}
              </svg>
            </div>
          ))}

          {CONFETTI_PIECES.map((piece) => (
            <span
              key={piece.id}
              className={`animate-confetti absolute -top-4 ${piece.size}`}
              style={{
                left: piece.left,
                backgroundColor: piece.color,
                animationDelay: piece.delay,
                animationDuration: piece.duration,
              }}
            />
          ))}
        </div>
      )}

      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border-2 border-[#D9B56D] bg-[#172522] shadow-2xl">
        <div className="bg-gradient-to-r from-[#1F5C49] via-[#276E57] to-[#1F5C49] px-6 py-6 text-center">
          <p className="text-xs font-bold tracking-[0.22em] text-[#F3DCA4] uppercase">
            Pemenang Monopoli Nusantara
          </p>
          <div className="mt-3 flex items-center justify-center gap-3">
            <span
              className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#F3DCA4] text-sm font-extrabold text-white shadow-lg"
              style={{ backgroundColor: winner.color }}
            >
              {winner.tokenLabel}
            </span>
            <h2
              className="text-3xl font-extrabold text-[#FFFDF8]"
              style={{ fontFamily: 'Cinzel, Georgia, serif' }}
            >
              {winner.name}
            </h2>
          </div>
          <p className="mt-2 text-xs text-[#E8DCC3]">
            Menguasai Nusantara dalam {turnNumber} giliran!
          </p>
        </div>

        <div className="space-y-4 p-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-wider text-[#94A3B8] uppercase">
              Ringkasan Akhir Pemain
            </p>
            {ranked.map((player, idx) => {
              const netWorth = calculatePlayerNetWorth(player, properties);
              return (
                <div
                  key={player.id}
                  className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-xs ${
                    idx === 0
                      ? 'border-[#D9B56D] bg-[#D9B56D]/15'
                      : 'border-[#2A3F3A] bg-[#101B1B]/75 opacity-75'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-extrabold text-[#D9B56D]">#{idx + 1}</span>
                    <span className="font-bold text-[#F8FAF8]">{player.name}</span>
                    {player.bankrupt && (
                      <span className="rounded bg-[#D75C54]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#FCA5A5]">
                        Bangkrut
                      </span>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[#D9B56D]">{formatCurrency(netWorth)}</p>
                    <p className="text-[10px] text-[#94A3B8]">
                      {player.properties.length} Aset • Saldo {formatCurrency(player.balance)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onPlayAgain}
            className="w-full cursor-pointer rounded-xl bg-[#D9B56D] py-3 text-sm font-extrabold tracking-wider text-[#101B1B] uppercase shadow-lg transition-colors hover:bg-[#E5C682]"
          >
            Main Lagi
          </button>
        </div>
      </div>
    </div>
  );
}
