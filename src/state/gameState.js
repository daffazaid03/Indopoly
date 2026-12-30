import { GAME_CONFIG } from '../data/gameConfig.js';
import { createShuffledDecks } from '../game/cardManagement.js';
import { validatePlayerConfigs } from '../game/turnManagement.js';
import { createLogEntry, LOG_CATEGORIES } from './gameHistory.js';

/**
 * Fase State Machine permainan sesuai ARCHITECTURE.md Bagian 7.1.
 */
export const GAME_PHASES = Object.freeze({
  SETUP: 'SETUP',
  WAITING_FOR_TURN: 'WAITING_FOR_TURN',
  TURN_START: 'TURN_START',
  JAIL_DECISION: 'JAIL_DECISION',
  ROLLING_DICE: 'ROLLING_DICE',
  MOVING_PLAYER: 'MOVING_PLAYER',
  RESOLVING_TILE: 'RESOLVING_TILE',
  PROPERTY_DECISION: 'PROPERTY_DECISION',
  AUCTION: 'AUCTION',
  STOCK_MARKET_DECISION: 'STOCK_MARKET_DECISION',
  CARD_RESOLUTION: 'CARD_RESOLUTION',
  BANKRUPTCY_RESOLUTION: 'BANKRUPTCY_RESOLUTION',
  PROCESSING_ACTION: 'PROCESSING_ACTION',
  PROCESSING_TRANSACTION: 'PROCESSING_TRANSACTION',
  TURN_COMPLETION: 'TURN_COMPLETION',
  GAME_OVER: 'GAME_OVER',
});

export const DEFAULT_PLAYER_PRESETS = Object.freeze([
  { id: 'p1', name: 'Pemain 1', color: '#E64B4B', tokenLabel: 'P1', tokenType: 'becak' },
  { id: 'p2', name: 'Pemain 2', color: '#4268C5', tokenLabel: 'P2', tokenType: 'pinisi' },
  { id: 'p3', name: 'Pemain 3', color: '#399C70', tokenLabel: 'P3', tokenType: 'komodo' },
  { id: 'p4', name: 'Pemain 4', color: '#D9B56D', tokenLabel: 'P4', tokenType: 'angklung' },
]);

export function createSetupState() {
  return {
    gameId: null,
    phase: GAME_PHASES.SETUP,
    config: { enableAuction: false },
    players: [],
    currentPlayerIndex: 0,
    turnNumber: 1,
    doublesCount: 0,
    lastDice: null,
    hasRolled: false,
    canRollAgain: false,
    pendingTransaction: null,
    properties: {},
    decks: { community_chest: [], chance: [] },
    history: [],
    winnerId: null,
    error: null,
  };
}

export function createInitialGameState(playerConfigs, options = {}) {
  const validation = validatePlayerConfigs(playerConfigs);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const enableAuction = Boolean(options?.enableAuction);

  const players = playerConfigs.map((cfg, idx) => ({
    id: cfg.id || `p${idx + 1}`,
    name: cfg.name.trim(),
    color: cfg.color || DEFAULT_PLAYER_PRESETS[idx].color,
    tokenLabel: cfg.tokenLabel || `P${idx + 1}`,
    tokenType: cfg.tokenType || DEFAULT_PLAYER_PRESETS[idx].tokenType,
    balance: GAME_CONFIG.startingBalance,
    position: 0,
    inJail: false,
    jailTurns: 0,
    bankrupt: false,
    properties: [],
    getOutOfJailCards: [],
    lapsCompleted: 0,
  }));

  const firstPlayer = players[0];

  return {
    gameId: `mn_${Date.now()}`,
    phase: GAME_PHASES.TURN_START,
    config: { enableAuction },
    players,
    currentPlayerIndex: 0,
    turnNumber: 1,
    doublesCount: 0,
    lastDice: null,
    hasRolled: false,
    canRollAgain: false,
    pendingTransaction: null,
    properties: {},
    decks: createShuffledDecks(),
    history: [
      createLogEntry({
        category: LOG_CATEGORIES.TURN,
        playerId: firstPlayer.id,
        message: `Giliran 1 dimulai — ${firstPlayer.name} siap melempar dadu.`,
      }),
      createLogEntry({
        category: LOG_CATEGORIES.GAME,
        message: `Permainan dimulai dengan ${players.length} pemain. Saldo awal masing-masing Rp20.000.000 di MULAI (#0).`,
      }),
    ],
    winnerId: null,
    error: null,
  };
}
