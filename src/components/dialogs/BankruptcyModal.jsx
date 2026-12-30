import { BOARD_DATA } from '../../data/boardData.js';
import {
  canSellBuildingOnProperty,
  getBuildingSellValue,
} from '../../game/buildingManagement.js';
import {
  canMortgageProperty,
  getMortgageValue,
} from '../../game/mortgageManagement.js';
import { formatCompactCurrency, formatCurrency } from '../../utils/formatCurrency.js';

export default function BankruptcyModal({
  bankruptcy,
  players,
  properties,
  onSellBuilding,
  onMortgage,
  onResolveInsolvency,
  onDeclareBankruptcy,
}) {
  if (!bankruptcy) return null;

  const debtor = players.find((p) => p.id === bankruptcy.debtorId);
  const creditor = bankruptcy.creditorId
    ? players.find((p) => p.id === bankruptcy.creditorId)
    : null;

  if (!debtor) return null;

  const isRecovered = debtor.balance >= 0;
  const ownedIndices = Object.entries(properties ?? {})
    .filter(([, prop]) => prop?.ownerId === debtor.id)
    .map(([idx]) => Number(idx));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#091010]/85 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border-2 border-[#D75C54]/80 bg-[#172522] shadow-2xl">
        <div className="bg-[#D75C54] px-6 py-4 text-[#FFFDF8]">
          <p className="text-[10px] font-bold tracking-[0.18em] uppercase opacity-90">
            Penyelesaian Kewajiban • Kreditur: {creditor ? creditor.name : 'Bank'}
          </p>
          <h3
            className="mt-1 text-xl font-extrabold"
            style={{ fontFamily: 'Cinzel, Georgia, serif' }}
          >
            {debtor.name} Terancam Bangkrut!
          </h3>
        </div>

        <div className="space-y-4 p-6">
          <div className="flex items-center justify-between rounded-xl border border-[#2A3F3A] bg-[#101B1B]/90 px-4 py-3">
            <span className="text-xs text-[#94A3B8]">Saldo Saat Ini</span>
            <span
              className={`text-lg font-extrabold ${
                isRecovered ? 'text-[#6EE7B7]' : 'text-[#FCA5A5]'
              }`}
            >
              {formatCurrency(debtor.balance)}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-[#94A3B8]">
            {isRecovered
              ? 'Saldo sudah kembali positif! Klik tombol di bawah untuk melanjutkan permainan.'
              : 'Jual bangunan (50%) atau gadai aset (50%) di bawah ini hingga saldo ≥ Rp0. Jika tidak memungkinkan, nyatakan bangkrut.'}
          </p>

          {/* Daftar aset yang bisa dilikuidasi */}
          {!isRecovered && ownedIndices.length > 0 && (
            <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
              {ownedIndices.map((idx) => {
                const tile = BOARD_DATA[idx];
                const prop = properties[idx];
                const sellCheck = canSellBuildingOnProperty(tile, properties, debtor);
                const mortgageCheck = canMortgageProperty(tile, properties, debtor);

                if (!sellCheck.allowed && !mortgageCheck.allowed) return null;

                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[#2A3F3A] bg-[#101B1B]/80 px-3 py-2 text-xs"
                  >
                    <span className="font-semibold text-[#F8FAF8]">
                      #{tile.index} {tile.shortName}
                    </span>
                    <div className="flex gap-1.5">
                      {sellCheck.allowed && (
                        <button
                          type="button"
                          onClick={() => onSellBuilding(idx)}
                          className="cursor-pointer rounded bg-[#D9B56D]/20 px-2 py-1 text-[10px] font-bold text-[#D9B56D] hover:bg-[#D9B56D]/35"
                        >
                          Jual Bangunan (+{formatCompactCurrency(getBuildingSellValue(tile))})
                        </button>
                      )}
                      {mortgageCheck.allowed && (
                        <button
                          type="button"
                          onClick={() => onMortgage(idx)}
                          className="cursor-pointer rounded bg-[#A88A5D]/25 px-2 py-1 text-[10px] font-bold text-[#E8DCC3] hover:bg-[#A88A5D]/40"
                        >
                          Gadai (+{formatCompactCurrency(getMortgageValue(tile))})
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={onDeclareBankruptcy}
              className="cursor-pointer rounded-xl border border-[#D75C54] bg-[#D75C54]/20 py-2.5 text-sm font-bold text-[#FCA5A5] transition-colors hover:bg-[#D75C54] hover:text-white"
            >
              Nyatakan Bangkrut
            </button>
            <button
              type="button"
              disabled={!isRecovered}
              onClick={onResolveInsolvency}
              className={`rounded-xl py-2.5 text-sm font-extrabold transition-all ${
                isRecovered
                  ? 'cursor-pointer bg-[#1F5C49] text-[#F8FAF8] shadow-md hover:bg-[#267059]'
                  : 'cursor-not-allowed bg-[#243531] text-[#64748B]'
              }`}
            >
              Pulihkan & Lanjut
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
