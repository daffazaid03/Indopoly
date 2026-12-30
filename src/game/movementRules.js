import { GAME_CONFIG } from '../data/gameConfig.js';

/**
 * Modul aturan dadu & pergerakan pion pada papan 60 petak (0–59).
 * Acuan: GAME_RULES.md Bagian 1 & 2, ARCHITECTURE.md Bagian 8.2
 */

export function rollTwoDice(rng = Math.random) {
  const die1 = Math.floor(rng() * GAME_CONFIG.diceSides) + 1;
  const die2 = Math.floor(rng() * GAME_CONFIG.diceSides) + 1;
  return {
    die1,
    die2,
    total: die1 + die2,
    isDouble: die1 === die2,
  };
}

/**
 * Pergerakan maju standar (hasil dadu).
 * Melewati atau berhenti tepat di index 0 (MULAI) memberikan gaji Rp2.000.000 tepat 1x.
 */
export function calculateForwardMove(currentIndex, steps) {
  const boardSize = GAME_CONFIG.boardSize;
  const safeSteps = Math.max(0, Math.floor(steps));
  const rawNext = currentIndex + safeSteps;
  const newIndex = ((rawNext % boardSize) + boardSize) % boardSize;
  const passedOrLandedStart = safeSteps > 0 && rawNext >= boardSize;

  return {
    fromIndex: currentIndex,
    newIndex,
    steps: safeSteps,
    passedStart: passedOrLandedStart && newIndex !== 0,
    landedOnStart: newIndex === 0 && safeSteps > 0,
    startBonusEarned: passedOrLandedStart ? GAME_CONFIG.startSalary : 0,
  };
}

/**
 * Pergerakan relatif (maju atau mundur, misal dari kartu MOVE_RELATIVE).
 * Pergerakan mundur tidak pernah memberi bonus MULAI secara otomatis.
 */
export function calculateRelativeMove(currentIndex, steps) {
  const boardSize = GAME_CONFIG.boardSize;
  const newIndex = (((currentIndex + steps) % boardSize) + boardSize) % boardSize;
  const passedOrLandedStart = steps > 0 && currentIndex + steps >= boardSize;

  return {
    fromIndex: currentIndex,
    newIndex,
    steps,
    passedStart: passedOrLandedStart && newIndex !== 0,
    landedOnStart: steps > 0 && newIndex === 0,
    startBonusEarned: passedOrLandedStart ? GAME_CONFIG.startSalary : 0,
  };
}

/**
 * Daftar petak yang dilalui secara berurutan (berguna untuk animasi langkah).
 */
export function getStepPath(fromIndex, steps) {
  const boardSize = GAME_CONFIG.boardSize;
  const direction = steps >= 0 ? 1 : -1;
  const count = Math.abs(steps);
  const path = [];
  for (let i = 1; i <= count; i++) {
    path.push((((fromIndex + i * direction) % boardSize) + boardSize) % boardSize);
  }
  return path;
}
