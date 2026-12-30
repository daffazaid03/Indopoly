import { BOARD_DATA } from '../../data/boardData.js';
import {
  canBuildOnProperty,
  canSellBuildingOnProperty,
  getBuildingSellValue,
} from '../../game/buildingManagement.js';
import {
  canMortgageProperty,
  canRedeemProperty,
  getMortgageValue,
  getRedeemCost,
} from '../../game/mortgageManagement.js';
import { formatCompactCurrency } from '../../utils/formatCurrency.js';

export default function PlayerAssets({
  player,
  properties,
  onBuild,
  onSellBuilding,
  onMortgage,
  onRedeem,
  readOnly = false,
}) {
  if (!player) return null;

  const ownedIndices = Object.entries(properties ?? {})
    .filter(([, prop]) => prop?.ownerId === player.id)
    .map(([idx]) => Number(idx))
    .sort((a, b) => a - b);

  if (ownedIndices.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#2A3F3A] bg-[#101B1B]/40 p-4 text-center text-xs text-[#94A3B8]">
        {player.name} belum memiliki properti, stasiun, atau utilitas.
      </div>
    );
  }

  return (
    <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
      {ownedIndices.map((tileIndex) => {
        const tile = BOARD_DATA[tileIndex];
        const prop = properties[tileIndex];
        if (!tile || !prop) return null;

        const buildCheck = canBuildOnProperty(tile, properties, player);
        const sellCheck = canSellBuildingOnProperty(tile, properties, player);
        const mortgageCheck = canMortgageProperty(tile, properties, player);
        const redeemCheck = canRedeemProperty(tile, properties, player);
        const houses = prop.houses ?? 0;

        return (
          <div
            key={tileIndex}
            className="rounded-xl border border-[#2A3F3A] bg-[#101B1B]/85 p-3 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-sm border border-white/30"
                  style={{ backgroundColor: tile.color }}
                />
                <div>
                  <p className="font-bold text-[#F8FAF8]">
                    #{tile.index} {tile.shortName}
                  </p>
                  <p className="text-[10px] text-[#94A3B8]">
                    {prop.mortgaged
                      ? 'Status: DIHIPOTEK'
                      : houses === 5
                        ? 'Bangunan: ★ HOTEL'
                        : houses > 0
                          ? `Bangunan: ${houses} Rumah`
                          : 'Tanah Kosong'}
                  </p>
                </div>
              </div>

              {prop.mortgaged && (
                <span className="rounded bg-[#D75C54]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#FCA5A5] uppercase">
                  Gadai
                </span>
              )}
            </div>

            {!readOnly && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {tile.type === 'property' && !prop.mortgaged && (
                  <button
                    type="button"
                    disabled={!buildCheck.allowed}
                    title={buildCheck.reason ?? 'Bangun rumah/hotel'}
                    onClick={() => onBuild(tileIndex)}
                    className={`rounded-md px-2 py-1 text-[10px] font-bold transition-colors ${
                      buildCheck.allowed
                        ? 'cursor-pointer bg-[#1F5C49] text-[#F8FAF8] hover:bg-[#267059]'
                        : 'cursor-not-allowed bg-[#1D2B28] text-[#64748B]'
                    }`}
                  >
                    {houses === 4
                      ? `+ Hotel (${formatCompactCurrency(tile.houseCost)})`
                      : `+ Rumah (${formatCompactCurrency(tile.houseCost)})`}
                  </button>
                )}

                {tile.type === 'property' && houses > 0 && (
                  <button
                    type="button"
                    disabled={!sellCheck.allowed}
                    title={sellCheck.reason ?? 'Jual bangunan'}
                    onClick={() => onSellBuilding(tileIndex)}
                    className={`rounded-md px-2 py-1 text-[10px] font-bold transition-colors ${
                      sellCheck.allowed
                        ? 'cursor-pointer border border-[#D9B56D]/50 bg-[#D9B56D]/15 text-[#D9B56D] hover:bg-[#D9B56D]/30'
                        : 'cursor-not-allowed bg-[#1D2B28] text-[#64748B]'
                    }`}
                  >
                    Jual (+{formatCompactCurrency(getBuildingSellValue(tile))})
                  </button>
                )}

                {!prop.mortgaged ? (
                  <button
                    type="button"
                    disabled={!mortgageCheck.allowed}
                    title={mortgageCheck.reason ?? 'Gadai properti (50%)'}
                    onClick={() => onMortgage(tileIndex)}
                    className={`rounded-md px-2 py-1 text-[10px] font-bold transition-colors ${
                      mortgageCheck.allowed
                        ? 'cursor-pointer border border-[#A88A5D]/50 bg-[#A88A5D]/15 text-[#E8DCC3] hover:bg-[#A88A5D]/30'
                        : 'cursor-not-allowed bg-[#1D2B28] text-[#64748B]'
                    }`}
                  >
                    Gadai (+{formatCompactCurrency(getMortgageValue(tile))})
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!redeemCheck.allowed}
                    title={redeemCheck.reason ?? 'Tebus hipotek (55%)'}
                    onClick={() => onRedeem(tileIndex)}
                    className={`rounded-md px-2 py-1 text-[10px] font-bold transition-colors ${
                      redeemCheck.allowed
                        ? 'cursor-pointer bg-[#D9B56D] text-[#101B1B] hover:bg-[#E5C682]'
                        : 'cursor-not-allowed bg-[#1D2B28] text-[#64748B]'
                    }`}
                  >
                    Tebus ({formatCompactCurrency(getRedeemCost(tile))})
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
