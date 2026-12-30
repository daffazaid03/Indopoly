import { BOARD_DATA } from '../../data/boardData.js';

export default function TurnControl({
  activePlayer,
  turnNumber,
  canEndTurn,
  canRollAgain,
  isAnimating = false,
  onEndTurn,
  onResetGame,
}) {
  const currentTile = activePlayer ? BOARD_DATA[activePlayer.position] : null;
  const endDisabled = !canEndTurn || isAnimating;

  return (
    <div className="rounded-xl border border-[#A88A5D]/40 bg-[#101B1B]/85 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          {activePlayer && (
            <span
              className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#D9B56D] text-xs font-extrabold text-white"
              style={{ backgroundColor: activePlayer.color }}
            >
              {activePlayer.tokenLabel}
            </span>
          )}
          <div>
            <p className="text-[10px] font-bold tracking-[0.14em] text-[#D9B56D] uppercase">
              Giliran #{turnNumber}
            </p>
            <p className="text-sm font-bold text-[#F8FAF8]">
              {activePlayer?.name ?? '—'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onResetGame}
          className="cursor-pointer rounded-md border border-[#2A3F3A] px-2.5 py-1 text-[11px] font-semibold text-[#94A3B8] transition-colors hover:border-[#A88A5D] hover:text-[#F8FAF8]"
        >
          Baru
        </button>
      </div>

      {currentTile && (
        <p className="mt-2 text-xs text-[#94A3B8]">
          Posisi saat ini:{' '}
          <span className="font-semibold text-[#F8FAF8]">
            #{currentTile.index} {currentTile.name}
          </span>
        </p>
      )}

      <button
        type="button"
        onClick={onEndTurn}
        disabled={endDisabled}
        className={`mt-3 w-full rounded-lg border px-4 py-2 text-xs font-bold tracking-wide transition-all ${
          !endDisabled
            ? 'cursor-pointer border-[#D9B56D] bg-[#D9B56D]/15 text-[#D9B56D] hover:bg-[#D9B56D] hover:text-[#101B1B]'
            : 'cursor-not-allowed border-[#2A3F3A] bg-[#172522] text-[#64748B]'
        }`}
      >
        {isAnimating
          ? 'Menunggu Animasi...'
          : canRollAgain
            ? 'Wajib Lempar Ulang (Double)'
            : 'Akhiri Giliran'}
      </button>
    </div>
  );
}
