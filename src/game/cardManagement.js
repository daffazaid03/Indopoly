import { BOARD_DATA } from '../data/boardData.js';
import {
  ALL_CARDS_BY_ID,
  CHANCE_CARDS,
  COMMUNITY_CHEST_CARDS,
} from '../data/cardsData.js';
import { GAME_CONFIG } from '../data/gameConfig.js';
import { createLogEntry, LOG_CATEGORIES } from '../state/gameHistory.js';
import { formatCurrency } from '../utils/formatCurrency.js';
import { shuffleArray } from '../utils/shuffle.js';
import {
  creditPlayer,
  debitPlayerToBank,
  transferBetweenPlayers,
} from './economyManagement.js';
import { sendPlayerToJail } from './jailManagement.js';
import { calculateRelativeMove } from './movementRules.js';
import { resolveLandedTile } from './tileResolution.js';

/**
 * Modul pengelolaan deck & eksekusi 10 actionType kartu Dana Umum & Kesempatan.
 * Acuan: CARD_DATA.md v2.1 & ARCHITECTURE.md Bagian 8.8
 */

export function createShuffledDecks(rng = Math.random) {
  return {
    community_chest: shuffleArray(
      COMMUNITY_CHEST_CARDS.map((c) => c.id),
      rng
    ),
    chance: shuffleArray(
      CHANCE_CARDS.map((c) => c.id),
      rng
    ),
  };
}

export function getCardById(cardId) {
  return ALL_CARDS_BY_ID[cardId] ?? null;
}

/**
 * Tarik 1 kartu teratas dari deck.
 * Kartu biasa dikembalikan ke bagian bawah deck; GET_OUT_OF_JAIL ditahan oleh pemain.
 */
export function drawCardFromDeck(decks, deckType) {
  const pile = decks?.[deckType] ?? [];
  if (pile.length === 0) {
    return { card: null, decks };
  }

  const [topId, ...rest] = pile;
  const card = getCardById(topId);
  const nextPile =
    card?.actionType === 'GET_OUT_OF_JAIL' ? rest : [...rest, topId];

  return {
    card,
    decks: {
      ...decks,
      [deckType]: nextPile,
    },
  };
}

/**
 * Kembalikan kartu Bebas Penjara ke bagian bawah deck asalnya setelah digunakan.
 */
export function returnJailCardToDeck(decks, cardRecord) {
  if (!cardRecord?.cardId || !cardRecord?.deck) return decks;
  const pile = decks?.[cardRecord.deck] ?? [];
  if (pile.includes(cardRecord.cardId)) return decks;
  return {
    ...decks,
    [cardRecord.deck]: [...pile, cardRecord.cardId],
  };
}

/**
 * Cari fasilitas terdekat (station atau utility) searah permainan (maju).
 */
export function findNearestTileIndex(currentIndex, targetType) {
  const targets =
    targetType === 'station'
      ? GAME_CONFIG.stationIndices
      : GAME_CONFIG.utilityIndices;

  const ahead = targets.find((idx) => idx > currentIndex);
  if (ahead !== undefined) {
    return { targetIndex: ahead, passedStart: false };
  }
  return { targetIndex: targets[0], passedStart: true };
}

/**
 * Hitung total rumah (1–4) dan hotel (level 5) milik pemain untuk kartu REPAIR.
 */
export function countPlayerBuildings(properties, playerId) {
  let houses = 0;
  let hotels = 0;

  for (const prop of Object.values(properties ?? {})) {
    if (!prop || prop.ownerId !== playerId) continue;
    const level = prop.houses ?? 0;
    if (level === GAME_CONFIG.hotelLevel) {
      hotels += 1;
    } else if (level > 0) {
      houses += level;
    }
  }

  return { houses, hotels };
}

/**
 * Eksekusi efek kartu sesuai kontrak actionType di CARD_DATA.md v2.1.
 */
