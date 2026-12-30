import { BOARD_DATA } from '../data/boardData.js';
import { GAME_CONFIG } from '../data/gameConfig.js';
import { executeBankruptcy } from '../game/bankruptcyManagement.js';
import {
  canBuildOnProperty,
  canSellBuildingOnProperty,
} from '../game/buildingManagement.js';
import {
  applyCardEffect,
  drawCardFromDeck,
  returnJailCardToDeck,
} from '../game/cardManagement.js';
import {
  creditPlayer,
  debitPlayerToBank,
  hasSufficientFunds,
} from '../game/economyManagement.js';
import {
  canPayJailFine,
  canUseJailCard,
  evaluateJailDiceRoll,
  releasePlayerFromJail,
  sendPlayerToJail,
} from '../game/jailManagement.js';
import {
  canMortgageProperty,
  canRedeemProperty,
} from '../game/mortgageManagement.js';
import { calculateForwardMove, rollTwoDice } from '../game/movementRules.js';
import { isPurchasableTile } from '../game/propertyManagement.js';
import {
  evaluateStockMarketInvestment,
  resolveLandedTile,
} from '../game/tileResolution.js';
import {
  canPlayerEndTurn,
  canPlayerRoll,
  getActivePlayer,
  getNextActivePlayerIndex,
} from '../game/turnManagement.js';
import { checkWinCondition } from '../game/winCondition.js';
import { formatCurrency } from '../utils/formatCurrency.js';
import { appendLogs, createLogEntry, LOG_CATEGORIES } from './gameHistory.js';
import { createInitialGameState, createSetupState, GAME_PHASES } from './gameState.js';

export const GAME_ACTIONS = Object.freeze({
  START_GAME: 'START_GAME',
  ROLL_DICE: 'ROLL_DICE',
  BUY_PROPERTY: 'BUY_PROPERTY',
  SKIP_PROPERTY: 'SKIP_PROPERTY',
  AUCTION_BID: 'AUCTION_BID',
  AUCTION_PASS: 'AUCTION_PASS',
  RESOLVE_STOCK_MARKET: 'RESOLVE_STOCK_MARKET',
  RESOLVE_CARD: 'RESOLVE_CARD',
  JAIL_PAY_FINE: 'JAIL_PAY_FINE',
  JAIL_USE_CARD: 'JAIL_USE_CARD',
  JAIL_ROLL_DOUBLES: 'JAIL_ROLL_DOUBLES',
  BUILD_HOUSE: 'BUILD_HOUSE',
  SELL_BUILDING: 'SELL_BUILDING',
  MORTGAGE_PROPERTY: 'MORTGAGE_PROPERTY',
  REDEEM_PROPERTY: 'REDEEM_PROPERTY',
  RESOLVE_INSOLVENCY: 'RESOLVE_INSOLVENCY',
  DECLARE_BANKRUPTCY: 'DECLARE_BANKRUPTCY',
  END_TURN: 'END_TURN',
  RESET_TO_SETUP: 'RESET_TO_SETUP',
  CLEAR_ERROR: 'CLEAR_ERROR',
});

function materializeCardDraw(decks, pendingTransaction) {
  if (pendingTransaction?.type !== 'DRAW_CARD') {
    return { decks, pendingTransaction };
  }
  const { card, decks: nextDecks } = drawCardFromDeck(decks, pendingTransaction.deck);
  if (!card) {
    return { decks: nextDecks, pendingTransaction: null };
  }
  return {
    decks: nextDecks,
    pendingTransaction: {
      type: 'CARD_EFFECT',
      card,
      deck: pendingTransaction.deck,
      tileIndex: pendingTransaction.tileIndex,
      playerId: pendingTransaction.playerId,
    },
  };
}

/**
 * Jika ada pemain aktif dengan saldo < 0, alihkan ke fase BANKRUPTCY_RESOLUTION
 * agar pemain diberi kesempatan menjual bangunan / hipotek sebelum bangkrut.
 */
function guardInsolvency(state, creditorId = null) {
  if (state.phase === GAME_PHASES.GAME_OVER) return state;
  const insolvent = state.players.find((p) => !p.bankrupt && p.balance < 0);
  if (!insolvent) return state;

  return {
    ...state,
    phase: GAME_PHASES.BANKRUPTCY_RESOLUTION,
    pendingTransaction: {
      type: 'BANKRUPTCY',
      debtorId: insolvent.id,
      creditorId: creditorId && creditorId !== insolvent.id ? creditorId : null,
      resumePhase: state.canRollAgain ? GAME_PHASES.TURN_START : GAME_PHASES.TURN_COMPLETION,
    },
    history: appendLogs(
      state.history,
      createLogEntry({
        category: LOG_CATEGORIES.BANKRUPTCY,
        playerId: insolvent.id,
        message: `${insolvent.name} kekurangan dana (${formatCurrency(insolvent.balance)})! Jual bangunan atau gadai aset untuk menyelamatkan diri, atau nyatakan bangkrut.`,
      })
    ),
  };
}

