import { GAME_CONFIG } from '../../data/gameConfig.js';
import { formatCurrency } from '../../utils/formatCurrency.js';

export default function StockMarketModal({ activePlayer, onResolve }) {
  if (!activePlayer) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#091010]/75 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#A88A5D]/80 bg-[#172522] shadow-2xl">
        <div className="bg-[#536EAF] px-6 py-4 text-[#FFFDF8]">
          <p className="text-[10px] font-bold tracking-[0.16em] uppercase opacity-90">
            Petak Sudut #50 • Pilih Satu Opsi
          </p>
          <h3
            className="mt-1 text-xl font-extrabold"
            style={{ fontFamily: 'Cinzel, Georgia, serif' }}
          >
            Zona Pasar Saham
          </h3>
        </div>

        <div className="space-y-3.5 p-6">
          <p className="text-xs text-[#94A3B8]">
            <span className="font-bold text-[#F8FAF8]">{activePlayer.name}</span> berhenti di Zona
            Pasar Saham. Pilih salah satu strategi:
          </p>

          {/* Pilihan A: Dividen Aman */}
          <button
            type="button"
            onClick={() => onResolve('SAFE')}
            className="w-full cursor-pointer rounded-xl border border-[#1F5C49] bg-[#101B1B]/85 p-4 text-left transition-all hover:border-[#6EE7B7] hover:bg-[#1F5C49]/25"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#F8FAF8]">Pilihan A — Dividen Aman</span>
              <span className="rounded-full bg-[#1F5C49] px-2.5 py-0.5 text-xs font-extrabold text-[#6EE7B7]">
                +{formatCurrency(GAME_CONFIG.stockMarket.safeDividend)}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Langsung terima dividen pasti tanpa risiko.
            </p>
          </button>

          {/* Pilihan B: Investasi Lempar 2 Dadu */}
          <button
            type="button"
            onClick={() => onResolve('INVEST')}
            className="w-full cursor-pointer rounded-xl border border-[#D9B56D]/60 bg-[#101B1B]/85 p-4 text-left transition-all hover:border-[#D9B56D] hover:bg-[#D9B56D]/15"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#D9B56D]">
                Pilihan B — Investasi (Lempar 2 Dadu)
              </span>
              <span className="text-xs font-bold text-[#94A3B8]">Risiko & Imbal</span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2 text-center text-[11px]">
              <div className="rounded-lg bg-[#D75C54]/20 px-2 py-1.5">
                <p className="font-bold text-[#FCA5A5]">Dadu 2–5</p>
                <p className="text-[#FCA5A5]">-Rp500rb</p>
              </div>
              <div className="rounded-lg bg-[#1F5C49]/30 px-2 py-1.5">
                <p className="font-bold text-[#6EE7B7]">Dadu 6–8</p>
                <p className="text-[#6EE7B7]">+Rp750rb</p>
              </div>
              <div className="rounded-lg bg-[#D9B56D]/20 px-2 py-1.5">
                <p className="font-bold text-[#D9B56D]">Dadu 9–12</p>
                <p className="text-[#D9B56D]">+Rp1,75jt</p>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
