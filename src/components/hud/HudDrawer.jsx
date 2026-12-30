import { useState } from 'react';
import { BOARD_DATA } from '../../data/boardData.js';
import { formatCompactCurrency } from '../../utils/formatCurrency.js';
import ActivityLog from '../history/ActivityLog.jsx';
import PlayerAssets from '../player/PlayerAssets.jsx';

const SPEED_LABELS = {
  normal: 'Normal',
  fast: 'Cepat',
  skip: 'Lewati',
};

const QUALITY_LABELS = {
  low: 'Rendah',
  medium: 'Sedang',
  high: 'Tinggi',
};

/**
 * Tombol ikon HUD (tengah atas) yang membuka laci geser:
 * - Riwayat Aktivitas
 * - Aset Pemain Aktif
 * - Daftar 60 Petak
 * - Pengaturan (Suara, Musik Gamelan, Kecepatan Animasi, 2D/3D, Reset Kamera, Game Baru)
 */
export default function HudDrawer({
  state,
  activePlayer,
  actions,
  fx,
  onResetCamera,
  onSelectTile,
}) {
  const [openDrawer, setOpenDrawer] = useState(null); // 'log' | 'assets' | 'tiles' | 'settings' | null

  const toggle = (key) => setOpenDrawer((prev) => (prev === key ? null : key));

  const buttons = [
    { key: 'log', icon: '📜', label: 'Riwayat' },
    { key: 'assets', icon: '🏠', label: 'Aset' },
    { key: 'tiles', icon: '🗺️', label: 'Petak' },
    { key: 'settings', icon: '⚙️', label: 'Atur' },
  ];

  return (
    <>
      {/* Bar Tombol Ikon Ramping di Tengah Atas (tidak menutupi petak) */}
      <div className="pointer-events-auto fixed top-2.5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[#D9B56D]/60 bg-[#101B1B]/88 p-1 shadow-xl backdrop-blur-md sm:top-3.5 sm:gap-1.5 sm:px-2">
        {buttons.map((btn) => {
          const active = openDrawer === btn.key;
          return (
            <button
              key={btn.key}
              type="button"
              onClick={() => toggle(btn.key)}
              title={btn.label}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-bold transition-all sm:px-3 ${
                active
                  ? 'bg-[#D9B56D] text-[#101B1B] shadow'
                  : 'text-[#F8FAF8] hover:bg-[#1F5C49]/60'
              }`}
            >
              <span>{btn.icon}</span>
              <span className="hidden md:inline">{btn.label}</span>
            </button>
          );
        })}
      </div>

      {/* Laci Geser (Drawer) */}
      {openDrawer && (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/35 backdrop-blur-[1px]">
          <div
            className="flex-1"
            onClick={() => setOpenDrawer(null)}
            aria-hidden="true"
          />
          <aside className="flex h-full w-full max-w-sm flex-col border-l-2 border-[#D9B56D]/70 bg-[#142320]/96 shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-[#2A3F3A] px-5 py-4">
              <h2
                className="text-base font-extrabold tracking-wide text-[#F3DCA4]"
                style={{ fontFamily: 'Cinzel, Georgia, serif' }}
              >
                {openDrawer === 'log'
                  ? 'Riwayat Permainan'
                  : openDrawer === 'assets'
                    ? `Aset ${activePlayer?.name ?? ''}`
                    : openDrawer === 'tiles'
                      ? 'Daftar 60 Petak Nusantara'
                      : 'Pengaturan'}
              </h2>
              <button
                type="button"
                onClick={() => setOpenDrawer(null)}
                className="cursor-pointer rounded-lg border border-[#2A3F3A] px-2.5 py-1 text-xs font-bold text-[#CBD5E1] hover:border-[#D9B56D] hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {openDrawer === 'log' && <ActivityLog history={state.history} />}

              {openDrawer === 'assets' && (
                <PlayerAssets
                  player={activePlayer}
                  properties={state.properties}
                  onBuild={actions.buildHouse}
                  onSellBuilding={actions.sellBuilding}
                  onMortgage={actions.mortgageProperty}
                  onRedeem={actions.redeemProperty}
                />
              )}

              {openDrawer === 'tiles' && (
                <div className="space-y-1.5">
                  {BOARD_DATA.map((tile) => {
                    const prop = state.properties?.[tile.index];
                    const owner = prop?.ownerId
                      ? state.players.find((p) => p.id === prop.ownerId)
                      : null;
                    return (
                      <button
                        key={tile.id}
                        type="button"
                        onClick={() => {
                          onSelectTile(tile);
                          setOpenDrawer(null);
                        }}
                        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#243531] bg-[#101B1B]/80 px-3 py-2 text-left text-xs transition-colors hover:border-[#D9B56D]"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-3.5 w-3.5 shrink-0 rounded-sm border border-white/30"
                            style={{ backgroundColor: tile.color }}
                          />
                          <span className="truncate font-bold text-[#F8FAF8]">
                            #{tile.index} {tile.name}
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          {owner && (
                            <span
                              className="h-2.5 w-2.5 rounded-full border border-white"
                              style={{ backgroundColor: owner.color }}
                              title={`Milik ${owner.name}`}
                            />
                          )}
                          {tile.price && (
                            <span className="font-semibold text-[#D9B56D]">
                              {formatCompactCurrency(tile.price)}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {openDrawer === 'settings' && (
                <div className="space-y-3 text-xs">
                  {/* Suara Efek */}
                  <div className="flex items-center justify-between rounded-xl border border-[#2A3F3A] bg-[#101B1B]/80 p-3.5">
                    <div>
                      <p className="font-bold text-[#F8FAF8]">Efek Suara</p>
                      <p className="text-[11px] text-[#94A3B8]">Dadu, langkah pion, koin, kartu</p>
                    </div>
                    <button
                      type="button"
                      onClick={fx.toggleMute}
                      className={`cursor-pointer rounded-lg px-3 py-1.5 font-bold ${
                        fx.muted
                          ? 'bg-[#2A3F3A] text-[#94A3B8]'
                          : 'bg-[#1F5C49] text-[#FFF6E3]'
                      }`}
                    >
                      {fx.muted ? '🔇 Mati' : '🔊 Aktif'}
                    </button>
                  </div>

                  {/* Musik Latar Gamelan */}
                  <div className="flex items-center justify-between rounded-xl border border-[#2A3F3A] bg-[#101B1B]/80 p-3.5">
                    <div>
                      <p className="font-bold text-[#F8FAF8]">Musik Gamelan</p>
                      <p className="text-[11px] text-[#94A3B8]">Alunan lembut pentatonis Nusantara</p>
                    </div>
                    <button
                      type="button"
                      onClick={fx.toggleMusic}
                      className={`cursor-pointer rounded-lg px-3 py-1.5 font-bold ${
                        fx.musicEnabled
                          ? 'bg-[#1F5C49] text-[#FFF6E3]'
                          : 'bg-[#2A3F3A] text-[#94A3B8]'
                      }`}
                    >
                      {fx.musicEnabled ? '🎵 Aktif' : '🎵 Mati'}
                    </button>
                  </div>

                  {/* Kecepatan Animasi */}
                  <div className="flex items-center justify-between rounded-xl border border-[#2A3F3A] bg-[#101B1B]/80 p-3.5">
                    <div>
                      <p className="font-bold text-[#F8FAF8]">Kecepatan Animasi</p>
                      <p className="text-[11px] text-[#94A3B8]">Normal, Cepat, atau Lewati</p>
                    </div>
                    <button
                      type="button"
                      onClick={fx.cycleAnimSpeed}
                      className="cursor-pointer rounded-lg border border-[#D9B56D]/60 bg-[#172522] px-3 py-1.5 font-bold text-[#F3DCA4]"
                    >
                      {SPEED_LABELS[fx.animSpeed]}
                    </button>
                  </div>

                  {/* Kualitas Grafis 3D (Rendah / Sedang / Tinggi) */}
                  {fx.viewMode === '3d' && (
                    <div className="flex items-center justify-between rounded-xl border border-[#2A3F3A] bg-[#101B1B]/80 p-3.5">
                      <div>
                        <p className="font-bold text-[#F8FAF8]">Kualitas Grafis 3D</p>
                        <p className="text-[11px] text-[#94A3B8]">
                          Efek berat mati di Rendah (target 60 fps)
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={fx.cycleGraphicsQuality}
                        className="cursor-pointer rounded-lg border border-[#D9B56D]/60 bg-[#172522] px-3 py-1.5 font-bold text-[#F3DCA4]"
                      >
                        {QUALITY_LABELS[fx.graphicsQuality]}
                      </button>
                    </div>
                  )}

                  {/* Mode 2D / 3D */}
                  <div className="flex items-center justify-between rounded-xl border border-[#2A3F3A] bg-[#101B1B]/80 p-3.5">
                    <div>
                      <p className="font-bold text-[#F8FAF8]">Tampilan Papan</p>
                      <p className="text-[11px] text-[#94A3B8]">Diorama 3D atau Papan 2D Batik</p>
                    </div>
                    <button
                      type="button"
                      onClick={fx.toggleViewMode}
                      className="cursor-pointer rounded-lg bg-[#D9B56D] px-3 py-1.5 font-extrabold text-[#101B1B]"
                    >
                      {fx.viewMode === '3d' ? 'Mode 3D' : 'Mode 2D'}
                    </button>
                  </div>

                  {/* Reset Kamera */}
                  {fx.viewMode === '3d' && (
                    <button
                      type="button"
                      onClick={() => {
                        onResetCamera?.();
                        setOpenDrawer(null);
                      }}
                      className="w-full cursor-pointer rounded-xl border border-[#D9B56D]/60 bg-[#101B1B]/85 py-2.5 font-bold text-[#F3DCA4] hover:bg-[#1F5C49]/50"
                    >
                      ↺ Reset Sudut Kamera
                    </button>
                  )}

                  {/* Permainan Baru */}
                  <button
                    type="button"
                    onClick={() => {
                      actions.resetGame();
                      setOpenDrawer(null);
                    }}
                    className="w-full cursor-pointer rounded-xl border border-[#D75C54]/70 bg-[#D75C54]/15 py-2.5 font-bold text-[#FCA5A5] hover:bg-[#D75C54] hover:text-white"
                  >
                    Mulai Game Baru
                  </button>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
