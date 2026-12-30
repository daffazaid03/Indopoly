import { BOARD_DATA } from '../../data/boardData.js';
import { formatCurrency } from '../../utils/formatCurrency.js';

export default function AuctionModal({ auction, players, onBid, onPass }) {
  if (!auction) return null;

  const tile = BOARD_DATA[auction.tileIndex];
  const currentBidderId = auction.bidderIds[auction.currentBidderIdx];
  const currentBidder = players.find((p) => p.id === currentBidderId);
  const highestBidder = auction.highestBidderId
    ? players.find((p) => p.id === auction.highestBidderId)
    : null;

  if (!tile || !currentBidder) return null;

  const minBid =
    auction.currentBid === 0 ? auction.startingBid : auction.currentBid + 50_000;
  const quickBids = [minBid, minBid + 150_000, minBid + 450_000];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#091010]/80 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border-2 border-[#D9B56D]/80 bg-[#172522] shadow-2xl">
        <div
          className="px-6 py-4 text-[#FFFDF8]"
          style={{ backgroundColor: tile.color }}
        >
          <p className="text-[10px] font-bold tracking-[0.18em] uppercase opacity-90">
            Lelang Properti • Harga Asli {formatCurrency(tile.price)}
          </p>
          <h3
            className="mt-1 text-xl font-extrabold"
            style={{ fontFamily: 'Cinzel, Georgia, serif' }}
          >
            {tile.name}
          </h3>
        </div>

        <div className="space-y-4 p-6">
          <div className="rounded-xl border border-[#2A3F3A] bg-[#101B1B]/85 p-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#94A3B8]">Tawaran Tertinggi</span>
              <span className="text-base font-extrabold text-[#D9B56D]">
                {auction.currentBid > 0
                  ? formatCurrency(auction.currentBid)
                  : `Mulai ${formatCurrency(auction.startingBid)}`}
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="text-[#94A3B8]">Penawar Tertinggi</span>
              <span className="font-semibold text-[#F8FAF8]">
                {highestBidder ? highestBidder.name : 'Belum ada'}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#D9B56D]/40 bg-[#1F5C49]/25 px-4 py-3 text-xs">
            <div className="flex items-center gap-2">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white text-[10px] font-extrabold text-white"
                style={{ backgroundColor: currentBidder.color }}
              >
                {currentBidder.tokenLabel}
              </span>
              <div>
                <p className="font-bold text-[#F8FAF8]">Giliran Menawar: {currentBidder.name}</p>
                <p className="text-[11px] text-[#94A3B8]">
                  Saldo: {formatCurrency(currentBidder.balance)}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {quickBids.map((amount) => {
              const affordable = currentBidder.balance >= amount;
              return (
                <button
                  key={amount}
                  type="button"
                  disabled={!affordable}
                  onClick={() => onBid(amount)}
                  className={`rounded-xl py-2.5 text-xs font-extrabold transition-all ${
                    affordable
                      ? 'cursor-pointer bg-[#D9B56D] text-[#101B1B] hover:bg-[#E5C682]'
                      : 'cursor-not-allowed bg-[#243531] text-[#64748B]'
                  }`}
                >
                  {formatCurrency(amount)}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onPass}
            className="w-full cursor-pointer rounded-xl border border-[#2A3F3A] bg-[#101B1B] py-2.5 text-xs font-bold text-[#94A3B8] transition-colors hover:border-[#D75C54] hover:text-[#FCA5A5]"
          >
            Mundur dari Lelang (Pass)
          </button>
        </div>
      </div>
    </div>
  );
}
