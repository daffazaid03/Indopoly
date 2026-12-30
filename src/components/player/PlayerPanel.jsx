import { useState } from 'react';
import { BOARD_DATA } from '../../data/boardData.js';
import { PROPERTY_GROUPS } from '../../data/gameConfig.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { TOKEN_THEMES } from '../board/PlayerToken.jsx';
import AnimatedCurrency from '../common/AnimatedCurrency.jsx';
import DiceControl from '../controls/DiceControl.jsx';
import TurnControl from '../controls/TurnControl.jsx';
import ActivityLog from '../history/ActivityLog.jsx';
import PlayerAssets from './PlayerAssets.jsx';

const TYPE_LABELS = {
  corner: 'Petak Sudut',
  property: 'Properti Kota',
  station: 'Transportasi',
  utility: 'Utilitas',
  community_chest: 'Dana Umum',
  chance: 'Kesempatan',
  tax: 'Pajak',
};

const SPEED_LABELS = {
  normal: 'Animasi: Normal',
  fast: 'Animasi: Cepat',
  skip: 'Animasi: Lewati',
};

export default function PlayerPanel({
  state,
  activePlayer,
  canRoll,
  canEndTurn,
  actions,
  fx,
  selectedTile,
}) {
  const [bottomTab, setBottomTab] = useState('log');
  const isPlaying = state.phase !== 'SETUP';

  return (
    <aside className="flex h-full w-full flex-col border-t border-[#2A3F3A] bg-[#172522] lg:w-[355px] lg:shrink-0 lg:border-t-0 lg:border-l">
      {/* Header Sidebar + Toolbar Tampilan 2D/3D, Kecepatan Animasi, & Mute */}
      <div className="border-b border-[#2A3F3A] px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.18em] text-[#D9B56D] uppercase">
              Nusantara Batik Edition
            </p>
            <h1
              className="mt-0.5 text-base font-bold tracking-wide text-[#F8FAF8]"
              style={{ fontFamily: 'Cinzel, Georgia, serif' }}
            >
              Monopoli Nusantara
            </h1>
          </div>
          <span className="rounded-full border border-[#D9B56D]/40 bg-[#1F5C49]/40 px-2.5 py-0.5 text-[10px] font-semibold text-[#D9B56D]">
            60 Petak
          </span>
        </div>

        {/* Kontrol UX: 2D/3D, Kecepatan Animasi, Mute */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={fx.toggleViewMode}
            className="cursor-pointer rounded-md border border-[#D9B56D]/50 bg-[#101B1B] px-2.5 py-1 text-[10px] font-bold text-[#D9B56D] transition-colors hover:bg-[#D9B56D]/15"
            title="Ganti antara papan 3D Three.js atau papan 2D Batik"
          >
            {fx.viewMode === '3d' ? 'Tampilan: 3D' : 'Tampilan: 2D'}
          </button>

          <button
            type="button"
            onClick={fx.cycleAnimSpeed}
            className="cursor-pointer rounded-md border border-[#2A3F3A] bg-[#101B1B] px-2 py-1 text-[10px] font-semibold text-[#CBD5E1] transition-colors hover:border-[#A88A5D]"
            title="Atur kecepatan atau lewati animasi"
          >
            {SPEED_LABELS[fx.animSpeed]}
          </button>

          <button
            type="button"
            onClick={fx.toggleMute}
            className="ml-auto cursor-pointer rounded-md border border-[#2A3F3A] bg-[#101B1B] px-2 py-1 text-[10px] font-semibold text-[#CBD5E1] transition-colors hover:border-[#A88A5D]"
            aria-label={fx.muted ? 'Aktifkan suara' : 'Bisukan suara'}
            title={fx.muted ? 'Suara mati (klik untuk nyalakan)' : 'Suara aktif (klik untuk mute)'}
          >
            {fx.muted ? '🔇 Mute' : '🔊 Suara'}
          </button>
        </div>
      </div>

      {/* Konten Scrollable */}
      <div className="flex-1 space-y-3.5 overflow-y-auto px-5 py-4">
        {/* Error Banner */}
        {state.error && (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-[#D75C54]/60 bg-[#D75C54]/15 px-3 py-2 text-xs text-[#FCA5A5]">
            <span>{state.error}</span>
            <button
              type="button"
              onClick={actions.clearError}
              className="cursor-pointer font-bold hover:text-white"
            >
              ✕
            </button>
          </div>
        )}

        {/* Kontrol Giliran & Dadu */}
        {isPlaying && (
          <div className="space-y-2.5">
            <TurnControl
              activePlayer={activePlayer}
              turnNumber={state.turnNumber}
              canEndTurn={canEndTurn}
              canRollAgain={state.canRollAgain}
              isAnimating={fx.isAnimating}
              onEndTurn={actions.endTurn}
              onResetGame={actions.resetGame}
            />
            <DiceControl
              lastDice={state.lastDice}
              rollingTargetDice={fx.rollingTargetDice}
              isRollingDice={fx.isRollingDice}
              isAnimating={fx.isAnimating}
              animSpeed={fx.animSpeed}
              canRoll={canRoll}
              canRollAgain={state.canRollAgain}
              doublesCount={state.doublesCount}
              onRoll={fx.triggerAnimatedRoll}
            />
          </div>
        )}

        {/* Daftar Pemain */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xs font-semibold tracking-[0.14em] text-[#94A3B8] uppercase">
              Pemain ({state.players.length})
            </h2>
            <span className="text-[11px] text-[#94A3B8]">Pass-and-Play</span>
          </div>

          <div className="space-y-2">
            {state.players.map((player, pIdx) => {
              const currentTile = BOARD_DATA[player.position];
              const isCurrent = activePlayer?.id === player.id;
              const tokenName =
                TOKEN_THEMES.find((t) => t.key === player.tokenType)?.name ??
                TOKEN_THEMES[pIdx % TOKEN_THEMES.length].name;

              return (
                <div
                  key={player.id}
                  className={`rounded-xl border p-3 transition-all ${
                    isCurrent
                      ? 'border-[#D9B56D] bg-[#1F5C49]/25 shadow-sm'
                      : 'border-[#2A3F3A] bg-[#101B1B]/75'
                  } ${player.bankrupt ? 'opacity-50' : ''}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#FFFDF8]/80 text-xs font-extrabold text-white shadow-sm"
                        style={{ backgroundColor: player.color }}
                        title={`Miniatur ${tokenName}`}
                      >
                        {player.tokenLabel}
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-semibold text-[#F8FAF8]">{player.name}</p>
                          {isCurrent && (
                            <span className="rounded bg-[#D9B56D] px-1.5 py-0.5 text-[9px] font-extrabold text-[#101B1B] uppercase">
                              Aktif
                            </span>
                          )}
                          {player.bankrupt && (
                            <span className="rounded bg-[#DC2626]/30 px-1.5 py-0.5 text-[9px] font-bold text-[#FCA5A5] uppercase">
                              Bangkrut
                            </span>
                          )}
                          {player.inJail && (
                            <span className="rounded bg-[#D75C54]/25 px-1.5 py-0.5 text-[9px] font-bold text-[#FCA5A5] uppercase">
                              Penjara
                            </span>
                          )}
                          {(Array.isArray(player.getOutOfJailCards)
                            ? player.getOutOfJailCards.length
                            : player.getOutOfJailCards) > 0 && (
                            <span className="rounded bg-[#42A58C]/25 px-1.5 py-0.5 text-[9px] font-bold text-[#6EE7B7]">
                              Bebas ×
                              {Array.isArray(player.getOutOfJailCards)
                                ? player.getOutOfJailCards.length
                                : player.getOutOfJailCards}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#94A3B8]">
                          {tokenName} • #{player.position} {currentTile?.shortName ?? 'MULAI'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-[#D9B56D]">
                        <AnimatedCurrency
                          value={player.balance}
                          instant={fx.skipAnimations}
                          className="text-[#D9B56D]"
                        />
                      </p>
                      <p className="text-[11px] text-[#94A3B8]">
                        {player.properties.length} Aset
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tab Riwayat / Kelola Aset / Inspektor Petak */}
        <div className="pt-1">
          <div className="mb-2.5 grid grid-cols-3 gap-1 rounded-lg border border-[#2A3F3A] bg-[#101B1B]/80 p-1">
            <button
              type="button"
              onClick={() => setBottomTab('log')}
              className={`cursor-pointer rounded-md py-1.5 text-[11px] font-bold transition-colors ${
                bottomTab === 'log'
                  ? 'bg-[#1F5C49] text-[#F8FAF8]'
                  : 'text-[#94A3B8] hover:text-[#F8FAF8]'
              }`}
            >
              Riwayat ({state.history.length})
            </button>
            <button
              type="button"
              onClick={() => setBottomTab('assets')}
              className={`cursor-pointer rounded-md py-1.5 text-[11px] font-bold transition-colors ${
                bottomTab === 'assets'
                  ? 'bg-[#1F5C49] text-[#F8FAF8]'
                  : 'text-[#94A3B8] hover:text-[#F8FAF8]'
              }`}
            >
              Aset ({activePlayer?.properties?.length ?? 0})
            </button>
            <button
              type="button"
              onClick={() => setBottomTab('inspector')}
              className={`cursor-pointer rounded-md py-1.5 text-[11px] font-bold transition-colors ${
                bottomTab === 'inspector'
                  ? 'bg-[#1F5C49] text-[#F8FAF8]'
                  : 'text-[#94A3B8] hover:text-[#F8FAF8]'
              }`}
            >
              Petak
            </button>
          </div>

          {bottomTab === 'log' ? (
            <ActivityLog history={state.history} />
          ) : bottomTab === 'assets' ? (
            <PlayerAssets
              player={activePlayer}
              properties={state.properties}
              onBuild={actions.buildHouse}
              onSellBuilding={actions.sellBuilding}
              onMortgage={actions.mortgageProperty}
              onRedeem={actions.redeemProperty}
            />
          ) : selectedTile ? (
            <div className="overflow-hidden rounded-xl border border-[#A88A5D]/50 bg-[#101B1B]/90">
              <div
                className="flex items-center justify-between px-4 py-2.5"
                style={{
                  backgroundColor: selectedTile.color,
                  color: selectedTile.cornerType === 'jail' ? '#172522' : '#FFFDF8',
                }}
              >
                <div>
                  <p className="text-[10px] font-bold tracking-wider uppercase opacity-85">
                    Index #{selectedTile.index} • Sisi {selectedTile.side} •{' '}
                    {TYPE_LABELS[selectedTile.type]}
                  </p>
                  <h3 className="text-sm font-extrabold">{selectedTile.name}</h3>
                </div>
                {selectedTile.group && (
                  <span className="rounded bg-black/25 px-2 py-0.5 text-[10px] font-semibold">
                    {PROPERTY_GROUPS[selectedTile.group]?.name}
                  </span>
                )}
              </div>

              <div className="space-y-2 p-3.5 text-xs">
                {state.properties[selectedTile.index]?.ownerId && (
                  <div className="flex justify-between text-[#94A3B8]">
                    <span>Pemilik</span>
                    <span className="font-bold text-[#6EE7B7]">
                      {state.players.find(
                        (p) => p.id === state.properties[selectedTile.index].ownerId
                      )?.name ?? 'Pemain'}
                      {state.properties[selectedTile.index].mortgaged ? ' (Gadai)' : ''}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-[#94A3B8]">
                  <span>Wilayah</span>
                  <span className="font-medium text-[#F8FAF8]">{selectedTile.region}</span>
                </div>

                {selectedTile.price && (
                  <div className="flex justify-between text-[#94A3B8]">
                    <span>Harga Beli</span>
                    <span className="font-bold text-[#D9B56D]">
                      {formatCurrency(selectedTile.price)}
                    </span>
                  </div>
                )}

                {selectedTile.houseCost && (
                  <div className="flex justify-between text-[#94A3B8]">
                    <span>Biaya Bangun Rumah</span>
                    <span className="font-semibold text-[#F8FAF8]">
                      {formatCurrency(selectedTile.houseCost)}
                    </span>
                  </div>
                )}

                {selectedTile.taxAmount && (
                  <div className="flex justify-between text-[#94A3B8]">
                    <span>Pajak Tetap</span>
                    <span className="font-bold text-[#F87171]">
                      {formatCurrency(selectedTile.taxAmount)}
                    </span>
                  </div>
                )}

                {selectedTile.bonusAmount && (
                  <div className="flex justify-between text-[#94A3B8]">
                    <span>Bonus</span>
                    <span className="font-bold text-[#4ADE80]">
                      +{formatCurrency(selectedTile.bonusAmount)}
                    </span>
                  </div>
                )}

                {selectedTile.rent && (
                  <div className="mt-2 border-t border-[#2A3F3A] pt-2">
                    <p className="mb-1.5 text-[11px] font-semibold text-[#D9B56D]">
                      Tarif Sewa (6 Level)
                    </p>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
                      <div className="flex justify-between text-[#94A3B8]">
                        <span>Tanah Kosong</span>
                        <span className="text-[#F8FAF8]">
                          {formatCurrency(selectedTile.rent[0])}
                        </span>
                      </div>
                      <div className="flex justify-between text-[#94A3B8]">
                        <span>Monopoli (2×)</span>
                        <span className="text-[#F8FAF8]">
                          {formatCurrency(selectedTile.rent[0] * 2)}
                        </span>
                      </div>
                      <div className="flex justify-between text-[#94A3B8]">
                        <span>1 Rumah</span>
                        <span className="text-[#F8FAF8]">
                          {formatCurrency(selectedTile.rent[1])}
                        </span>
                      </div>
                      <div className="flex justify-between text-[#94A3B8]">
                        <span>2 Rumah</span>
                        <span className="text-[#F8FAF8]">
                          {formatCurrency(selectedTile.rent[2])}
                        </span>
                      </div>
                      <div className="flex justify-between text-[#94A3B8]">
                        <span>3 Rumah</span>
                        <span className="text-[#F8FAF8]">
                          {formatCurrency(selectedTile.rent[3])}
                        </span>
                      </div>
                      <div className="flex justify-between text-[#94A3B8]">
                        <span>4 Rumah</span>
                        <span className="text-[#F8FAF8]">
                          {formatCurrency(selectedTile.rent[4])}
                        </span>
                      </div>
                      <div className="col-span-2 mt-0.5 flex justify-between border-t border-[#2A3F3A] pt-1 font-semibold text-[#D9B56D]">
                        <span>Hotel (Level 5)</span>
                        <span>{formatCurrency(selectedTile.rent[5])}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#2A3F3A] bg-[#101B1B]/40 p-4 text-center text-xs text-[#94A3B8]">
              Klik petak mana saja di papan untuk melihat detailnya.
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-[#2A3F3A] bg-[#101B1B]/60 px-5 py-2.5 text-[11px] text-[#94A3B8]">
        <div className="flex items-center justify-between">
          <span>Fase: {state.phase}</span>
          <span className="font-medium text-[#D9B56D]">Fase 1–5 Lengkap</span>
        </div>
      </div>
    </aside>
  );
}
