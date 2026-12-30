/**
 * Helper pencatatan riwayat aktivitas (Activity Log) terstruktur.
 * Acuan: ARCHITECTURE.md Bagian 9.2 & 9.3
 */

export const LOG_CATEGORIES = Object.freeze({
  TURN: 'TURN',
  DICE: 'DICE',
  MOVEMENT: 'MOVEMENT',
  PROPERTY: 'PROPERTY',
  RENT: 'RENT',
  BUILDING: 'BUILDING',
  MORTGAGE: 'MORTGAGE',
  CARD: 'CARD',
  JAIL: 'JAIL',
  TAX: 'TAX',
  BANKRUPTCY: 'BANKRUPTCY',
  GAME: 'GAME',
});

let logSeq = 1;

export function createLogEntry({ category, message, playerId = null, details = null }) {
  return {
    id: `log_${Date.now()}_${logSeq++}`,
    timestamp: new Date().toISOString(),
    category,
    playerId,
    message,
    details,
  };
}

export function appendLogs(existingLogs, newEntries, maxEntries = 150) {
  const list = Array.isArray(newEntries) ? newEntries : [newEntries];
  const merged = [...list, ...existingLogs];
  return merged.slice(0, maxEntries);
}
