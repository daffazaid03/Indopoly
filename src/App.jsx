import { useEffect, useState } from 'react';
import { BOARD_DATA } from './data/boardData.js';
import { useGameLogic } from './hooks/useGameLogic.js';
import { usePresentationFX } from './hooks/usePresentationFX.js';
import { GAME_PHASES } from './state/gameState.js';
import GameLayout from './components/layout/GameLayout.jsx';
import Board from './components/board/Board.jsx';
import Board3D from './components/board/Board3D.jsx';
import PlayerCornerCards from './components/hud/PlayerCornerCards.jsx';
import BottomActionBar from './components/hud/BottomActionBar.jsx';
import HudDrawer from './components/hud/HudDrawer.jsx';
import GameSetupModal from './components/dialogs/GameSetupModal.jsx';
import ActionModal from './components/dialogs/ActionModal.jsx';
import TileDetailCard from './components/dialogs/TileDetailCard.jsx';
import GameEffectsOverlay from './components/fx/GameEffectsOverlay.jsx';

export default function App() {
  const { state, activePlayer, canRoll, canEndTurn, actions } = useGameLogic();
  const fx = usePresentationFX({ state, activePlayer, actions });

  const [selectedTile, setSelectedTile] = useState(BOARD_DATA[0]);
  const [detailCardTile, setDetailCardTile] = useState(null);
  const [hoveredTile, setHoveredTile] = useState(null);
  const [resetCameraSignal, setResetCameraSignal] = useState(0);

  // Otomatis tutup kartu detail saat dadu dilempar, giliran berganti, atau pop-up transaksi muncul
  useEffect(() => {
    if (fx.isRollingDice || state.pendingTransaction) {
      setDetailCardTile(null);
    }
  }, [fx.isRollingDice, state.pendingTransaction]);

  useEffect(() => {
    setDetailCardTile(null);
  }, [state.turnNumber, state.phase === GAME_PHASES.SETUP]);

  // Sinkronkan petak terpilih saat pemain berhenti (tidak memaksa membuka kartu bila sedang ganti giliran)
  useEffect(() => {
    if (
      state.phase !== GAME_PHASES.SETUP &&
      activePlayer &&
      !fx.isAnimating &&
      state.hasRolled &&
      BOARD_DATA[activePlayer.position]
    ) {
      setSelectedTile(BOARD_DATA[activePlayer.position]);
    }
  }, [activePlayer?.id, activePlayer?.position, state.phase, state.hasRolled, fx.isAnimating]);

  const handleSelectTile = (tile) => {
    setSelectedTile(tile);
    setDetailCardTile(tile);
  };

  const latestMessage = state.history[0]?.message ?? null;
  const isPlaying = state.phase !== GAME_PHASES.SETUP;

  return (
    <>
      <GameLayout
        isShaking={fx.screenShaking}
        board={
          <>
            {fx.viewMode === '3d' ? (
              <Board3D
                players={state.players}
                displayPositions={fx.displayPositions}
                hoppingPlayerId={fx.hoppingPlayerId}
                highlightedTileIndex={fx.highlightedTileIndex}
                purchaseCelebration={fx.purchaseCelebration}
                onSkipCelebration={fx.skipPurchaseCelebration}
                properties={state.properties}
                activePlayer={activePlayer}
                lastDice={state.lastDice}
                rollingTargetDice={fx.rollingTargetDice}
                isRollingDice={fx.isRollingDice}
                skipAnimations={fx.skipAnimations}
                graphicsQuality={fx.graphicsQuality}
                resetCameraSignal={resetCameraSignal}
                onSelectTile={handleSelectTile}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_center,_#1D332E_0%,_#101B1B_72%)]">
                <Board
                  players={state.players}
                  displayPositions={fx.displayPositions}
                  hoppingPlayerId={fx.hoppingPlayerId}
                  highlightedTileIndex={fx.highlightedTileIndex}
                  viewMode="2d"
                  skipAnimations={fx.skipAnimations}
                  properties={state.properties}
                  decks={state.decks}
                  activePlayer={activePlayer}
                  lastDice={state.lastDice}
                  turnNumber={state.turnNumber}
                  latestMessage={latestMessage}
                  selectedTile={selectedTile}
                  onSelectTile={handleSelectTile}
                  onHoverTile={setHoveredTile}
                />
              </div>
            )}

            {/* HUD Layar Penuh (Tanpa Sidebar) */}
            {isPlaying && (
              <>
                <PlayerCornerCards
                  players={state.players}
                  activePlayerId={activePlayer?.id ?? null}
                  skipAnimations={fx.skipAnimations}
                />

                <HudDrawer
                  state={state}
                  activePlayer={activePlayer}
                  actions={actions}
                  fx={fx}
                  onResetCamera={() => setResetCameraSignal((n) => n + 1)}
                  onSelectTile={handleSelectTile}
                />

                <BottomActionBar
                  activePlayer={activePlayer}
                  turnNumber={state.turnNumber}
                  canRoll={canRoll}
                  canRollAgain={state.canRollAgain}
                  canEndTurn={canEndTurn}
                  isRollingDice={fx.isRollingDice}
                  isAnimating={fx.isAnimating}
                  onRoll={fx.triggerAnimatedRoll}
                  onEndTurn={actions.endTurn}
                />

                {/* Banner Error Ringkas jika ada aksi ditolak */}
                {state.error && (
                  <div className="fixed bottom-24 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#D75C54] bg-[#101B1B]/95 px-4 py-1.5 text-xs font-semibold text-[#FCA5A5] shadow-xl">
                    <span>{state.error}</span>
                    <button
                      type="button"
                      onClick={actions.clearError}
                      className="cursor-pointer font-extrabold text-white"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Kartu detail besar menghadap layar saat petak diklik atau diinjak */}
            {isPlaying && detailCardTile && !state.pendingTransaction && (
              <TileDetailCard
                tile={detailCardTile}
                propertyState={state.properties[detailCardTile.index]}
                players={state.players}
                onClose={() => setDetailCardTile(null)}
              />
            )}

            <GameEffectsOverlay
              turnBanner={fx.turnBanner}
              soldStamp={fx.soldStamp}
              coinBurst={fx.coinBurst}
              rentTransfer={fx.rentTransfer}
              doubleBurst={fx.doubleBurst}
              jailSlam={fx.jailSlam}
              hoveredTile={fx.viewMode === '2d' ? hoveredTile : null}
              properties={state.properties}
              players={state.players}
              skipAnimations={fx.skipAnimations}
            />
          </>
        }
      />

      {state.phase === GAME_PHASES.SETUP && (
        <GameSetupModal onStartGame={actions.startGame} />
      )}

      {isPlaying && (
        <ActionModal
          state={state}
          activePlayer={activePlayer}
          actions={actions}
          isAnimating={fx.isAnimating}
          skipAnimations={fx.skipAnimations}
        />
      )}
    </>
  );
}
