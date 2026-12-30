import { BOARD_DATA } from '../data/boardData.js';
import { getBuildingSellValue } from './buildingManagement.js';
import { returnJailCardToDeck } from './cardManagement.js';
import { getMortgageValue } from './mortgageManagement.js';

/**
 * Modul kebangkrutan, likuidasi aset, & perhitungan kekayaan bersih.
 * Acuan: GAME_RULES.md Bagian 8 & QA_CHECKLIST.md Bagian 6.6
 */

export function calculatePlayerNetWorth(player, properties) {
  if (!player) return 0;
  let total = player.balance;

  for (const [idxStr, prop] of Object.entries(properties ?? {})) {
    if (!prop || prop.ownerId !== player.id) continue;
    const tile = BOARD_DATA[Number(idxStr)];
    if (!tile) continue;

    total += prop.mortgaged ? getMortgageValue(tile) : tile.price ?? 0;
    if (prop.houses > 0 && tile.houseCost) {
      total += prop.houses * getBuildingSellValue(tile);
    }
  }

  return total;
}

/**
 * Hitung potensi uang tunai maksimal yang bisa diperoleh pemain bila menjual semua bangunan & menggadaikan semua aset.
 */
export function calculateMaxLiquidationCash(player, properties) {
  if (!player) return 0;
  let potential = player.balance;

  for (const [idxStr, prop] of Object.entries(properties ?? {})) {
    if (!prop || prop.ownerId !== player.id) continue;
    const tile = BOARD_DATA[Number(idxStr)];
    if (!tile) continue;

    if (prop.houses > 0 && tile.houseCost) {
      potential += prop.houses * getBuildingSellValue(tile);
    }
    if (!prop.mortgaged && tile.price) {
      potential += getMortgageValue(tile);
    }
  }

  return potential;
}

/**
 * Eksekusi kebangkrutan:
 * - Kepada Bank (creditorId === null): aset kembali bebas ke Bank.
 * - Kepada Pemain (creditorId !== null): aset (beserta status hipotek) dialihkan ke kreditur.
 * - Kartu Bebas Penjara dikembalikan ke deck asal.
 */
export function executeBankruptcy({
  players,
  properties,
  decks,
  bankruptPlayerId,
  creditorId = null,
}) {
  const debtor = players.find((p) => p.id === bankruptPlayerId);
  if (!debtor) {
    return { players, properties, decks };
  }

  // Kembalikan kartu Bebas Penjara milik pemain bangkrut ke deck asal
  let nextDecks = decks;
  if (Array.isArray(debtor.getOutOfJailCards)) {
    for (const cardRecord of debtor.getOutOfJailCards) {
      nextDecks = returnJailCardToDeck(nextDecks, cardRecord);
    }
  }

  const nextProperties = { ...properties };
  const transferredIndices = [];

  for (const [idxStr, prop] of Object.entries(properties ?? {})) {
    if (!prop || prop.ownerId !== bankruptPlayerId) continue;
    const tileIndex = Number(idxStr);

    if (creditorId) {
      nextProperties[tileIndex] = {
        ...prop,
        ownerId: creditorId,
        houses: 0, // bangunan diselesaikan saat likuidasi / tidak otomatis berpindah
      };
      transferredIndices.push(tileIndex);
    } else {
      delete nextProperties[tileIndex];
    }
  }

  const nextPlayers = players.map((p) => {
    if (p.id === bankruptPlayerId) {
      return {
        ...p,
        balance: 0,
        inJail: false,
        jailTurns: 0,
        bankrupt: true,
        properties: [],
        getOutOfJailCards: [],
      };
    }
    if (creditorId && p.id === creditorId && transferredIndices.length > 0) {
      const merged = Array.from(new Set([...p.properties, ...transferredIndices]));
      return {
        ...p,
        properties: merged,
      };
    }
    return p;
  });

  return {
    players: nextPlayers,
    properties: nextProperties,
    decks: nextDecks,
    transferredIndices,
  };
}
