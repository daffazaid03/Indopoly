import { GAME_CONFIG } from '../data/gameConfig.js';

/**
 * Modul manajemen giliran pemain & validasi setup.
 * Acuan: GAME_RULES.md Bagian 1 & ARCHITECTURE.md Bagian 8.1
 */

export function validatePlayerConfigs(playerConfigs) {
  if (!Array.isArray(playerConfigs)) {
    return { valid: false, error: 'Daftar pemain tidak valid.' };
  }
  const count = playerConfigs.length;
  if (count < GAME_CONFIG.minPlayers || count > GAME_CONFIG.maxPlayers) {
    return {
      valid: false,
      error: `Jumlah pemain harus antara ${GAME_CONFIG.minPlayers} sampai ${GAME_CONFIG.maxPlayers} orang.`,
    };
  }
  const names = new Set();
  for (let i = 0; i < count; i++) {
    const name = String(playerConfigs[i]?.name ?? '').trim();
    if (!name) {
      return { valid: false, error: `Nama pemain ke-${i + 1} tidak boleh kosong.` };
    }
    const lower = name.toLowerCase();
    if (names.has(lower)) {
      return { valid: false, error: `Nama pemain "${name}" duplikat.` };
    }
    names.add(lower);
  }
  return { valid: true, error: null };
}

export function getActivePlayer(state) {
  if (!state?.players?.length) return null;
  return state.players[state.currentPlayerIndex] ?? null;
}

export function getActivePlayers(players) {
  return players.filter((p) => !p.bankrupt);
}

/**
 * Cari indeks pemain aktif berikutnya (melewati pemain yang sudah bangkrut).
 */
export function getNextActivePlayerIndex(players, currentIndex) {
  const total = players.length;
  if (total === 0) return -1;

  for (let step = 1; step <= total; step++) {
    const candidateIndex = (currentIndex + step) % total;
    if (!players[candidateIndex].bankrupt) {
      return candidateIndex;
    }
  }
  return -1;
}

export function canPlayerRoll(state) {
  if (!state || state.phase === 'SETUP' || state.phase === 'GAME_OVER') return false;
  if (state.pendingTransaction) return false;
  const active = getActivePlayer(state);
  if (!active || active.bankrupt) return false;
  if (state.phase !== 'TURN_START' && state.phase !== 'WAITING_FOR_TURN') return false;
  return !state.hasRolled || state.canRollAgain;
}

export function canPlayerEndTurn(state) {
  if (!state || state.phase === 'SETUP' || state.phase === 'GAME_OVER') return false;
  if (state.pendingTransaction) return false;
  const active = getActivePlayer(state);
  if (!active || active.bankrupt) return false;
  if (state.canRollAgain) return false;
  return state.phase === 'TURN_COMPLETION' && state.hasRolled;
}
