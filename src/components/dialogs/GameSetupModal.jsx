import { useState } from 'react';
import { validatePlayerConfigs } from '../../game/turnManagement.js';
import { DEFAULT_PLAYER_PRESETS } from '../../state/gameState.js';
import { TOKEN_3D_CATALOG } from '../../three/createToken3D.js';

const TOKEN_COLORS = [
  '#E64B4B',
  '#4268C5',
  '#399C70',
  '#D9B56D',
  '#8B69CB',
  '#EF913F',
];

export default function GameSetupModal({ onStartGame }) {
  const [playerCount, setPlayerCount] = useState(2);
  const [enableAuction, setEnableAuction] = useState(false);
  const [players, setPlayers] = useState(() =>
    DEFAULT_PLAYER_PRESETS.map((p) => ({ ...p }))
  );
  const [error, setError] = useState(null);

  const activeConfigs = players.slice(0, playerCount);

  const handleNameChange = (idx, value) => {
    setPlayers((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, name: value } : p))
    );
    setError(null);
  };

  const handleColorChange = (idx, color) => {
    setPlayers((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, color } : p))
    );
  };

  const handleTokenTypeChange = (idx, tokenType) => {
    // Cegah pion yang sama dengan pemain aktif lain
    const takenByOther = activeConfigs.some(
      (p, i) => i !== idx && p.tokenType === tokenType
    );
    if (takenByOther) return;
    setPlayers((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, tokenType } : p))
    );
    setError(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const check = validatePlayerConfigs(activeConfigs);
    if (!check.valid) {
      setError(check.error);
      return;
    }
    const chosenTokens = new Set(activeConfigs.map((p) => p.tokenType));
    if (chosenTokens.size !== activeConfigs.length) {
      setError('Setiap pemain wajib memilih pion 3D yang berbeda.');
      return;
    }
    onStartGame(activeConfigs, { enableAuction });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#091010]/85 p-4 backdrop-blur-sm">
      <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-[#A88A5D]/80 bg-[#172522] shadow-2xl">
        {/* Header */}
        <div className="border-b border-[#2A3F3A] bg-gradient-to-r from-[#1F5C49]/55 to-[#172522] px-6 py-4">
          <p className="text-[11px] font-bold tracking-[0.2em] text-[#D9B56D] uppercase">
            Indonesian Hexagon Edition • 60 Petak • 3D & 2D
          </p>
          <h2
            className="mt-1 text-2xl font-bold tracking-wide text-[#F8FAF8]"
            style={{ fontFamily: 'Cinzel, Georgia, serif' }}
          >
            Monopoli Nusantara
          </h2>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Pilih 2–4 pemain, warna, dan pion 3D unik (Becak, Pinisi, Komodo, Angklung, Wayang,
            Bajaj).
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {/* Pilihan Jumlah Pemain */}
          <div>
            <label className="mb-2 block text-xs font-semibold tracking-wider text-[#94A3B8] uppercase">
              Jumlah Pemain
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {[2, 3, 4].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => {
                    setPlayerCount(count);
                    setError(null);
                  }}
                  className={`cursor-pointer rounded-xl border py-2 text-sm font-bold transition-all ${
                    playerCount === count
                      ? 'border-[#D9B56D] bg-[#1F5C49] text-[#F8FAF8] shadow-md'
                      : 'border-[#2A3F3A] bg-[#101B1B]/70 text-[#94A3B8] hover:border-[#A88A5D]/60'
                  }`}
                >
                  {count} Pemain
                </button>
              ))}
            </div>
          </div>

          {/* Input Nama, Warna, & Pion 3D (Unik per Pemain) */}
          <div className="space-y-2.5">
            <label className="block text-xs font-semibold tracking-wider text-[#94A3B8] uppercase">
              Identitas & Pion 3D Pemain
            </label>
            {activeConfigs.map((player, idx) => (
              <div
                key={player.id}
                className="space-y-2 rounded-xl border border-[#2A3F3A] bg-[#101B1B]/80 p-3"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#FFFDF8] text-xs font-extrabold text-white"
                    style={{ backgroundColor: player.color }}
                  >
                    {player.tokenLabel}
                  </span>

                  <input
                    type="text"
                    value={player.name}
                    onChange={(e) => handleNameChange(idx, e.target.value)}
                    maxLength={20}
                    placeholder={`Nama Pemain ${idx + 1}`}
                    className="w-full rounded-lg border border-[#2A3F3A] bg-[#172522] px-3 py-1.5 text-sm font-medium text-[#F8FAF8] outline-none focus:border-[#D9B56D]"
                  />

                  <div className="flex shrink-0 items-center gap-1">
                    {TOKEN_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => handleColorChange(idx, c)}
                        aria-label={`Pilih warna ${c}`}
                        className={`h-5 w-5 cursor-pointer rounded-full border transition-transform ${
                          player.color === c
                            ? 'scale-115 border-white ring-2 ring-[#D9B56D]'
                            : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>

                {/* Pilihan 6 Pion 3D */}
                <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                  {TOKEN_3D_CATALOG.map((tok) => {
                    const isSelected = player.tokenType === tok.id;
                    const isTaken = activeConfigs.some(
                      (other, oIdx) => oIdx !== idx && other.tokenType === tok.id
                    );
                    return (
                      <button
                        key={tok.id}
                        type="button"
                        disabled={isTaken}
                        onClick={() => handleTokenTypeChange(idx, tok.id)}
                        className={`rounded-lg border px-2 py-1 text-[11px] font-bold transition-all ${
                          isSelected
                            ? 'border-[#D9B56D] bg-[#D9B56D]/20 text-[#F3DCA4]'
                            : isTaken
                              ? 'cursor-not-allowed border-[#1F2D2A] bg-[#0C1414] text-[#475569] line-through'
                              : 'cursor-pointer border-[#2A3F3A] bg-[#172522] text-[#CBD5E1] hover:border-[#A88A5D]'
                        }`}
                      >
                        {tok.emoji} {tok.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Opsi Mode Lelang */}
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#2A3F3A] bg-[#101B1B]/70 px-3.5 py-2.5">
            <div>
              <p className="text-xs font-bold text-[#F8FAF8]">Aktifkan Mode Lelang</p>
              <p className="text-[11px] text-[#94A3B8]">
                Properti yang dilewati akan dilelang mulai 50% harga asli.
              </p>
            </div>
            <input
              type="checkbox"
              checked={enableAuction}
              onChange={(e) => setEnableAuction(e.target.checked)}
              className="h-4 w-4 accent-[#D9B56D]"
            />
          </label>

          {error && (
            <div className="rounded-lg border border-[#D75C54]/60 bg-[#D75C54]/15 px-3 py-2 text-xs font-medium text-[#FCA5A5]">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full cursor-pointer rounded-xl bg-[#D9B56D] py-3 text-sm font-extrabold tracking-wider text-[#101B1B] uppercase shadow-lg transition-colors hover:bg-[#E5C682]"
          >
            Mulai Permainan
          </button>
        </form>
      </div>
    </div>
  );
}
