import { GAME_CONFIG } from '../data/gameConfig.js';

/**
 * Modul mekanisme Penjara (Index 10).
 * Acuan: GAME_RULES.md Bagian 3 & ARCHITECTURE.md Bagian 8.9
 */

export const JAIL_TILE_INDEX = 10;

export function sendPlayerToJail(player) {
  return {
    ...player,
    position: JAIL_TILE_INDEX,
    inJail: true,
    jailTurns: 0,
  };
}

export function releasePlayerFromJail(player) {
  return {
    ...player,
    inJail: false,
    jailTurns: 0,
  };
}

export function canPayJailFine(player) {
  return Boolean(player?.inJail) && player.balance >= GAME_CONFIG.jailFine;
}

export function canUseJailCard(player) {
  if (!player?.inJail) return false;
  if (Array.isArray(player.getOutOfJailCards)) {
    return player.getOutOfJailCards.length > 0;
  }
  return (player.getOutOfJailCards ?? 0) > 0;
}

/**
 * Evaluasi hasil lemparan dadu saat pemain mencoba keluar Penjara dengan doubles.
 */
export function evaluateJailDiceRoll(player, dice) {
  const attemptNumber = (player.jailTurns ?? 0) + 1;

  if (dice.isDouble) {
    return {
      outcome: 'RELEASED_BY_DOUBLE',
      attemptNumber,
      mustPayFine: false,
      shouldMove: true,
    };
  }

  if (attemptNumber >= GAME_CONFIG.maxJailTurns) {
    return {
      outcome: 'FORCED_FINE_RELEASE',
      attemptNumber,
      mustPayFine: true,
      shouldMove: true,
    };
  }

  return {
    outcome: 'STAY_IN_JAIL',
    attemptNumber,
    mustPayFine: false,
    shouldMove: false,
  };
}
