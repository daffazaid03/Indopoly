import { GAME_CONFIG } from '../data/gameConfig.js';
import { getGroupTiles, isPurchasableTile } from './propertyManagement.js';

/**
 * Modul hipotek (gadai 50%) & penebusan (55% = 50% pokok + 5% bunga).
 * Acuan: GAME_RULES.md Bagian 6.3 & QA_CHECKLIST.md Bagian 6.4–6.5
 */

export function getMortgageValue(tile) {
  if (!tile?.price) return 0;
  return Math.round(tile.price * GAME_CONFIG.mortgageRate);
}

export function getRedeemCost(tile) {
  if (!tile?.price) return 0;
  return Math.round(tile.price * GAME_CONFIG.mortgageRedeemRate);
}

export function canMortgageProperty(tile, properties, player) {
  if (!tile || !isPurchasableTile(tile) || !player || player.bankrupt) {
    return { allowed: false, reason: 'Aset tidak dapat digadaikan.' };
  }

  const prop = properties?.[tile.index];
  if (!prop || prop.ownerId !== player.id) {
    return { allowed: false, reason: 'Aset bukan milik pemain.' };
  }

  if (prop.mortgaged) {
    return { allowed: false, reason: 'Aset sudah dalam status hipotek.' };
  }

  if (tile.type === 'property') {
    const groupTiles = getGroupTiles(tile.group);
    const hasBuildings = groupTiles.some((t) => {
      const p = properties?.[t.index];
      return p?.ownerId === player.id && (p.houses ?? 0) > 0;
    });
    if (hasBuildings) {
      return {
        allowed: false,
        reason: 'Jual seluruh bangunan di kelompok warna ini sebelum menggadaikan.',
      };
    }
  }

  return {
    allowed: true,
    payout: getMortgageValue(tile),
    reason: null,
  };
}

export function canRedeemProperty(tile, properties, player) {
  if (!tile || !isPurchasableTile(tile) || !player || player.bankrupt) {
    return { allowed: false, reason: 'Aset tidak dapat ditebus.' };
  }

  const prop = properties?.[tile.index];
  if (!prop || prop.ownerId !== player.id) {
    return { allowed: false, reason: 'Aset bukan milik pemain.' };
  }

  if (!prop.mortgaged) {
    return { allowed: false, reason: 'Aset tidak sedang digadaikan.' };
  }

  const cost = getRedeemCost(tile);
  if (player.balance < cost) {
    return { allowed: false, reason: 'Saldo tidak mencukupi biaya penebusan (55%).' };
  }

  return {
    allowed: true,
    cost,
    reason: null,
  };
}