function finalizeAuctionWinner(state, tx) {
  const tile = BOARD_DATA[tx.tileIndex];
  const nextPhase = state.canRollAgain ? GAME_PHASES.TURN_START : GAME_PHASES.TURN_COMPLETION;

  if (!tx.highestBidderId || tx.currentBid <= 0) {
    return {
      ...state,
      pendingTransaction: null,
      phase: nextPhase,
      history: appendLogs(
        state.history,
        createLogEntry({
          category: LOG_CATEGORIES.PROPERTY,
          message: `Lelang ${tile.name} berakhir tanpa penawar. Properti tetap milik Bank.`,
        })
      ),
      error: null,
    };
  }

  const winner = state.players.find((p) => p.id === tx.highestBidderId);
  if (!winner || winner.balance < tx.currentBid) {
    return {
      ...state,
      pendingTransaction: null,
      phase: nextPhase,
      error: 'Penawar tertinggi tidak memiliki saldo cukup. Properti tetap milik Bank.',
    };
  }

  const updatedPlayers = state.players.map((p) =>
    p.id === winner.id
      ? {
          ...p,
          balance: p.balance - tx.currentBid,
          properties: [...p.properties, tile.index],
        }
      : p
  );

  const updatedProperties = {
    ...state.properties,
    [tile.index]: {
      ownerId: winner.id,
      houses: 0,
      mortgaged: false,
    },
  };

  return {
    ...state,
    players: updatedPlayers,
    properties: updatedProperties,
    pendingTransaction: null,
    phase: nextPhase,
    history: appendLogs(
      state.history,
      createLogEntry({
        category: LOG_CATEGORIES.PROPERTY,
        playerId: winner.id,
        message: `${winner.name} memenangkan lelang ${tile.name} seharga ${formatCurrency(tx.currentBid)}!`,
        details: { tileIndex: tile.index, price: tx.currentBid, auction: true },
      })
    ),
    error: null,
  };
}

