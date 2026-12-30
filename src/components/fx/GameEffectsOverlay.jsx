import { PROPERTY_GROUPS } from '../../data/gameConfig.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { PLAYER_CORNER_POSITIONS } from '../hud/PlayerCornerCards.jsx';

const SPARK_ANGLES = Array.from({ length: 12 }, (_, i) => `${i * 30}deg`);

/**
 * Lapisan reaksi visual di atas layar penuh:
 * - Banner singkat "Giliran Pemain X"
 * - Cap "MILIKMU!" saat membeli tanah
 * - Koin terbang antar kartu pemain + kartu pop-up Bayar Sewa di tengah
 * - Tulisan "DOBEL!" dan percikan emas saat dadu dobel
 * - Jeruji penjara turun saat masuk penjara
 * - Tooltip hover di mode 2D
 */
export default function GameEffectsOverlay({
  turnBanner,
  soldStamp,
  coinBurst,
  rentTransfer,
  doubleBurst,
  jailSlam,
  hoveredTile,
  properties,
  players,
  skipAnimations = false,
}) {
  const hoveredProp = hoveredTile ? properties?.[hoveredTile.index] : null;
  const hoveredOwner = hoveredProp?.ownerId
    ? players.find((p) => p.id === hoveredProp.ownerId)
    : null;

  const fromPos = rentTransfer ? PLAYER_CORNER_POSITIONS[rentTransfer.fromIdx % 4] : null;
  const toPos = rentTransfer ? PLAYER_CORNER_POSITIONS[rentTransfer.toIdx % 4] : null;

  return (
    <>
      {/* 1. Banner Singkat Pergantian Giliran */}
      {turnBanner && (
        <div
          key={turnBanner.key}
          className="animate-turn-banner pointer-events-none fixed top-16 left-1/2 z-40 flex items-center gap-2.5 rounded-full border-2 border-[#D9B56D] bg-[#172522]/95 px-5 py-2 shadow-[0_12px_32px_rgba(0,0,0,0.65)]"
        >
          <span
            className="h-3.5 w-3.5 rounded-full border border-white"
            style={{ backgroundColor: turnBanner.color }}
          />
          <span
            className="text-sm font-extrabold tracking-wide text-[#F3DCA4]"
            style={{ fontFamily: 'Cinzel, Georgia, serif' }}
          >
            Giliran {turnBanner.playerName}
          </span>
        </div>
      )}

      {/* 2. Cap "MILIKMU!" saat membeli properti */}
      {soldStamp && !skipAnimations && (
        <div
          key={soldStamp.key}
          className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center"
        >
          <div className="animate-stamp-slam rounded-2xl border-4 border-[#FDE047] bg-[#142923]/92 px-8 py-4 text-center shadow-2xl">
            <p
              className="text-4xl font-black tracking-[0.18em] text-[#FDE047]"
              style={{ fontFamily: 'Cinzel, Georgia, serif' }}
            >
              MILIKMU!
            </p>
            <p className="mt-1 text-xs font-bold text-[#FFF6E3]">
              {soldStamp.tileName} • {soldStamp.ownerName}
            </p>
          </div>
        </div>
      )}

      {/* 3. Dadu Dobel: Tulisan "DOBEL!" dan Percikan */}
      {doubleBurst && !skipAnimations && (
        <div
          key={doubleBurst.key}
          className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center"
        >
          <div className="relative flex items-center justify-center">
            {SPARK_ANGLES.map((ang) => (
              <span
                key={ang}
                className="animate-spark-out absolute top-1/2 left-1/2 h-2.5 w-6 rounded-full bg-gradient-to-r from-[#FDE047] to-[#F97316]"
                style={{ '--ang': ang }}
              />
            ))}
            <div className="animate-stamp-slam rounded-2xl border-2 border-[#FDE047] bg-[#101B1B]/90 px-7 py-3 text-center shadow-[0_0_40px_rgba(253,224,71,0.55)]">
              <p
                className="text-4xl font-black tracking-[0.16em] text-[#FDE047]"
                style={{ fontFamily: 'Cinzel, Georgia, serif' }}
              >
                DOBEL!
              </p>
              <p className="text-xs font-bold text-[#FFF6E3]">
                Lempar ulang setelah langkah selesai!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 4. Bayar Sewa / Transfer: Koin Terbang Antar Kartu Pemain + Kartu Pop-up Tengah */}
      {rentTransfer && (
        <div key={rentTransfer.key} className="pointer-events-none fixed inset-0 z-40">
          {!skipAnimations &&
            fromPos &&
            toPos &&
            Array.from({ length: 6 }).map((_, i) => (
              <span
                key={i}
                className="animate-coin-transfer fixed flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FFF6E3] bg-gradient-to-br from-[#FDE047] to-[#C99332] text-xs font-black text-[#3B200D] shadow-lg"
                style={{
                  '--from-x': `${fromPos.xPct}%`,
                  '--from-y': `${fromPos.yPct}%`,
                  '--to-x': `${toPos.xPct}%`,
                  '--to-y': `${toPos.yPct}%`,
                  animationDelay: `${i * 75}ms`,
                }}
              >
                Rp
              </span>
            ))}

          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="animate-coin-fly rounded-2xl border-2 border-[#F3DCA4] bg-[#172522]/95 px-6 py-4 text-center shadow-2xl">
              <p className="text-[10px] font-bold tracking-[0.18em] text-[#FDE047] uppercase">
                Pembayaran Sewa {rentTransfer.tileName ? `• ${rentTransfer.tileName}` : ''}
              </p>
              <p className="mt-1 text-xl font-black text-[#FFF6E3]">
                {formatCurrency(rentTransfer.amount)}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-[#CBD5E1]">
                {rentTransfer.payerName} → {rentTransfer.receiverName}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 5. Koin Bank <-> Pemain */}
      {coinBurst && !rentTransfer && !skipAnimations && (
        <div
          key={coinBurst.key}
          className="pointer-events-none fixed top-1/2 left-1/2 z-40 -translate-x-1/2 -translate-y-1/2"
        >
          <div className="animate-coin-fly flex items-center gap-2 rounded-full border border-[#D9B56D] bg-[#101B1B]/92 px-4 py-2 shadow-xl">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#F3DCA4] to-[#B88E44] text-xs font-black text-[#3B200D]">
              Rp
            </span>
            <span
              className={`text-sm font-extrabold ${
                coinBurst.positive ? 'text-[#6EE7B7]' : 'text-[#FCA5A5]'
              }`}
            >
              {coinBurst.label}
            </span>
          </div>
        </div>
      )}

      {/* 6. Jeruji Penjara Turun */}
      {jailSlam && !skipAnimations && (
        <div
          key={jailSlam.key}
          className="animate-jail-bars pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#091010]/45"
        >
          <div className="absolute inset-0 flex justify-around px-6 opacity-80">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-full w-3.5 bg-gradient-to-r from-[#27272A] via-[#71717A] to-[#18181B] shadow-lg"
              />
            ))}
          </div>
          <div className="relative z-10 rounded-2xl border-2 border-[#D75C54] bg-[#101B1B]/95 px-8 py-4 text-center shadow-2xl">
            <p
              className="text-3xl font-black tracking-[0.18em] text-[#FCA5A5]"
              style={{ fontFamily: 'Cinzel, Georgia, serif' }}
            >
              MASUK PENJARA!
            </p>
            <p className="mt-1 text-xs font-semibold text-[#F8FAF8]">
              {jailSlam.playerName} menuju Penjara (#10)
            </p>
          </div>
        </div>
      )}

      {/* 7. Tooltip Hover Petak (Mode 2D) */}
      {hoveredTile && (
        <div className="pointer-events-none fixed bottom-24 left-3 z-30 hidden w-60 overflow-hidden rounded-xl border border-[#D9B56D]/70 bg-[#101B1B]/95 shadow-2xl backdrop-blur-xs md:block">
          <div
            className="flex items-center justify-between px-3 py-1.5"
            style={{
              backgroundColor: hoveredTile.color,
              color: hoveredTile.cornerType === 'jail' ? '#172522' : '#FFFDF8',
            }}
          >
            <span className="text-xs font-extrabold">
              #{hoveredTile.index} {hoveredTile.name}
            </span>
            {hoveredTile.group && (
              <span className="rounded bg-black/25 px-1.5 py-0.5 text-[9px] font-bold">
                {PROPERTY_GROUPS[hoveredTile.group]?.name}
              </span>
            )}
          </div>
          <div className="space-y-1 p-2.5 text-[11px]">
            <div className="flex justify-between text-[#94A3B8]">
              <span>Wilayah</span>
              <span className="font-semibold text-[#F8FAF8]">{hoveredTile.region}</span>
            </div>
            {hoveredTile.price && (
              <div className="flex justify-between text-[#94A3B8]">
                <span>Harga</span>
                <span className="font-bold text-[#D9B56D]">
                  {formatCurrency(hoveredTile.price)}
                </span>
              </div>
            )}
            {hoveredOwner && (
              <div className="flex justify-between border-t border-[#2A3F3A] pt-1 text-[#94A3B8]">
                <span>Pemilik</span>
                <span className="font-bold text-[#6EE7B7]">{hoveredOwner.name}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
