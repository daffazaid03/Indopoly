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
  creditorIds = null,
  perCreditorAmount = 0,
  owedAmount = 0,
}) {
  const debtor = players.find((p) => p.id === bankruptPlayerId);
  if (!debtor) {
    return {
      players,
      properties,
      decks,
      transferredIndices: [],
      payoutToCreditor: 0,
      sharePerCreditor: 0,
      buildingLiquidationCash: 0,
    };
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
  let buildingLiquidationCash = 0;

  for (const [idxStr, prop] of Object.entries(properties ?? {})) {
    if (!prop || prop.ownerId !== bankruptPlayerId) continue;
    const tileIndex = Number(idxStr);
    const tile = BOARD_DATA[tileIndex];

    // Bug 4: Hitung hasil jual seluruh bangunan yang tersisa (50% houseCost)
    if (prop.houses > 0 && tile?.houseCost) {
      buildingLiquidationCash += prop.houses * getBuildingSellValue(tile);
    }

    if (creditorId) {
      nextProperties[tileIndex] = {
        ...prop,
        ownerId: creditorId,
        houses: 0,
      };
      transferredIndices.push(tileIndex);
    } else {
      // Bank atau Opsi A (PAY_TO_ALL): properti kembali bebas ke Bank
      delete nextProperties[tileIndex];
    }
  }

  // Kas riil debitur (kas tersisa sebelum utang tak terbayar + hasil jual bangunan 50%)
  const cashBeforeUnpaidDebt = Math.max(0, debtor.balance + (owedAmount > 0 ? owedAmount : 0));
  const totalRealizableCash = cashBeforeUnpaidDebt + buildingLiquidationCash;

  const payoutToCreditor = creditorId
    ? owedAmount > 0
      ? Math.min(owedAmount, totalRealizableCash)
      : totalRealizableCash
    : 0;

  // Opsi A (PAY_TO_ALL): bagi rata kas + hasil jual bangunan ke seluruh pemain aktif lain
  const activeMultiCreditors = Array.isArray(creditorIds)
    ? creditorIds.filter((id) => players.some((p) => p.id === id && !p.bankrupt && p.id !== bankruptPlayerId))
    : [];
  const sharePerCreditor =
    !creditorId && activeMultiCreditors.length > 0
      ? Math.min(
          perCreditorAmount > 0 ? perCreditorAmount : totalRealizableCash,
          Math.floor(totalRealizableCash / activeMultiCreditors.length)
        )
      : 0;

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
    if (creditorId && p.id === creditorId) {
      const merged =
        transferredIndices.length > 0
          ? Array.from(new Set([...p.properties, ...transferredIndices]))
          : p.properties;
      return {
        ...p,
        balance: p.balance + payoutToCreditor,
        properties: merged,
      };
    }
    if (sharePerCreditor > 0 && activeMultiCreditors.includes(p.id)) {
      return {
        ...p,
        balance: p.balance + sharePerCreditor,
      };
    }
    return p;
  });

  return {
    players: nextPlayers,
    properties: nextProperties,
    decks: nextDecks,
    transferredIndices,
    payoutToCreditor,
    sharePerCreditor,
    buildingLiquidationCash,
  };
}
