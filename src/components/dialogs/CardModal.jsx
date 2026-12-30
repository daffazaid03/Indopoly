import { useEffect, useState } from 'react';

export default function CardModal({ card, activePlayer, skipAnimations = false, onApply }) {
  const [flipped, setFlipped] = useState(skipAnimations);

  useEffect(() => {
    if (skipAnimations) {
      setFlipped(true);
      return;
    }
    setFlipped(false);
    const t = setTimeout(() => setFlipped(true), 260);
    return () => clearTimeout(t);
  }, [card?.id, skipAnimations]);

  if (!card || !activePlayer) return null;

  const isCommunityChest = card.deck === 'community_chest';
  const deckName = isCommunityChest ? 'Dana Umum' : 'Kesempatan';
  const headerBg = isCommunityChest ? '#42A58C' : '#E99A45';
  const symbol = isCommunityChest ? '❖' : '?';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#091010]/75 p-4 backdrop-blur-xs">
      <div className={`w-full max-w-md ${skipAnimations ? '' : 'card-fly-stage'}`}>
        <div
          className="card-flip-inner"
          style={{
            transform: flipped ? 'rotateY(0deg)' : 'rotateY(180deg)',
          }}
        >
          {/* Sisi Depan Kartu */}
          <div className="card-flip-face overflow-hidden rounded-2xl border-2 border-[#D9B56D]/85 bg-[#172522] shadow-2xl">
            <div
              className="flex items-center justify-between px-6 py-4 text-[#FFFDF8]"
              style={{ backgroundColor: headerBg }}
            >
              <div>
                <p className="text-[10px] font-bold tracking-[0.18em] uppercase opacity-90">
                  Kartu {deckName} • {card.id.toUpperCase()}
                </p>
                <h3
                  className="mt-0.5 text-xl font-extrabold"
                  style={{ fontFamily: 'Cinzel, Georgia, serif' }}
                >
                  {card.title}
                </h3>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-black/20 text-2xl font-extrabold">
                {symbol}
              </span>
            </div>

            <div className="space-y-5 p-6">
              <div className="rounded-xl border border-[#A88A5D]/40 bg-[#FFFDF8] p-5 text-center shadow-inner">
                <p className="text-xs font-semibold tracking-wider text-[#1F5C49] uppercase">
                  Untuk {activePlayer.name}
                </p>
                <p className="mt-2 text-sm leading-relaxed font-semibold text-[#172522]">
                  {card.text}
                </p>
              </div>

              <button
                type="button"
                onClick={onApply}
                className="w-full cursor-pointer rounded-xl bg-[#D9B56D] py-3 text-sm font-extrabold tracking-wide text-[#101B1B] shadow-md transition-colors hover:bg-[#E5C682]"
              >
                Terapkan Efek Kartu
              </button>
            </div>
          </div>

          {/* Sisi Belakang Kartu (terlihat sesaat sebelum flip) */}
          <div
            className="card-flip-back flex flex-col items-center justify-center rounded-2xl border-4 border-[#F3DCA4] shadow-2xl"
            style={{ backgroundColor: headerBg }}
          >
            <span className="text-5xl font-black text-[#FFFDF8]">{symbol}</span>
            <p
              className="mt-2 text-xl font-extrabold tracking-[0.2em] text-[#FFFDF8] uppercase"
              style={{ fontFamily: 'Cinzel, Georgia, serif' }}
            >
              {deckName}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