export function gameReducer(state, action) {
  // Kunci seluruh aksi permainan setelah GAME_OVER (kecuali RESET_TO_SETUP / CLEAR_ERROR)
  if (
    state.phase === GAME_PHASES.GAME_OVER &&
    action.type !== GAME_ACTIONS.RESET_TO_SETUP &&
    action.type !== GAME_ACTIONS.CLEAR_ERROR
  ) {
    return {
      ...state,
      error: 'Permainan sudah berakhir. Mulai permainan baru untuk bermain lagi.',
    };
  }

  switch (action.type) {
    case GAME_ACTIONS.START_GAME: {
      try {
        return createInitialGameState(action.payload.players, action.payload.options);
      } catch (err) {
        return {
          ...state,
          error: err.message,
        };
      }
    }

    case GAME_ACTIONS.ROLL_DICE: {
      if (!canPlayerRoll(state)) {
        return {
          ...state,
          error: 'Belum dapat melempar dadu pada fase permainan saat ini.',
        };
      }

      const activePlayer = getActivePlayer(state);
      if (activePlayer.inJail) {
        return {
          ...state,
          error: 'Pemain sedang di Penjara. Pilih aksi keluar Penjara terlebih dahulu.',
        };
      }

      const dice = action.payload?.dice ?? rollTwoDice();
      const newLogs = [];

      newLogs.push(
        createLogEntry({
          category: LOG_CATEGORIES.DICE,
          playerId: activePlayer.id,
          message: `${activePlayer.name} melempar dadu: ${dice.die1} + ${dice.die2} = ${dice.total}${
            dice.isDouble ? ' (DOUBLE!)' : ''
          }.`,
          details: dice,
        })
      );

      const nextDoublesCount = dice.isDouble ? state.doublesCount + 1 : 0;
      if (dice.isDouble && nextDoublesCount >= GAME_CONFIG.maxDoublesBeforeJail) {
        const updatedPlayers = state.players.map((p, idx) =>
          idx === state.currentPlayerIndex ? sendPlayerToJail(p) : p
        );

        newLogs.unshift(
          createLogEntry({
            category: LOG_CATEGORIES.JAIL,
            playerId: activePlayer.id,
            message: `${activePlayer.name} mendapat DOUBLE 3× berturut-turut! Langsung masuk Penjara (#10) tanpa bonus MULAI.`,
            details: { reason: 'THREE_DOUBLES', fromIndex: activePlayer.position, toIndex: 10 },
          })
        );

        return {
          ...state,
          players: updatedPlayers,
          lastDice: dice,
          doublesCount: 0,
          hasRolled: true,
          canRollAgain: false,
          pendingTransaction: null,
          phase: GAME_PHASES.TURN_COMPLETION,
          history: appendLogs(state.history, newLogs),
          error: null,
        };
      }

      const move = calculateForwardMove(activePlayer.position, dice.total);
      const targetTile = BOARD_DATA[move.newIndex];

      let updatedPlayers = state.players.map((p, idx) =>
        idx === state.currentPlayerIndex
          ? {
              ...p,
              position: move.newIndex,
              balance: p.balance + move.startBonusEarned,
              lapsCompleted: p.lapsCompleted + (move.startBonusEarned > 0 ? 1 : 0),
            }
          : p
      );

      newLogs.unshift(
        createLogEntry({
          category: LOG_CATEGORIES.MOVEMENT,
          playerId: activePlayer.id,
          message: `${activePlayer.name} melangkah ${dice.total} petak ke #${move.newIndex} ${targetTile.name}.`,
          details: move,
        })
      );

      if (move.startBonusEarned > 0) {
        newLogs.unshift(
          createLogEntry({
            category: LOG_CATEGORIES.MOVEMENT,
            playerId: activePlayer.id,
            message: `${activePlayer.name} ${
              move.landedOnStart ? 'berhenti di' : 'melewati'
            } MULAI (#0) dan menerima gaji ${formatCurrency(move.startBonusEarned)}!`,
            details: { bonus: move.startBonusEarned },
          })
        );
      }

      const resolution = resolveLandedTile({
        players: updatedPlayers,
        properties: state.properties,
        activePlayerId: activePlayer.id,
        tile: targetTile,
        diceTotal: dice.total,
        canRollAgain: dice.isDouble,
      });

      updatedPlayers = resolution.players;
      const drawn = materializeCardDraw(state.decks, resolution.pendingTransaction);
      const resolutionLogs = [...resolution.logs].reverse();
      const combinedLogs = [...resolutionLogs, ...newLogs];

      if (resolution.canRollAgain && !drawn.pendingTransaction) {
        combinedLogs.unshift(
          createLogEntry({
            category: LOG_CATEGORIES.DICE,
            playerId: activePlayer.id,
            message: `${activePlayer.name} berhak melempar dadu ulang (Double ke-${nextDoublesCount}).`,
          })
        );
      }

      const rentCreditorId = state.properties[targetTile.index]?.ownerId ?? null;
      const nextState = {
        ...state,
        players: updatedPlayers,
        decks: drawn.decks,
        lastDice: dice,
        doublesCount: resolution.resetDoubles ? 0 : nextDoublesCount,
        hasRolled: true,
        canRollAgain: resolution.canRollAgain,
        pendingTransaction: drawn.pendingTransaction,
        phase: drawn.pendingTransaction
          ? resolution.phase
          : resolution.canRollAgain
            ? GAME_PHASES.TURN_START
            : GAME_PHASES.TURN_COMPLETION,
        history: appendLogs(state.history, combinedLogs),
        error: null,
      };

      return guardInsolvency(nextState, rentCreditorId);
    }

    case GAME_ACTIONS.BUY_PROPERTY: {
      const tx = state.pendingTransaction;
      const activePlayer = getActivePlayer(state);
      if (!tx || tx.type !== 'BUY_PROPERTY' || !activePlayer || tx.playerId !== activePlayer.id) {
        return { ...state, error: 'Tidak ada transaksi pembelian properti yang aktif.' };
      }

      const tile = BOARD_DATA[tx.tileIndex];
      if (!tile || !isPurchasableTile(tile)) {
        return { ...state, error: 'Petak ini tidak dapat dibeli.' };
      }
      if (state.properties[tile.index]?.ownerId) {
        return { ...state, error: `${tile.name} sudah dimiliki pemain lain.` };
      }
      if (!hasSufficientFunds(activePlayer, tile.price)) {
        return {
          ...state,
          error: `Saldo ${activePlayer.name} tidak cukup untuk membeli ${tile.name} (${formatCurrency(tile.price)}).`,
        };
      }

      const updatedPlayers = state.players.map((p) =>
        p.id === activePlayer.id
          ? {
              ...p,
              balance: p.balance - tile.price,
              properties: [...p.properties, tile.index],
            }
          : p
      );

      const updatedProperties = {
        ...state.properties,
        [tile.index]: {
          ownerId: activePlayer.id,
          houses: 0,
          mortgaged: false,
        },
      };

      const buyLog = createLogEntry({
        category: LOG_CATEGORIES.PROPERTY,
        playerId: activePlayer.id,
        message: `${activePlayer.name} membeli ${tile.name} seharga ${formatCurrency(tile.price)}.`,
        details: { tileIndex: tile.index, price: tile.price },
      });

      const logs = [buyLog];
      if (state.canRollAgain) {
        logs.unshift(
          createLogEntry({
            category: LOG_CATEGORIES.DICE,
            playerId: activePlayer.id,
            message: `${activePlayer.name} berhak melempar dadu ulang (Double ke-${state.doublesCount}).`,
          })
        );
      }

      return {
        ...state,
        players: updatedPlayers,
        properties: updatedProperties,
        pendingTransaction: null,
        phase: state.canRollAgain ? GAME_PHASES.TURN_START : GAME_PHASES.TURN_COMPLETION,
        history: appendLogs(state.history, logs),
        error: null,
      };
    }

    case GAME_ACTIONS.SKIP_PROPERTY: {
      const tx = state.pendingTransaction;
      const activePlayer = getActivePlayer(state);
      if (!tx || tx.type !== 'BUY_PROPERTY' || !activePlayer || tx.playerId !== activePlayer.id) {
        return { ...state, error: 'Tidak ada penawaran properti yang dapat dilewati.' };
      }

      const tile = BOARD_DATA[tx.tileIndex];

      // Mode Lelang (opsional, sesuai GAME_RULES.md 4.2)
      if (state.config?.enableAuction) {
        const eligibleBidders = state.players
          .filter((p) => !p.bankrupt && p.id !== activePlayer.id)
          .map((p) => p.id);

        if (eligibleBidders.length > 0) {
          const startingBid = Math.round(tile.price * GAME_CONFIG.auctionStartRate);
          return {
            ...state,
            phase: GAME_PHASES.AUCTION,
            pendingTransaction: {
              type: 'AUCTION',
              tileIndex: tile.index,
              startingBid,
              currentBid: 0,
              highestBidderId: null,
              bidderIds: eligibleBidders,
              currentBidderIdx: 0,
            },
            history: appendLogs(
              state.history,
              createLogEntry({
                category: LOG_CATEGORIES.PROPERTY,
                playerId: activePlayer.id,
                message: `${activePlayer.name} melewati ${tile.name}. Lelang dimulai dari ${formatCurrency(startingBid)}!`,
              })
            ),
            error: null,
          };
        }
      }

      const skipLog = createLogEntry({
        category: LOG_CATEGORIES.PROPERTY,
        playerId: activePlayer.id,
        message: `${activePlayer.name} memilih melewati pembelian ${tile?.name ?? `petak #${tx.tileIndex}`}.`,
      });

      return {
        ...state,
        pendingTransaction: null,
        phase: state.canRollAgain ? GAME_PHASES.TURN_START : GAME_PHASES.TURN_COMPLETION,
        history: appendLogs(state.history, skipLog),
        error: null,
      };
    }

    case GAME_ACTIONS.AUCTION_BID: {
      const tx = state.pendingTransaction;
      if (!tx || tx.type !== 'AUCTION') {
        return { ...state, error: 'Tidak ada lelang yang aktif.' };
      }

      const bidderId = tx.bidderIds[tx.currentBidderIdx];
      const bidder = state.players.find((p) => p.id === bidderId);
      const bidAmount = Number(action.payload?.amount ?? 0);
      const minRequired = tx.currentBid === 0 ? tx.startingBid : tx.currentBid + 50_000;

      if (!bidder || bidAmount < minRequired || bidder.balance < bidAmount) {
        return {
          ...state,
          error: `Tawaran minimal ${formatCurrency(minRequired)} dan saldo harus mencukupi.`,
        };
      }

      const updatedTx = {
        ...tx,
        currentBid: bidAmount,
        highestBidderId: bidder.id,
        currentBidderIdx: (tx.currentBidderIdx + 1) % tx.bidderIds.length,
      };

      // Jika hanya ada 1 peserta lelang yang tersisa, langsung menang
      if (updatedTx.bidderIds.length === 1) {
        return finalizeAuctionWinner(state, updatedTx);
      }

      const tile = BOARD_DATA[tx.tileIndex];
      return {
        ...state,
        pendingTransaction: updatedTx,
        history: appendLogs(
          state.history,
          createLogEntry({
            category: LOG_CATEGORIES.PROPERTY,
            playerId: bidder.id,
            message: `[Lelang ${tile.name}] ${bidder.name} menawar ${formatCurrency(bidAmount)}.`,
          })
        ),
        error: null,
      };
    }

    case GAME_ACTIONS.AUCTION_PASS: {
      const tx = state.pendingTransaction;
      if (!tx || tx.type !== 'AUCTION') {
        return { ...state, error: 'Tidak ada lelang yang aktif.' };
      }

      const passingId = tx.bidderIds[tx.currentBidderIdx];
      const remaining = tx.bidderIds.filter((id) => id !== passingId);

      if (
        remaining.length === 0 ||
        (remaining.length === 1 && tx.highestBidderId === remaining[0])
      ) {
        return finalizeAuctionWinner(state, { ...tx, bidderIds: remaining });
      }

      return {
        ...state,
        pendingTransaction: {
          ...tx,
          bidderIds: remaining,
          currentBidderIdx: tx.currentBidderIdx % remaining.length,
        },
        error: null,
      };
    }

    case GAME_ACTIONS.RESOLVE_STOCK_MARKET: {
      const tx = state.pendingTransaction;
      const activePlayer = getActivePlayer(state);
      if (!tx || tx.type !== 'STOCK_MARKET' || !activePlayer || tx.playerId !== activePlayer.id) {
        return { ...state, error: 'Tidak ada aksi Zona Pasar Saham yang aktif.' };
      }

      const choice = action.payload?.choice;
      let updatedPlayers = state.players;
      let logEntry;

      if (choice === 'SAFE') {
        const bonus = GAME_CONFIG.stockMarket.safeDividend;
        updatedPlayers = creditPlayer(updatedPlayers, activePlayer.id, bonus);
        logEntry = createLogEntry({
          category: LOG_CATEGORIES.MOVEMENT,
          playerId: activePlayer.id,
          message: `${activePlayer.name} memilih Dividen Aman di Zona Pasar Saham dan menerima ${formatCurrency(bonus)}.`,
          details: { choice: 'SAFE', delta: bonus },
        });
      } else if (choice === 'INVEST') {
        const investDice = action.payload?.dice ?? rollTwoDice();
        const tier = evaluateStockMarketInvestment(investDice.total);
        updatedPlayers =
          tier.delta >= 0
            ? creditPlayer(updatedPlayers, activePlayer.id, tier.delta)
            : debitPlayerToBank(updatedPlayers, activePlayer.id, Math.abs(tier.delta));

        logEntry = createLogEntry({
          category: LOG_CATEGORIES.MOVEMENT,
          playerId: activePlayer.id,
          message: `${activePlayer.name} berinvestasi di Pasar Saham (dadu ${investDice.die1}+${investDice.die2}=${investDice.total} • ${tier.label}): ${
            tier.delta >= 0
              ? `untung +${formatCurrency(tier.delta)}`
              : `rugi -${formatCurrency(Math.abs(tier.delta))}`
          }.`,
          details: { choice: 'INVEST', dice: investDice, delta: tier.delta, label: tier.label },
        });
      } else {
        return { ...state, error: 'Pilihan Zona Pasar Saham tidak valid.' };
      }

      const nextState = {
        ...state,
        players: updatedPlayers,
        pendingTransaction: null,
        phase: state.canRollAgain ? GAME_PHASES.TURN_START : GAME_PHASES.TURN_COMPLETION,
        history: appendLogs(state.history, logEntry),
        error: null,
      };
      return guardInsolvency(nextState, null);
    }

    case GAME_ACTIONS.RESOLVE_CARD: {
      const tx = state.pendingTransaction;
      const activePlayer = getActivePlayer(state);
      if (!tx || tx.type !== 'CARD_EFFECT' || !activePlayer || tx.playerId !== activePlayer.id) {
        return { ...state, error: 'Tidak ada efek kartu yang sedang aktif.' };
      }

      const effectResult = applyCardEffect({
        players: state.players,
        properties: state.properties,
        decks: state.decks,
        activePlayerId: activePlayer.id,
        card: tx.card,
        diceTotal: state.lastDice?.total ?? 0,
        canRollAgain: state.canRollAgain,
      });

      const chained = materializeCardDraw(effectResult.decks, effectResult.pendingTransaction);
      const effectLogs = [...effectResult.logs].reverse();

      if (effectResult.canRollAgain && !chained.pendingTransaction) {
        effectLogs.unshift(
          createLogEntry({
            category: LOG_CATEGORIES.DICE,
            playerId: activePlayer.id,
            message: `${activePlayer.name} berhak melempar dadu ulang (Double ke-${state.doublesCount}).`,
          })
        );
      }

      const movedPlayer = effectResult.players.find((p) => p.id === activePlayer.id);
      const landedOwnerId = movedPlayer
        ? state.properties[movedPlayer.position]?.ownerId ?? null
        : null;
      const creditorId =
        tx.card.actionType === 'RECEIVE_FROM_ALL' ? activePlayer.id : landedOwnerId;

      const nextState = {
        ...state,
        players: effectResult.players,
        decks: chained.decks,
        doublesCount: effectResult.resetDoubles ? 0 : state.doublesCount,
        canRollAgain: effectResult.canRollAgain,
        pendingTransaction: chained.pendingTransaction,
        phase: chained.pendingTransaction
          ? effectResult.phase
          : effectResult.canRollAgain
            ? GAME_PHASES.TURN_START
            : GAME_PHASES.TURN_COMPLETION,
        history: appendLogs(state.history, effectLogs),
        error: null,
      };
      return guardInsolvency(nextState, creditorId);
    }

    case GAME_ACTIONS.JAIL_PAY_FINE: {
      const activePlayer = getActivePlayer(state);
      if (state.phase !== GAME_PHASES.JAIL_DECISION || !activePlayer?.inJail) {
        return { ...state, error: 'Pemain tidak sedang dalam giliran Penjara.' };
      }
      if (!canPayJailFine(activePlayer)) {
        return {
          ...state,
          error: `Saldo tidak mencukupi untuk membayar denda Penjara (${formatCurrency(GAME_CONFIG.jailFine)}).`,
        };
      }

      const updatedPlayers = state.players.map((p) =>
        p.id === activePlayer.id
          ? {
              ...releasePlayerFromJail(p),
              balance: p.balance - GAME_CONFIG.jailFine,
            }
          : p
      );

      const logEntry = createLogEntry({
        category: LOG_CATEGORIES.JAIL,
        playerId: activePlayer.id,
        message: `${activePlayer.name} membayar denda ${formatCurrency(GAME_CONFIG.jailFine)} dan bebas dari Penjara! Silakan lempar dadu.`,
      });

      return {
        ...state,
        players: updatedPlayers,
        phase: GAME_PHASES.TURN_START,
        history: appendLogs(state.history, logEntry),
        error: null,
      };
    }

    case GAME_ACTIONS.JAIL_USE_CARD: {
      const activePlayer = getActivePlayer(state);
      if (state.phase !== GAME_PHASES.JAIL_DECISION || !activePlayer?.inJail) {
        return { ...state, error: 'Pemain tidak sedang dalam giliran Penjara.' };
      }
      if (!canUseJailCard(activePlayer)) {
        return { ...state, error: 'Tidak memiliki kartu Bebas Penjara.' };
      }

      const usedCardRecord = Array.isArray(activePlayer.getOutOfJailCards)
        ? activePlayer.getOutOfJailCards[0]
        : null;

      const updatedPlayers = state.players.map((p) =>
        p.id === activePlayer.id
          ? {
              ...releasePlayerFromJail(p),
              getOutOfJailCards: Array.isArray(p.getOutOfJailCards)
                ? p.getOutOfJailCards.slice(1)
                : Math.max(0, (p.getOutOfJailCards ?? 0) - 1),
            }
          : p
      );

      const updatedDecks = usedCardRecord
        ? returnJailCardToDeck(state.decks, usedCardRecord)
        : state.decks;

      const logEntry = createLogEntry({
        category: LOG_CATEGORIES.JAIL,
        playerId: activePlayer.id,
        message: `${activePlayer.name} menggunakan kartu Bebas Penjara dan keluar dari Penjara! Kartu dikembalikan ke deck asalnya.`,
      });

      return {
        ...state,
        players: updatedPlayers,
        decks: updatedDecks,
        phase: GAME_PHASES.TURN_START,
        history: appendLogs(state.history, logEntry),
        error: null,
      };
    }

    case GAME_ACTIONS.JAIL_ROLL_DOUBLES: {
      const activePlayer = getActivePlayer(state);
      if (state.phase !== GAME_PHASES.JAIL_DECISION || !activePlayer?.inJail) {
        return { ...state, error: 'Pemain tidak sedang dalam giliran Penjara.' };
      }

      const dice = action.payload?.dice ?? rollTwoDice();
      const jailEval = evaluateJailDiceRoll(activePlayer, dice);
      const logs = [
        createLogEntry({
          category: LOG_CATEGORIES.DICE,
          playerId: activePlayer.id,
          message: `${activePlayer.name} (di Penjara, percobaan ${jailEval.attemptNumber}/3) melempar ${dice.die1} + ${dice.die2} = ${dice.total}${
            dice.isDouble ? ' (DOUBLE!)' : ''
          }.`,
          details: dice,
        }),
      ];

      if (jailEval.outcome === 'STAY_IN_JAIL') {
        const updatedPlayers = state.players.map((p) =>
          p.id === activePlayer.id ? { ...p, jailTurns: jailEval.attemptNumber } : p
        );
        logs.unshift(
          createLogEntry({
            category: LOG_CATEGORIES.JAIL,
            playerId: activePlayer.id,
            message: `${activePlayer.name} gagal mendapat double dan tetap di Penjara (${jailEval.attemptNumber}/3).`,
          })
        );
        return {
          ...state,
          players: updatedPlayers,
          lastDice: dice,
          hasRolled: true,
          canRollAgain: false,
          phase: GAME_PHASES.TURN_COMPLETION,
          history: appendLogs(state.history, logs),
          error: null,
        };
      }

      const move = calculateForwardMove(activePlayer.position, dice.total);
      const targetTile = BOARD_DATA[move.newIndex];
      const fine = jailEval.mustPayFine ? GAME_CONFIG.jailFine : 0;

      let updatedPlayers = state.players.map((p) =>
        p.id === activePlayer.id
          ? {
              ...releasePlayerFromJail(p),
              position: move.newIndex,
              balance: p.balance - fine + move.startBonusEarned,
              lapsCompleted: p.lapsCompleted + (move.startBonusEarned > 0 ? 1 : 0),
            }
          : p
      );

      logs.unshift(
        createLogEntry({
          category: LOG_CATEGORIES.JAIL,
          playerId: activePlayer.id,
          message:
            jailEval.outcome === 'RELEASED_BY_DOUBLE'
              ? `${activePlayer.name} berhasil mendapat DOUBLE dan bebas dari Penjara! Melangkah ke #${move.newIndex} ${targetTile.name}.`
              : `${activePlayer.name} gagal pada percobaan ke-3, wajib membayar ${formatCurrency(fine)}, lalu bebas menuju #${move.newIndex} ${targetTile.name}.`,
        })
      );

      const resolution = resolveLandedTile({
        players: updatedPlayers,
        properties: state.properties,
        activePlayerId: activePlayer.id,
        tile: targetTile,
        diceTotal: dice.total,
        canRollAgain: false,
      });

      updatedPlayers = resolution.players;
      const drawn = materializeCardDraw(state.decks, resolution.pendingTransaction);
      const combinedLogs = [...[...resolution.logs].reverse(), ...logs];

      const nextState = {
        ...state,
        players: updatedPlayers,
        decks: drawn.decks,
        lastDice: dice,
        doublesCount: 0,
        hasRolled: true,
        canRollAgain: false,
        pendingTransaction: drawn.pendingTransaction,
        phase: drawn.pendingTransaction ? resolution.phase : GAME_PHASES.TURN_COMPLETION,
        history: appendLogs(state.history, combinedLogs),
        error: null,
      };
      return guardInsolvency(nextState, state.properties[targetTile.index]?.ownerId ?? null);
    }

    // =========================================================================
    // FASE 5: BANGUNAN, HIPOTEK, & KEBANGKRUTAN
    // =========================================================================
    case GAME_ACTIONS.BUILD_HOUSE: {
      const activePlayer = getActivePlayer(state);
      const tileIndex = action.payload?.tileIndex;
      const tile = BOARD_DATA[tileIndex];

      if (!activePlayer || state.phase === GAME_PHASES.SETUP || state.phase === GAME_PHASES.BANKRUPTCY_RESOLUTION) {
        return { ...state, error: 'Tidak dapat membangun pada fase permainan saat ini.' };
      }

      const check = canBuildOnProperty(tile, state.properties, activePlayer);
      if (!check.allowed) {
        return { ...state, error: check.reason };
      }

      const currentProp = state.properties[tileIndex];
      const nextLevel = (currentProp.houses ?? 0) + 1;

      const updatedPlayers = state.players.map((p) =>
        p.id === activePlayer.id ? { ...p, balance: p.balance - check.cost } : p
      );

      const updatedProperties = {
        ...state.properties,
        [tileIndex]: {
          ...currentProp,
          houses: nextLevel,
        },
      };

      const logEntry = createLogEntry({
        category: LOG_CATEGORIES.BUILDING,
        playerId: activePlayer.id,
        message: check.isHotelUpgrade
          ? `${activePlayer.name} membangun HOTEL di ${tile.name} seharga ${formatCurrency(check.cost)}!`
          : `${activePlayer.name} membangun Rumah ke-${nextLevel} di ${tile.name} seharga ${formatCurrency(check.cost)}.`,
        details: { tileIndex, level: nextLevel, cost: check.cost },
      });

      return {
        ...state,
        players: updatedPlayers,
        properties: updatedProperties,
        history: appendLogs(state.history, logEntry),
        error: null,
      };
    }

    case GAME_ACTIONS.SELL_BUILDING: {
      const tileIndex = action.payload?.tileIndex;
      const tile = BOARD_DATA[tileIndex];
      const actorId =
        state.phase === GAME_PHASES.BANKRUPTCY_RESOLUTION
          ? state.pendingTransaction?.debtorId
          : getActivePlayer(state)?.id;
      const actor = state.players.find((p) => p.id === actorId);

      const check = canSellBuildingOnProperty(tile, state.properties, actor);
      if (!check.allowed) {
        return { ...state, error: check.reason };
      }

      const currentProp = state.properties[tileIndex];
      const nextLevel = currentProp.houses - 1;

      const updatedPlayers = state.players.map((p) =>
        p.id === actor.id ? { ...p, balance: p.balance + check.refund } : p
      );

      const updatedProperties = {
        ...state.properties,
        [tileIndex]: {
          ...currentProp,
          houses: nextLevel,
        },
      };

      const logEntry = createLogEntry({
        category: LOG_CATEGORIES.BUILDING,
        playerId: actor.id,
        message: check.wasHotel
          ? `${actor.name} menjual Hotel di ${tile.name} (+${formatCurrency(check.refund)}, turun menjadi 4 rumah).`
          : `${actor.name} menjual 1 Rumah di ${tile.name} (+${formatCurrency(check.refund)}, sisa ${nextLevel} rumah).`,
        details: { tileIndex, level: nextLevel, refund: check.refund },
      });

      return {
        ...state,
        players: updatedPlayers,
        properties: updatedProperties,
        history: appendLogs(state.history, logEntry),
        error: null,
      };
    }

    case GAME_ACTIONS.MORTGAGE_PROPERTY: {
      const tileIndex = action.payload?.tileIndex;
      const tile = BOARD_DATA[tileIndex];
      const actorId =
        state.phase === GAME_PHASES.BANKRUPTCY_RESOLUTION
          ? state.pendingTransaction?.debtorId
          : getActivePlayer(state)?.id;
      const actor = state.players.find((p) => p.id === actorId);

      const check = canMortgageProperty(tile, state.properties, actor);
      if (!check.allowed) {
        return { ...state, error: check.reason };
      }

      const updatedPlayers = state.players.map((p) =>
        p.id === actor.id ? { ...p, balance: p.balance + check.payout } : p
      );

      const updatedProperties = {
        ...state.properties,
        [tileIndex]: {
          ...state.properties[tileIndex],
          mortgaged: true,
        },
      };

      const logEntry = createLogEntry({
        category: LOG_CATEGORIES.MORTGAGE,
        playerId: actor.id,
        message: `${actor.name} menggadaikan ${tile.name} dan menerima ${formatCurrency(check.payout)} (50%).`,
        details: { tileIndex, payout: check.payout },
      });

      return {
        ...state,
        players: updatedPlayers,
        properties: updatedProperties,
        history: appendLogs(state.history, logEntry),
        error: null,
      };
    }

    case GAME_ACTIONS.REDEEM_PROPERTY: {
      const activePlayer = getActivePlayer(state);
      const tileIndex = action.payload?.tileIndex;
      const tile = BOARD_DATA[tileIndex];

      if (!activePlayer || state.phase === GAME_PHASES.BANKRUPTCY_RESOLUTION) {
        return { ...state, error: 'Tidak dapat menebus hipotek pada fase saat ini.' };
      }

      const check = canRedeemProperty(tile, state.properties, activePlayer);
      if (!check.allowed) {
        return { ...state, error: check.reason };
      }

      const updatedPlayers = state.players.map((p) =>
        p.id === activePlayer.id ? { ...p, balance: p.balance - check.cost } : p
      );

      const updatedProperties = {
        ...state.properties,
        [tileIndex]: {
          ...state.properties[tileIndex],
          mortgaged: false,
        },
      };

      const logEntry = createLogEntry({
        category: LOG_CATEGORIES.MORTGAGE,
        playerId: activePlayer.id,
        message: `${activePlayer.name} menebus hipotek ${tile.name} sebesar ${formatCurrency(check.cost)} (55%).`,
        details: { tileIndex, cost: check.cost },
      });

      return {
        ...state,
        players: updatedPlayers,
        properties: updatedProperties,
        history: appendLogs(state.history, logEntry),
        error: null,
      };
    }

    case GAME_ACTIONS.RESOLVE_INSOLVENCY: {
      const tx = state.pendingTransaction;
      if (!tx || tx.type !== 'BANKRUPTCY') {
        return { ...state, error: 'Tidak ada proses penyelamatan kebangkrutan yang aktif.' };
      }

      const debtor = state.players.find((p) => p.id === tx.debtorId);
      if (!debtor || debtor.balance < 0) {
        return {
          ...state,
          error: 'Saldo masih negatif. Jual bangunan/gadai aset lagi atau nyatakan bangkrut.',
        };
      }

      const recoveredState = {
        ...state,
        pendingTransaction: null,
        phase: tx.resumePhase ?? GAME_PHASES.TURN_COMPLETION,
        history: appendLogs(
          state.history,
          createLogEntry({
            category: LOG_CATEGORIES.BANKRUPTCY,
            playerId: debtor.id,
            message: `${debtor.name} berhasil melikuidasi aset dan keluar dari ancaman kebangkrutan!`,
          })
        ),
        error: null,
      };

      return guardInsolvency(recoveredState, null);
    }

    case GAME_ACTIONS.DECLARE_BANKRUPTCY: {
      const tx = state.pendingTransaction;
      if (!tx || tx.type !== 'BANKRUPTCY') {
        return { ...state, error: 'Tidak ada proses kebangkrutan yang aktif.' };
      }

      const debtor = state.players.find((p) => p.id === tx.debtorId);
      const creditor = tx.creditorId
        ? state.players.find((p) => p.id === tx.creditorId && !p.bankrupt)
        : null;

      const result = executeBankruptcy({
        players: state.players,
        properties: state.properties,
        decks: state.decks,
        bankruptPlayerId: tx.debtorId,
        creditorId: creditor?.id ?? null,
      });

      const logs = [
        createLogEntry({
          category: LOG_CATEGORIES.BANKRUPTCY,
          playerId: debtor?.id,
          message: creditor
            ? `${debtor?.name} dinyatakan BANGKRUT kepada ${creditor.name}! Seluruh aset diserahkan ke kreditur.`
            : `${debtor?.name} dinyatakan BANGKRUT kepada Bank! Seluruh aset dikembalikan ke Bank.`,
        }),
      ];

      const winCheck = checkWinCondition(result.players, result.properties);
      if (winCheck.isGameOver) {
        logs.unshift(
          createLogEntry({
            category: LOG_CATEGORIES.GAME,
            playerId: winCheck.winner?.id,
            message: `PERMAINAN SELESAI! ${winCheck.winner?.name} adalah pemenang Monopoli Nusantara!`,
          })
        );
        return {
          ...state,
          players: result.players,
          properties: result.properties,
          decks: result.decks,
          pendingTransaction: null,
          phase: GAME_PHASES.GAME_OVER,
          winnerId: winCheck.winner?.id ?? null,
          history: appendLogs(state.history, logs),
          error: null,
        };
      }

      // Jika pemain yang bangkrut adalah pemain yang sedang giliran, langsung lanjut ke pemain aktif berikutnya
      const wasActivePlayer = state.players[state.currentPlayerIndex]?.id === tx.debtorId;
      if (wasActivePlayer) {
        const nextIndex = getNextActivePlayerIndex(result.players, state.currentPlayerIndex);
        const nextPlayer = result.players[nextIndex];
        const nextTurnNumber = state.turnNumber + 1;
        logs.unshift(
          createLogEntry({
            category: LOG_CATEGORIES.TURN,
            playerId: nextPlayer?.id,
            message: `Giliran ${nextTurnNumber} dimulai — sekarang giliran ${nextPlayer?.name}.`,
          })
        );

        const nextState = {
          ...state,
          players: result.players,
          properties: result.properties,
          decks: result.decks,
          currentPlayerIndex: nextIndex,
          turnNumber: nextTurnNumber,
          doublesCount: 0,
          hasRolled: false,
          canRollAgain: false,
          pendingTransaction: null,
          phase: nextPlayer?.inJail ? GAME_PHASES.JAIL_DECISION : GAME_PHASES.TURN_START,
          history: appendLogs(state.history, logs),
          error: null,
        };
        return guardInsolvency(nextState, null);
      }

      const nextState = {
        ...state,
        players: result.players,
        properties: result.properties,
        decks: result.decks,
        pendingTransaction: null,
        phase: tx.resumePhase ?? GAME_PHASES.TURN_COMPLETION,
        history: appendLogs(state.history, logs),
        error: null,
      };
      return guardInsolvency(nextState, null);
    }

    case GAME_ACTIONS.END_TURN: {
      if (!canPlayerEndTurn(state)) {
        return {
          ...state,
          error: 'Selesaikan lemparan dadu atau transaksi wajib sebelum mengakhiri giliran.',
        };
      }

      const nextIndex = getNextActivePlayerIndex(state.players, state.currentPlayerIndex);
      if (nextIndex === -1) {
        return { ...state, phase: GAME_PHASES.GAME_OVER };
      }

      const nextPlayer = state.players[nextIndex];
      const nextTurnNumber = state.turnNumber + 1;
      const nextPhase = nextPlayer.inJail ? GAME_PHASES.JAIL_DECISION : GAME_PHASES.TURN_START;

      const turnLog = createLogEntry({
        category: LOG_CATEGORIES.TURN,
        playerId: nextPlayer.id,
        message: nextPlayer.inJail
          ? `Giliran ${nextTurnNumber} dimulai — ${nextPlayer.name} berada di Penjara (pilih aksi keluar).`
          : `Giliran ${nextTurnNumber} dimulai — sekarang giliran ${nextPlayer.name}.`,
      });

      return {
        ...state,
        currentPlayerIndex: nextIndex,
        turnNumber: nextTurnNumber,
        doublesCount: 0,
        hasRolled: false,
        canRollAgain: false,
        pendingTransaction: null,
        phase: nextPhase,
        history: appendLogs(state.history, turnLog),
        error: null,
      };
    }

    case GAME_ACTIONS.RESET_TO_SETUP: {
      return createSetupState();
    }

    case GAME_ACTIONS.CLEAR_ERROR: {
      return { ...state, error: null };
    }

    default:
      return state;
  }
}
