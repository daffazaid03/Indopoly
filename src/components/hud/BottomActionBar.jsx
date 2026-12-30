/**
 * Tombol aksi utama di tengah bawah layar:
 * - "Lempar Dadu" besar (atau "Lempar Ulang DOBEL!")
 * - Berubah menjadi "Akhiri Giliran" setelah selesai melangkah
 * Tanpa gambar dadu 2D (cukup dadu 3D di papan).
 */
export default function BottomActionBar({
  activePlayer,
  turnNumber,
  canRoll,
  canRollAgain,
  canEndTurn,
  isRollingDice,
  isAnimating,
  onRoll,
  onEndTurn,
}) {
  if (!activePlayer) return null;

  const showEndTurn = canEndTurn && !canRoll;
  const isDisabled = isAnimating || (!canRoll && !canEndTurn);

  const handleClick = () => {
    if (isDisabled) return;
    if (canRoll) onRoll();
    else if (canEndTurn) onEndTurn();
  };

  let label = 'Lempar Dadu';
  if (isRollingDice) label = 'Dadu Berguling...';
  else if (isAnimating) label = 'Pion Melangkah...';
  else if (canRoll && canRollAgain) label = 'Lempar Ulang (DOBEL!)';
  else if (showEndTurn) label = 'Akhiri Giliran';

  return (
    <div className="pointer-events-none fixed bottom-3 left-1/2 z-30 -translate-x-1/2 sm:bottom-4">
      <div className="pointer-events-auto flex flex-col items-center gap-1.5">
        <div className="rounded-full border border-[#D9B56D]/50 bg-[#101B1B]/85 px-3 py-0.5 text-[10px] font-bold tracking-wider text-[#F3DCA4] uppercase backdrop-blur-sm">
          Giliran #{turnNumber} • {activePlayer.name}
        </div>

        <button
          type="button"
          onClick={handleClick}
          disabled={isDisabled}
          className={`flex min-w-[190px] items-center justify-center gap-2 rounded-full border-2 px-7 py-3 text-sm font-black tracking-wide uppercase shadow-[0_12px_30px_rgba(0,0,0,0.55)] transition-all sm:min-w-[230px] sm:py-3.5 sm:text-base ${
            isDisabled
              ? 'cursor-not-allowed border-[#334155] bg-[#1E293B]/90 text-[#94A3B8]'
              : showEndTurn
                ? 'cursor-pointer border-[#F3DCA4] bg-gradient-to-b from-[#237A5E] to-[#16523F] text-[#FFF6E3] hover:scale-105 hover:brightness-110 active:scale-95'
                : 'cursor-pointer border-[#FFF6E3] bg-gradient-to-b from-[#F0C76E] to-[#C99332] text-[#1F2A24] hover:scale-105 hover:brightness-110 active:scale-95'
          }`}
        >
          <span>{showEndTurn ? '✓' : '🎲'}</span>
          <span>{label}</span>
        </button>
      </div>
    </div>
  );
}