export function applyCardEffect({
  players,
  properties,
  decks,
  activePlayerId,
  card,
  diceTotal = 0,
  canRollAgain = false,
}) {
  const activePlayer = players.find((p) => p.id === activePlayerId);
  if (!activePlayer || !card) {
    return {
      players,
      decks,
      pendingTransaction: null,
      logs: [],
      canRollAgain,
      resetDoubles: false,
      phase: canRollAgain ? 'TURN_START' : 'TURN_COMPLETION',
    };
  }

  let updatedPlayers = players;
  let updatedDecks = decks;
  const logs = [];
  const deferredDebts = [];
  const { actionType, params = {} } = card;

  switch (actionType) {
    case 'RECEIVE': {
      updatedPlayers = creditPlayer(updatedPlayers, activePlayer.id, params.amount);
      logs.push(
        createLogEntry({
          category: LOG_CATEGORIES.CARD,
          playerId: activePlayer.id,
          message: `[${card.title}] ${activePlayer.name} menerima ${formatCurrency(params.amount)} dari Bank.`,
        })
      );
      break;
    }

    case 'PAY': {
      updatedPlayers = debitPlayerToBank(updatedPlayers, activePlayer.id, params.amount);
      logs.push(
        createLogEntry({
          category: LOG_CATEGORIES.CARD,
          playerId: activePlayer.id,
          message: `[${card.title}] ${activePlayer.name} membayar ${formatCurrency(params.amount)} ke Bank.`,
        })
      );
      break;
    }

    case 'RECEIVE_FROM_ALL': {
      const others = updatedPlayers.filter(
        (p) => !p.bankrupt && p.id !== activePlayer.id
      );
      for (const other of others) {
        if (other.balance >= params.amount) {
          updatedPlayers = transferBetweenPlayers(
            updatedPlayers,
            other.id,
            activePlayer.id,
            params.amount
          );
        } else {
          // Bug 1 & 2: Jangan kreditkan ke pemain aktif sebelum debitur melunasi/bangkrut; simpan creditorId tiap debitur
          updatedPlayers = debitPlayerToBank(updatedPlayers, other.id, params.amount);
          deferredDebts.push({
            debtorId: other.id,
            creditorId: activePlayer.id,
            owedAmount: params.amount,
          });
        }
      }
      const totalReceived = others.length * params.amount;
      logs.push(
        createLogEntry({
          category: LOG_CATEGORIES.CARD,
          playerId: activePlayer.id,
          message: `[${card.title}] ${activePlayer.name} menagih ${formatCurrency(params.amount)} dari ${others.length} pemain lain (total ${formatCurrency(totalReceived)}).`,
        })
      );
      break;
    }

    case 'PAY_TO_ALL': {
      const others = updatedPlayers.filter(
        (p) => !p.bankrupt && p.id !== activePlayer.id
      );
      const totalPaid = others.length * params.amount;
      if (activePlayer.balance >= totalPaid) {
        for (const other of others) {
          updatedPlayers = transferBetweenPlayers(
            updatedPlayers,
            activePlayer.id,
            other.id,
            params.amount
          );
        }
      } else {
        // Opsi A: Tahan pengkreditan ke pemain lain sampai debitur melikuidasi atau bangkrut
        updatedPlayers = debitPlayerToBank(updatedPlayers, activePlayer.id, totalPaid);
        deferredDebts.push({
          debtorId: activePlayer.id,
          creditorId: null,
          creditorIds: others.map((o) => o.id),
          perCreditorAmount: params.amount,
          owedAmount: totalPaid,
        });
      }
      logs.push(
        createLogEntry({
          category: LOG_CATEGORIES.CARD,
          playerId: activePlayer.id,
          message: `[${card.title}] ${activePlayer.name} membayar ${formatCurrency(params.amount)} ke ${others.length} pemain lain (total ${formatCurrency(totalPaid)}).`,
        })
      );
      break;
    }

    case 'MOVE_TO': {
      const { targetIndex, passStartBonus, directBonus = 0 } = params;
      let bonus = 0;
      if (targetIndex === 0) {
        bonus = directBonus || GAME_CONFIG.startSalary;
      } else if (passStartBonus && targetIndex < activePlayer.position) {
        bonus = GAME_CONFIG.startSalary;
      }

      updatedPlayers = updatedPlayers.map((p) =>
        p.id === activePlayer.id
          ? {
              ...p,
              position: targetIndex,
              balance: p.balance + bonus,
              lapsCompleted: p.lapsCompleted + (bonus > 0 ? 1 : 0),
            }
          : p
      );

      const destTile = BOARD_DATA[targetIndex];
      logs.push(
        createLogEntry({
          category: LOG_CATEGORIES.CARD,
          playerId: activePlayer.id,
          message: `[${card.title}] ${activePlayer.name} berpindah ke #${targetIndex} ${destTile.name}${
            bonus > 0 ? ` (+${formatCurrency(bonus)} bonus MULAI)` : ''
          }.`,
        })
      );

      const res = resolveLandedTile({
        players: updatedPlayers,
        properties,
        decks: updatedDecks,
        activePlayerId: activePlayer.id,
        tile: destTile,
        diceTotal,
        canRollAgain,
      });

      return {
        players: res.players,
        decks: res.decks ?? updatedDecks,
        pendingTransaction: res.pendingTransaction,
        deferredDebts: res.deferredDebts ?? [],
        logs: [...res.logs, ...logs],
        canRollAgain: res.canRollAgain,
        resetDoubles: res.resetDoubles,
        phase: res.phase,
      };
    }

    case 'MOVE_RELATIVE': {
      const move = calculateRelativeMove(activePlayer.position, params.steps);
      const destTile = BOARD_DATA[move.newIndex];

      updatedPlayers = updatedPlayers.map((p) =>
        p.id === activePlayer.id
          ? {
              ...p,
              position: move.newIndex,
              balance: p.balance + move.startBonusEarned,
              lapsCompleted: p.lapsCompleted + (move.startBonusEarned > 0 ? 1 : 0),
            }
          : p
      );

      logs.push(
        createLogEntry({
          category: LOG_CATEGORIES.CARD,
          playerId: activePlayer.id,
          message: `[${card.title}] ${activePlayer.name} ${
            params.steps >= 0 ? `maju ${params.steps}` : `mundur ${Math.abs(params.steps)}`
          } langkah ke #${move.newIndex} ${destTile.name}${
            move.startBonusEarned > 0
              ? ` (+${formatCurrency(move.startBonusEarned)} bonus MULAI)`
              : ''
          }.`,
        })
      );

      const res = resolveLandedTile({
        players: updatedPlayers,
        properties,
        decks: updatedDecks,
        activePlayerId: activePlayer.id,
        tile: destTile,
        diceTotal,
        canRollAgain,
      });

      return {
        players: res.players,
        decks: res.decks ?? updatedDecks,
        pendingTransaction: res.pendingTransaction,
        deferredDebts: res.deferredDebts ?? [],
        logs: [...res.logs, ...logs],
        canRollAgain: res.canRollAgain,
        resetDoubles: res.resetDoubles,
        phase: res.phase,
      };
    }

    case 'MOVE_NEAREST': {
      const { targetIndex, passedStart } = findNearestTileIndex(
        activePlayer.position,
        params.targetType
      );
      const bonus = passedStart ? GAME_CONFIG.startSalary : 0;
      const destTile = BOARD_DATA[targetIndex];

      updatedPlayers = updatedPlayers.map((p) =>
        p.id === activePlayer.id
          ? {
              ...p,
              position: targetIndex,
              balance: p.balance + bonus,
              lapsCompleted: p.lapsCompleted + (bonus > 0 ? 1 : 0),
            }
          : p
      );

      logs.push(
        createLogEntry({
          category: LOG_CATEGORIES.CARD,
          playerId: activePlayer.id,
          message: `[${card.title}] ${activePlayer.name} menuju fasilitas terdekat: #${targetIndex} ${destTile.name}${
            bonus > 0 ? ` (+${formatCurrency(bonus)} bonus MULAI)` : ''
          }.`,
        })
      );

      const res = resolveLandedTile({
        players: updatedPlayers,
        properties,
        decks: updatedDecks,
        activePlayerId: activePlayer.id,
        tile: destTile,
        diceTotal,
        rentMultiplier: params.rentMultiplier ?? 1,
        canRollAgain,
      });

      return {
        players: res.players,
        decks: res.decks ?? updatedDecks,
        pendingTransaction: res.pendingTransaction,
        deferredDebts: res.deferredDebts ?? [],
        logs: [...res.logs, ...logs],
        canRollAgain: res.canRollAgain,
        resetDoubles: res.resetDoubles,
        phase: res.phase,
      };
    }

    case 'GO_TO_JAIL': {
      updatedPlayers = updatedPlayers.map((p) =>
        p.id === activePlayer.id ? sendPlayerToJail(p) : p
      );
      logs.push(
        createLogEntry({
          category: LOG_CATEGORIES.JAIL,
          playerId: activePlayer.id,
          message: `[${card.title}] ${activePlayer.name} langsung masuk Penjara (#10) tanpa bonus MULAI!`,
        })
      );
      return {
        players: updatedPlayers,
        decks: updatedDecks,
        pendingTransaction: null,
        logs,
        canRollAgain: false,
        resetDoubles: true,
        phase: 'TURN_COMPLETION',
      };
    }

    case 'GET_OUT_OF_JAIL': {
      const cardRecord = { cardId: card.id, deck: card.deck };
      updatedPlayers = updatedPlayers.map((p) =>
        p.id === activePlayer.id
          ? {
              ...p,
              getOutOfJailCards: Array.isArray(p.getOutOfJailCards)
                ? [...p.getOutOfJailCards, cardRecord]
                : [cardRecord],
            }
          : p
      );
      logs.push(
        createLogEntry({
          category: LOG_CATEGORIES.CARD,
          playerId: activePlayer.id,
          message: `[${card.title}] ${activePlayer.name} menyimpan kartu Bebas Penjara.`,
        })
      );
      break;
    }

    case 'REPAIR': {
      const { houses, hotels } = countPlayerBuildings(properties, activePlayer.id);
      const totalCost =
        houses * (params.perHouse ?? 0) + hotels * (params.perHotel ?? 0);
      if (totalCost > 0) {
        updatedPlayers = debitPlayerToBank(updatedPlayers, activePlayer.id, totalCost);
      }
      logs.push(
        createLogEntry({
          category: LOG_CATEGORIES.CARD,
          playerId: activePlayer.id,
          message:
            totalCost > 0
              ? `[${card.title}] ${activePlayer.name} membayar perbaikan ${formatCurrency(totalCost)} (${houses} rumah, ${hotels} hotel).`
              : `[${card.title}] ${activePlayer.name} belum memiliki bangunan — biaya perbaikan Rp0.`,
        })
      );
      break;
    }

    default:
      break;
  }

  return {
    players: updatedPlayers,
    decks: updatedDecks,
    pendingTransaction: null,
    deferredDebts,
    logs,
    canRollAgain,
    resetDoubles: false,
    phase: canRollAgain ? 'TURN_START' : 'TURN_COMPLETION',
  };
}
