import { GAME_CONFIG } from '../data/gameConfig.js';
import { createLogEntry, LOG_CATEGORIES } from '../state/gameHistory.js';
import { formatCurrency } from '../utils/formatCurrency.js';
import {
  creditPlayer,
  debitPlayerToBank,
  transferBetweenPlayers,
} from './economyManagement.js';
import { sendPlayerToJail } from './jailManagement.js';
import {
  calculateRent,
  getPropertyState,
  isPurchasableTile,
} from './propertyManagement.js';

/**
 * Modul resolusi petak saat pion berhenti di suatu petak (index 0–59).
 * Acuan: GAME_RULES.md Bagian 4, 5, 7 & ARCHITECTURE.md Bagian 8.3
 */

export function evaluateStockMarketInvestment(diceTotal) {
  const tier = GAME_CONFIG.stockMarket.investmentTiers.find(
    (t) => diceTotal >= t.minDice && diceTotal <= t.maxDice
  );
  return (
    tier ?? {
      minDice: 6,
      maxDice: 8,
      delta: GAME_CONFIG.stockMarket.safeDividend,
      label: 'Stabil Untung',
    }
  );
}

/**
 * Memproses efek petak tujuan dan mengembalikan pembaruan state yang konsisten.
 */
export function resolveLandedTile({
  players,
  properties,
  activePlayerId,
  tile,
  diceTotal = 0,
  rentMultiplier = 1,
  canRollAgain = false,
}) {
  const activePlayer = players.find((p) => p.id === activePlayerId);
  const logs = [];
  const deferredDebts = [];
  let updatedPlayers = players;
  let pendingTransaction = null;
  let nextCanRollAgain = canRollAgain;
  let nextDoublesReset = false;

  if (!activePlayer || !tile) {
    return {
      players: updatedPlayers,
      pendingTransaction,
      deferredDebts,
      logs,
      canRollAgain: nextCanRollAgain,
      resetDoubles: nextDoublesReset,
      phase: nextCanRollAgain ? 'TURN_START' : 'TURN_COMPLETION',
    };
  }

  // 1. Properti Kota, Stasiun, & Utilitas
  if (isPurchasableTile(tile)) {
    const propState = getPropertyState(properties, tile.index);

    if (!propState || !propState.ownerId) {
      pendingTransaction = {
        type: 'BUY_PROPERTY',
        tileIndex: tile.index,
        price: tile.price,
        playerId: activePlayer.id,
      };
      return {
        players: updatedPlayers,
        pendingTransaction,
        logs,
        canRollAgain: nextCanRollAgain,
        resetDoubles: false,
        phase: 'PROPERTY_DECISION',
      };
    }

    if (propState.ownerId === activePlayer.id) {
      logs.push(
        createLogEntry({
          category: LOG_CATEGORIES.PROPERTY,
          playerId: activePlayer.id,
          message: `${activePlayer.name} berhenti di aset miliknya sendiri (${tile.name}).`,
        })
      );
    } else if (propState.mortgaged) {
      logs.push(
        createLogEntry({
          category: LOG_CATEGORIES.RENT,
          playerId: activePlayer.id,
          message: `${tile.name} sedang dihipotek — ${activePlayer.name} bebas biaya sewa.`,
        })
      );
    } else {
      const owner = players.find((p) => p.id === propState.ownerId);
      const rent = calculateRent(tile, properties, diceTotal, rentMultiplier);
      if (owner && !owner.bankrupt && rent > 0) {
        if (activePlayer.balance >= rent) {
          updatedPlayers = transferBetweenPlayers(
            updatedPlayers,
            activePlayer.id,
            owner.id,
            rent
          );
        } else {
          // Bug 2: Jangan kreditkan ke pemilik dulu jika saldo pembayar kurang (tunggu likuidasi/bangkrut)
          updatedPlayers = debitPlayerToBank(updatedPlayers, activePlayer.id, rent);
          deferredDebts.push({
            debtorId: activePlayer.id,
            creditorId: owner.id,
            owedAmount: rent,
          });
        }
        logs.push(
          createLogEntry({
            category: LOG_CATEGORIES.RENT,
            playerId: activePlayer.id,
            message: `${activePlayer.name} membayar sewa ${formatCurrency(rent)} kepada ${owner.name} untuk ${tile.name}.`,
            details: {
              fromPlayerId: activePlayer.id,
              toPlayerId: owner.id,
              amount: rent,
              tileIndex: tile.index,
            },
          })
        );
      }
    }
  }

  // 2. Petak Pajak Tetap (Index 4, 27, 54)
  else if (tile.type === 'tax') {
    const taxAmount = tile.taxAmount ?? 0;
    if (taxAmount > 0) {
      updatedPlayers = debitPlayerToBank(updatedPlayers, activePlayer.id, taxAmount);
      logs.push(
        createLogEntry({
          category: LOG_CATEGORIES.TAX,
          playerId: activePlayer.id,
          message: `${activePlayer.name} membayar ${tile.name} sebesar ${formatCurrency(taxAmount)} ke Bank.`,
          details: { amount: taxAmount, tileIndex: tile.index },
        })
      );
    }
  }

  // 3. Enam Petak Sudut (Corner Tiles)
  else if (tile.type === 'corner') {
    switch (tile.cornerType) {
      case 'start':
        // Bonus MULAI sudah diproses tepat 1x oleh movementRules
        break;

      case 'jail':
        logs.push(
          createLogEntry({
            category: LOG_CATEGORIES.JAIL,
            playerId: activePlayer.id,
            message: `${activePlayer.name} hanya lewat di Penjara (Just Visiting).`,
          })
        );
        break;

      case 'free_parking':
        logs.push(
          createLogEntry({
            category: LOG_CATEGORIES.MOVEMENT,
            playerId: activePlayer.id,
            message: `${activePlayer.name} beristirahat di Parkir Bebas (Area Aman).`,
          })
        );
        break;

      case 'terminal_mudik': {
        const bonus = GAME_CONFIG.terminalMudikBonus;
        updatedPlayers = creditPlayer(updatedPlayers, activePlayer.id, bonus);
        logs.push(
          createLogEntry({
            category: LOG_CATEGORIES.MOVEMENT,
            playerId: activePlayer.id,
            message: `${activePlayer.name} berhenti di Terminal Mudik / Bonus Tol dan menerima ${formatCurrency(bonus)}!`,
            details: { bonus, tileIndex: tile.index },
          })
        );
        break;
      }

      case 'go_to_jail': {
        updatedPlayers = updatedPlayers.map((p) =>
          p.id === activePlayer.id ? sendPlayerToJail(p) : p
        );
        nextCanRollAgain = false;
        nextDoublesReset = true;
        logs.push(
          createLogEntry({
            category: LOG_CATEGORIES.JAIL,
            playerId: activePlayer.id,
            message: `${activePlayer.name} mendarat di Masuk Penjara (#40) — langsung menuju Penjara (#10) tanpa bonus MULAI!`,
            details: { reason: 'GO_TO_JAIL_TILE' },
          })
        );
        break;
      }

      case 'stock_market': {
        pendingTransaction = {
          type: 'STOCK_MARKET',
          tileIndex: tile.index,
          playerId: activePlayer.id,
        };
        return {
          players: updatedPlayers,
          pendingTransaction,
          logs,
          canRollAgain: nextCanRollAgain,
          resetDoubles: false,
          phase: 'STOCK_MARKET_DECISION',
        };
      }

      default:
        break;
    }
  }

  // 4. Dana Umum & Kesempatan (Fase 4)
  else if (tile.type === 'community_chest' || tile.type === 'chance') {
    pendingTransaction = {
      type: 'DRAW_CARD',
      deck: tile.type,
      tileIndex: tile.index,
      playerId: activePlayer.id,
    };
    return {
      players: updatedPlayers,
      pendingTransaction,
      logs,
      canRollAgain: nextCanRollAgain,
      resetDoubles: false,
      phase: 'CARD_RESOLUTION',
    };
  }

  return {
    players: updatedPlayers,
    pendingTransaction,
    deferredDebts,
    logs,
    canRollAgain: nextCanRollAgain,
    resetDoubles: nextDoublesReset,
    phase: nextCanRollAgain ? 'TURN_START' : 'TURN_COMPLETION',
  };
}
