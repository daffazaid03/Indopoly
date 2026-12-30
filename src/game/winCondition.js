import { calculatePlayerNetWorth } from './bankruptcyManagement.js';

/**
 * Modul deteksi kondisi kemenangan.
 * Acuan: GAME_RULES.md Bagian 8.4 & ARCHITECTURE.md Bagian 8.11
 */

export function checkWinCondition(players, properties) {
  if (!Array.isArray(players) || players.length < 2) {
    return { isGameOver: false, winner: null };
  }

  const activePlayers = players.filter((p) => !p.bankrupt);

  if (activePlayers.length === 1) {
    return {
      isGameOver: true,
      winner: activePlayers[0],
    };
  }

  // Tie-breaker bila terjadi kebangkrutan bersamaan
  if (activePlayers.length === 0) {
    const sorted = [...players].sort(
      (a, b) =>
        calculatePlayerNetWorth(b, properties) -
        calculatePlayerNetWorth(a, properties)
    );
    return {
      isGameOver: true,
      winner: sorted[0] ?? null,
    };
  }

  return { isGameOver: false, winner: null };
}
