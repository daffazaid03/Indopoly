import { BOARD_DATA } from '../../data/boardData.js';
import { PROPERTY_GROUPS } from '../../data/gameConfig.js';
import { formatCurrency } from '../../utils/formatCurrency.js';

export default function PropertyModal({
  tileIndex,
  activePlayer,
  onBuy,
  onSkip,
}) {
  const tile = BOARD_DATA[tileIndex];
  if (!tile || !activePlayer) return null;

  const canAfford = activePlayer.balance >= tile.price;
  const remaining = activePlayer.balance - tile.price;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#091010]/75 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#A88A5D]/80 bg-[#172522] shadow-2xl">
        {/* Header warna properti */}
        <div
          className="px-6 py-4"
          style={{
            backgroundColor: tile.color,
            color: '#FFFDF8',
          }}
        >
          <p className="text-[10px] font-bold tracking-[0.16em] uppercase opacity-90">
            Petak #{tile.index} • {tile.region}
            {tile.group ? ` • ${PROPERTY_GROUPS[tile.group]?.name}` : ''}
          </p>
          <h3
            className="mt-1 text-xl font-extrabold"
            style={{ fontFamily: 'Cinzel, Georgia, serif' }}
          >
            {tile.name}
          </h3>
        </div>

        <div className="space-y-4 p-6">
          <div className="rounded-xl border border-[#2A3F3A] bg-[#101B1B]/80 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#94A3B8]">Harga Beli</span>
              <span className="text-lg font-extrabold text-[#D9B56D]">
                {formatCurrency(tile.price)}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-[#2A3F3A] pt-2 text-xs">
              <span className="text-[#94A3B8]">Saldo {activePlayer.name}</span>
              <span className="font-semibold text-[#F8FAF8]">
                {formatCurrency(activePlayer.balance)}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between text-xs">
              <span className="text-[#94A3B8]">Sisa Saldo Setelah Beli</span>
              <span className={`font-bold ${canAfford ? 'text-[#6EE7B7]' : 'text-[#FCA5A5]'}`}>
                {canAfford ? formatCurrency(remaining) : 'Saldo Tidak Cukup'}
              </span>
            </div>
          </div>

          {tile.rent && (
            <div className="rounded-xl border border-[#2A3F3A] bg-[#101B1B]/50 p-3.5 text-xs">
              <p className="mb-1.5 text-[11px] font-bold text-[#D9B56D]">Ringkasan Sewa</p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
                <div className="flex justify-between text-[#94A3B8]">
                  <span>Tanah Kosong</span>
                  <span className="text-[#F8FAF8]">{formatCurrency(tile.rent[0])}</span>
                </div>
                <div className="flex justify-between text-[#94A3B8]">
                  <span>Monopoli</span>
                  <span className="text-[#F8FAF8]">{formatCurrency(tile.rent[0] * 2)}</span>
                </div>
                <div className="flex justify-between text-[#94A3B8]">
                  <span>1 Rumah</span>
                  <span className="text-[#F8FAF8]">{formatCurrency(tile.rent[1])}</span>
                </div>
                <div className="flex justify-between text-[#94A3B8]">
                  <span>Hotel</span>
                  <span className="font-semibold text-[#D9B56D]">
                    {formatCurrency(tile.rent[5])}
                  </span>
                </div>
              </div>
            </div>
          )}

          {tile.type === 'station' && (
            <p className="text-xs text-[#94A3B8]">
              Sewa stasiun/bandara meningkat sesuai jumlah yang dimiliki: Rp250rb (1) hingga Rp3jt
              (6).
            </p>
          )}

          {tile.type === 'utility' && (
            <p className="text-xs text-[#94A3B8]">
              Sewa utilitas = Total Dadu × Rp40rb (1), Rp100rb (2), atau Rp200rb (3).
            </p>
          )}

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={onSkip}
              className="cursor-pointer rounded-xl border border-[#2A3F3A] bg-[#101B1B] py-2.5 text-sm font-bold text-[#94A3B8] transition-colors hover:border-[#A88A5D] hover:text-[#F8FAF8]"
            >
              Lewati
            </button>
            <button
              type="button"
              onClick={onBuy}
              disabled={!canAfford}
              className={`rounded-xl py-2.5 text-sm font-extrabold transition-all ${
                canAfford
                  ? 'cursor-pointer bg-[#D9B56D] text-[#101B1B] shadow-md hover:bg-[#E5C682]'
                  : 'cursor-not-allowed bg-[#243531] text-[#64748B]'
              }`}
            >
              Beli Properti
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
