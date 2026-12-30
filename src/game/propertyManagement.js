import { BOARD_DATA } from '../data/boardData.js';
import { GAME_CONFIG } from '../data/gameConfig.js';

/**
 * Modul pengelolaan kepemilikan properti & perhitungan sewa (kota, stasiun, utilitas).
 * Acuan: GAME_RULES.md Bagian 4 & 5, QA_CHECKLIST.md Bagian 4.1–4.4
 */

export function isPurchasableTile(tile) {
  return (
    tile?.type === 'property' ||
    tile?.type === 'station' ||
    tile?.type === 'utility'
  );
}

export function getPropertyState(properties, tileIndex) {
  return properties?.[tileIndex] ?? null;
}

export function getGroupTiles(group) {
  return BOARD_DATA.filter((t) => t.type === 'property' && t.group === group);
}

/**
 * Cek apakah pemain memiliki seluruh 3 kota dalam satu kelompok warna.
 */
export function hasColorMonopoly(properties, playerId, group) {
  if (!playerId || !group) return false;
  const groupTiles = getGroupTiles(group);
  if (groupTiles.length === 0) return false;
  return groupTiles.every(
    (tile) => properties?.[tile.index]?.ownerId === playerId
  );
}

/**
 * Hitung jumlah aset bertipe tertentu (station / utility) yang dimiliki pemain
 * dan TIDAK sedang dihipotek (aktif).
 */
export function countActiveOwnedByType(properties, playerId, tileType) {
  if (!playerId) return 0;
  return BOARD_DATA.filter((tile) => {
    if (tile.type !== tileType) return false;
    const prop = properties?.[tile.index];
    return prop && prop.ownerId === playerId && !prop.mortgaged;
  }).length;
}

/**
 * Hitung nominal sewa untuk petak yang dimiliki lawan.
 * Properti yang dihipotek selalu menghasilkan sewa 0.
 */
export function calculateRent(tile, properties, diceTotal = 0, rentMultiplier = 1) {
  if (!tile || !isPurchasableTile(tile)) return 0;
  const prop = getPropertyState(properties, tile.index);
  if (!prop || !prop.ownerId || prop.mortgaged) return 0;

  if (tile.type === 'property') {
    const level = prop.houses ?? 0;
    if (level > 0) {
      return (tile.rent?.[level] ?? tile.rent?.[0] ?? 0) * rentMultiplier;
    }
    const isMonopoly = hasColorMonopoly(properties, prop.ownerId, tile.group);
    const baseRent = tile.rent?.[0] ?? 0;
    return (isMonopoly ? baseRent * 2 : baseRent) * rentMultiplier;
  }

  if (tile.type === 'station') {
    const activeStations = countActiveOwnedByType(properties, prop.ownerId, 'station');
    const baseRent = GAME_CONFIG.stationRentByCount[activeStations] ?? 0;
    return baseRent * rentMultiplier;
  }

  if (tile.type === 'utility') {
    const activeUtilities = countActiveOwnedByType(properties, prop.ownerId, 'utility');
    const multiplier = GAME_CONFIG.utilityMultiplierByCount[activeUtilities] ?? 0;
    return diceTotal * multiplier * rentMultiplier;
  }

  return 0;
}
