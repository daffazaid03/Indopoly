import { GAME_CONFIG } from '../../data/gameConfig.js';
import { canPayJailFine, canUseJailCard } from '../../game/jailManagement.js';
import { formatCurrency } from '../../utils/formatCurrency.js';

export default function JailModal({
  activePlayer,
  onPayFine,
  onUseCard,
  onRollDoubles,
}) {
  if (!activePlayer || !activePlayer.inJail) return null;

  const canPay = canPayJailFine(activePlayer);
  const hasCard = canUseJailCard(activePlayer);
  const nextAttempt = (activePlayer.jailTurns ?? 0) + 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#091010]/75 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#D75C54]/70 bg-[#172522] shadow-2xl">
        <div className="bg-[#D75C54] px-6 py-4 text-[#FFFDF8]">
          <p className="text-[10px] font-bold tracking-[0.16em] uppercase opacity-90">
            Penjara (#10) • Percobaan ke-{nextAttempt} dari {GAME_CONFIG.maxJailTurns}
          </p>
          <h3
            className="mt-1 text-xl font-extrabold"
            style={{ fontFamily: 'Cinzel, Georgia, serif' }}
          >
            {activePlayer.name} di Penjara
          </h3>
        </div>

        <div className="space-y-3 p-6">
          <p className="text-xs leading-relaxed text-[#94A3B8]">
            Pilih cara keluar dari Penjara. Jika gagal mendapat angka kembar pada percobaan ke-3,
            wajib membayar denda {formatCurrency(GAME_CONFIG.jailFine)} dan langsung bergerak.
          </p>

          <button
            type="button"
            onClick={onRollDoubles}
            className="w-full cursor-pointer rounded-xl bg-[#D9B56D] px-4 py-3 text-sm font-extrabold text-[#101B1B] shadow-md transition-colors hover:bg-[#E5C682]"
          >
            Coba Lempar Double (Percobaan {nextAttempt}/{GAME_CONFIG.maxJailTurns})
          </button>

          <button
            type="button"
            onClick={onPayFine}
            disabled={!canPay}
            className={`w-full rounded-xl border px-4 py-2.5 text-sm font-bold transition-all ${
              canPay
                ? 'cursor-pointer border-[#1F5C49] bg-[#1F5C49] text-[#F8FAF8] hover:bg-[#267059]'
                : 'cursor-not-allowed border-[#2A3F3A] bg-[#101B1B] text-[#64748B]'
            }`}
          >
            Bayar Denda {formatCurrency(GAME_CONFIG.jailFine)} & Lempar Normal
          </button>

          <button
            type="button"
            onClick={onUseCard}
            disabled={!hasCard}
            className={`w-full rounded-xl border px-4 py-2.5 text-sm font-bold transition-all ${
              hasCard
                ? 'cursor-pointer border-[#42A58C] bg-[#42A58C]/20 text-[#6EE7B7] hover:bg-[#42A58C]/35'
                : 'cursor-not-allowed border-[#2A3F3A] bg-[#101B1B]/60 text-[#64748B]'
            }`}
          >
            {hasCard ? 'Gunakan Kartu Bebas Penjara' : 'Kartu Bebas Penjara (0 dimiliki)'}
          </button>
        </div>
      </div>
    </div>
  );
}
