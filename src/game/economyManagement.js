/**
 * Modul ekonomi permainan: transfer Bank <-> Pemain & Pemain <-> Pemain.
 * Acuan: GAME_RULES.md Bagian 5 & ARCHITECTURE.md Bagian 8.5
 */

export function hasSufficientFunds(player, amount) {
  return Boolean(player) && player.balance >= amount;
}

export function creditPlayer(players, playerId, amount) {
  if (amount <= 0) return players;
  return players.map((p) =>
    p.id === playerId ? { ...p, balance: p.balance + amount } : p
  );
}

export function debitPlayerToBank(players, playerId, amount) {
  if (amount <= 0) return players;
  return players.map((p) =>
    p.id === playerId ? { ...p, balance: p.balance - amount } : p
  );
}

export function transferBetweenPlayers(players, fromPlayerId, toPlayerId, amount) {
  if (amount <= 0 || fromPlayerId === toPlayerId) return players;
  return players.map((p) => {
    if (p.id === fromPlayerId) {
      return { ...p, balance: p.balance - amount };
    }
    if (p.id === toPlayerId) {
      return { ...p, balance: p.balance + amount };
    }
    return p;
  });
}
