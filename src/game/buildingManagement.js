import { GAME_CONFIG } from '../data/gameConfig.js';
import { getGroupTiles, hasColorMonopoly } from './propertyManagement.js';

/**
 * Modul pembangunan & penjualan Rumah (level 1–4) dan Hotel (level 5) dengan aturan pemerataan.
 * Acuan: GAME_RULES.md Bagian 6.1 & 6.2, QA_CHECKLIST.md Bagian 6.1–6.3
 */

export function getBuildingSellValue(tile) {
  if (!tile?.houseCost) return 0;
  return Math.round(tile.houseCost * GAME_CONFIG.buildingSellRate);
}

/**
 * Cek apakah ada properti dalam kelompok warna yang sedang dihipotek.
 */
export function hasAnyMortgagedInGroup(properties, group) {
  const groupTiles = getGroupTiles(group);
  return groupTiles.some((t) => Boolean(properties?.[t.index]?.mortgaged));
}

/**
 * Cek kelayakan membangun 1 rumah (atau meningkatkan 4 rumah -> hotel level 5) pada suatu petak.
 */
export function canBuildOnProperty(tile, properties, player) {
  if (!tile || tile.type !== 'property' || !player || player.bankrupt) {
    return { allowed: false, reason: 'Hanya properti kota yang dapat dibangun.' };
  }

  const prop = properties?.[tile.index];
  if (!prop || prop.ownerId !== player.id) {
    return { allowed: false, reason: 'Properti bukan milik pemain aktif.' };
  }

  if (!hasColorMonopoly(properties, player.id, tile.group)) {
    return {
      allowed: false,
      reason: 'Wajib memiliki seluruh 3 kota dalam kelompok warna (monopoli).',
    };
  }

  if (hasAnyMortgagedInGroup(properties, tile.group)) {
    return {
      allowed: false,
      reason: 'Tidak dapat membangun selama ada properti dalam kelompok warna yang digadaikan.',
    };
  }

  const currentLevel = prop.houses ?? 0;
  if (currentLevel >= GAME_CONFIG.hotelLevel) {
    return { allowed: false, reason: 'Properti sudah memiliki Hotel (maksimal).' };
  }

  const groupTiles = getGroupTiles(tile.group);
  const levels = groupTiles.map((t) => properties?.[t.index]?.houses ?? 0);
  const minLevel = Math.min(...levels);

  // Aturan pemerataan: hanya boleh membangun pada kota dengan jumlah bangunan tersedikit
  if (currentLevel > minLevel) {
    return {
      allowed: false,
      reason: 'Bangunan harus merata (selisih antarkota dalam 1 warna maksimal 1).',
    };
  }

  if (player.balance < tile.houseCost) {
    return { allowed: false, reason: 'Saldo tidak mencukupi biaya pembangunan.' };
  }

  return {
    allowed: true,
    isHotelUpgrade: currentLevel === GAME_CONFIG.maxHousesPerProperty,
    cost: tile.houseCost,
    reason: null,
  };
}

/**
 * Cek kelayakan menjual 1 bangunan (hotel turun jadi 4 rumah, rumah berkurang 1) secara merata.
 */
export function canSellBuildingOnProperty(tile, properties, player) {
  if (!tile || tile.type !== 'property' || !player || player.bankrupt) {
    return { allowed: false, reason: 'Tidak ada bangunan untuk dijual.' };
  }

  const prop = properties?.[tile.index];
  if (!prop || prop.ownerId !== player.id) {
    return { allowed: false, reason: 'Properti bukan milik pemain.' };
  }

  const currentLevel = prop.houses ?? 0;
  if (currentLevel <= 0) {
    return { allowed: false, reason: 'Properti belum memiliki bangunan.' };
  }

  const groupTiles = getGroupTiles(tile.group);
  const levels = groupTiles.map((t) => properties?.[t.index]?.houses ?? 0);
  const maxLevel = Math.max(...levels);

  // Aturan pemerataan penjualan: wajib jual dari kota dengan bangunan terbanyak
  if (currentLevel < maxLevel) {
    return {
      allowed: false,
      reason: 'Penjualan harus merata (jual dari kota dengan bangunan terbanyak dahulu).',
    };
  }

  return {
    allowed: true,
    wasHotel: currentLevel === GAME_CONFIG.hotelLevel,
    refund: getBuildingSellValue(tile),
    reason: null,
  };
}
