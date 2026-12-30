import { PROPERTY_GROUPS } from '../../data/gameConfig.js';
import { formatCompactCurrency, formatCurrency } from '../../utils/formatCurrency.js';

const TYPE_LABELS = {
  corner: 'Sudut',
  property: 'Kota',
  station: 'Transportasi',
  utility: 'Utilitas',
  community_chest: 'Dana Umum',
  chance: 'Kesempatan',
  tax: 'Pajak',
};

/**
 * Kartu detail ringkas di sisi kiri luar papan (tidak menutupi petak).
 * Otomatis tertutup saat dadu dilempar dan saat giliran berganti.
 */
export default function TileDetailCard({ tile, propertyState, players, onClose }) {
  if (!tile) return null;

  const owner = propertyState?.ownerId
    ? players.find((p) => p.id === propertyState.ownerId)
    : null;
  const houses = propertyState?.houses ?? 0;

  return (
    <div className="pointer-events-auto fixed bottom-24 left-1/2 z-30 w-56 -translate-x-1/2 overflow-hidden rounded-2xl border-2 border-[#D9B56D]/85 bg-[#101B1B]/94 shadow-[0_14px_36px_rgba(0,0,0,0.72)] backdrop-blur-sm sm:top-1/2 sm:bottom-auto sm:left-3 sm:translate-x-0 sm:-translate-y-1/2">
      <div
        className="flex items-start justify-between gap-1.5 px-3 py-2"
        style={{
          backgroundColor: tile.color,
          color: tile.cornerType === 'jail' ? '#172522' : '#FFFDF8',
        }}
      >
        <div className="min-w-0">
          <p className="truncate text-[9px] font-bold tracking-wider uppercase opacity-90">
            #{tile.index} • {TYPE_LABELS[tile.type]}
            {tile.group ? ` • ${PROPERTY_GROUPS[tile.group]?.name}` : ''}
          </p>
          <h3 className="truncate text-sm font-black">{tile.name}</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup kartu detail"
          className="shrink-0 cursor-pointer rounded bg-black/25 px-1.5 py-0.5 text-[10px] font-black hover:bg-black/45"
        >
          ✕
        </button>
      </div>

      <div className="space-y-1.5 p-3 text-[11px]">
        {owner && (
          <div className="flex items-center justify-between text-[#94A3B8]">
            <span>Pemilik</span>
            <span
              className="rounded-full px-2 py-0.5 text-[10px] font-extrabold text-white"
              style={{ backgroundColor: owner.color }}
            >
              {owner.name}
              {propertyState.mortgaged
                ? ' (Gadai)'
                : houses === 5
                  ? ' ★H'
                  : houses > 0
                    ? ` (${houses}R)`
                    : ''}
            </span>
          </div>
        )}

        {tile.price && (
          <div className="flex justify-between text-[#94A3B8]">
            <span>Harga</span>
            <span className="font-extrabold text-[#D9B56D]">{formatCurrency(tile.price)}</span>
          </div>
        )}

        {tile.houseCost && (
          <div className="flex justify-between text-[#94A3B8]">
            <span>Bangun</span>
            <span className="font-semibold text-[#F8FAF8]">
              {formatCompactCurrency(tile.houseCost)}/rmh
            </span>
          </div>
        )}

        {tile.taxAmount && (
          <div className="flex justify-between text-[#94A3B8]">
            <span>Pajak</span>
            <span className="font-extrabold text-[#FCA5A5]">{formatCurrency(tile.taxAmount)}</span>
          </div>
        )}

        {tile.rent && (
          <div className="mt-1 border-t border-[#2A3F3A] pt-1.5">
            <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[10px]">
              <div className="flex justify-between text-[#94A3B8]">
                <span>Dasar</span>
                <span className="text-[#F8FAF8]">{formatCompactCurrency(tile.rent[0])}</span>
              </div>
              <div className="flex justify-between text-[#94A3B8]">
                <span>2× Mono</span>
                <span className="text-[#F8FAF8]">{formatCompactCurrency(tile.rent[0] * 2)}</span>
              </div>
              <div className="flex justify-between text-[#94A3B8]">
                <span>1–2 Rmh</span>
                <span className="text-[#F8FAF8]">
                  {formatCompactCurrency(tile.rent[1])}/{formatCompactCurrency(tile.rent[2])}
                </span>
              </div>
              <div className="flex justify-between text-[#94A3B8]">
                <span>3–4 Rmh</span>
                <span className="text-[#F8FAF8]">
                  {formatCompactCurrency(tile.rent[3])}/{formatCompactCurrency(tile.rent[4])}
                </span>
              </div>
              <div className="col-span-2 flex justify-between border-t border-[#2A3F3A] pt-0.5 font-bold text-[#D9B56D]">
                <span>Hotel (Lv.5)</span>
                <span>{formatCurrency(tile.rent[5])}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
