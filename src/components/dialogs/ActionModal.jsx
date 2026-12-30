import { GAME_PHASES } from '../../state/gameState.js';
import AuctionModal from './AuctionModal.jsx';
import BankruptcyModal from './BankruptcyModal.jsx';
import CardModal from './CardModal.jsx';
import JailModal from './JailModal.jsx';
import PropertyModal from './PropertyModal.jsx';
import StockMarketModal from './StockMarketModal.jsx';
import WinnerModal from './WinnerModal.jsx';

/**
 * Pengelola dialog terpusat (Centralized Dialog Management).
 * Acuan: ARCHITECTURE.md Bagian 10.6
 */
export default function ActionModal({
  state,
  activePlayer,
  actions,
  isAnimating = false,
  skipAnimations = false,
}) {
  // Tunggu animasi dadu/lompatan pion selesai sebelum membuka modal
  if (isAnimating) return null;

  if (state.phase === GAME_PHASES.GAME_OVER && state.winnerId) {
    return (
      <WinnerModal
        winnerId={state.winnerId}
        players={state.players}
        properties={state.properties}
        turnNumber={state.turnNumber}
        skipAnimations={skipAnimations}
        onPlayAgain={actions.resetGame}
      />
    );
  }

  const tx = state.pendingTransaction;

  if (tx?.type === 'BANKRUPTCY') {
    return (
      <BankruptcyModal
        bankruptcy={tx}
        players={state.players}
        properties={state.properties}
        onSellBuilding={actions.sellBuilding}
        onMortgage={actions.mortgageProperty}
        onResolveInsolvency={actions.resolveInsolvency}
        onDeclareBankruptcy={actions.declareBankruptcy}
      />
    );
  }

  if (tx?.type === 'AUCTION') {
    return (
      <AuctionModal
        auction={tx}
        players={state.players}
        onBid={actions.auctionBid}
        onPass={actions.auctionPass}
      />
    );
  }

  if (!activePlayer) return null;

  if (state.phase === GAME_PHASES.JAIL_DECISION && activePlayer.inJail) {
    return (
      <JailModal
        activePlayer={activePlayer}
        onPayFine={actions.jailPayFine}
        onUseCard={actions.jailUseCard}
        onRollDoubles={() => actions.jailRollDoubles()}
      />
    );
  }

  if (!tx) return null;

  if (tx.type === 'BUY_PROPERTY') {
    return (
      <PropertyModal
        tileIndex={tx.tileIndex}
        activePlayer={activePlayer}
        onBuy={actions.buyProperty}
        onSkip={actions.skipProperty}
      />
    );
  }

  if (tx.type === 'STOCK_MARKET') {
    return (
      <StockMarketModal
        activePlayer={activePlayer}
        onResolve={(choice) => actions.resolveStockMarket(choice)}
      />
    );
  }

  if (tx.type === 'CARD_EFFECT') {
    return (
      <CardModal
        card={tx.card}
        activePlayer={activePlayer}
        skipAnimations={skipAnimations}
        onApply={actions.resolveCard}
      />
    );
  }

  return null;
}
