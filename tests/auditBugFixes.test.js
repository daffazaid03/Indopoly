import assert from 'node:assert/strict';
import { ALL_CARDS_BY_ID } from '../src/data/cardsData.js';
import { GAME_ACTIONS, gameReducer } from '../src/state/gameReducer.js';
import { createInitialGameState, GAME_PHASES } from '../src/state/gameState.js';

const tests = [
  {
    name: 'Bug 2: Kreditur hanya menerima sebesar yang benar-benar bisa dibayar debitur (nol uang palsu)',
    run() {
      // P1 punya Rp10.000, tidak punya aset, mendarat di #6 Medan (1 rumah, sewa Rp260.000) milik P2
      let s = createInitialGameState([{ name: 'P1' }, { name: 'P2' }, { name: 'P3' }]);
      s.players[0].balance = 10_000;
      s.properties[6] = { ownerId: 'p2', houses: 1, mortgaged: false };

      s = gameReducer(s, {
        type: GAME_ACTIONS.ROLL_DICE,
        payload: { dice: { die1: 3, die2: 3, total: 6, isDouble: true } },
      });

      assert.equal(s.phase, GAME_PHASES.BANKRUPTCY_RESOLUTION);
      assert.equal(s.pendingTransaction.creditorId, 'p2');
      // Sebelum debitur melunasi atau bangkrut, P2 belum boleh dikredit penuh Rp260.000
      assert.equal(s.players[1].balance, 20_000_000, 'P2 belum boleh dikredit penuh sebelum pelunasan');

      // P1 menyatakan bangkrut -> P2 hanya menerima Rp10.000 (kas aktual P1)
      s = gameReducer(s, { type: GAME_ACTIONS.DECLARE_BANKRUPTCY });
      assert.equal(s.players[0].bankrupt, true);
      assert.equal(s.players[1].balance, 20_010_000, 'P2 hanya boleh menerima Rp10.000');

      // Uji jalur penyelamatan: P1 punya Rp10.000 + aset #1 Padang (gadai +Rp300.000) -> bisa bayar penuh Rp260.000!
      let s2 = createInitialGameState([{ name: 'P1' }, { name: 'P2' }, { name: 'P3' }]);
      s2.players[0].balance = 10_000;
      s2.players[0].properties = [1];
      s2.properties[1] = { ownerId: 'p1', houses: 0, mortgaged: false };
      s2.properties[6] = { ownerId: 'p2', houses: 1, mortgaged: false };

      s2 = gameReducer(s2, {
        type: GAME_ACTIONS.ROLL_DICE,
        payload: { dice: { die1: 3, die2: 3, total: 6, isDouble: true } },
      });
      assert.equal(s2.phase, GAME_PHASES.BANKRUPTCY_RESOLUTION);
      s2 = gameReducer(s2, { type: GAME_ACTIONS.MORTGAGE_PROPERTY, payload: { tileIndex: 1 } });
      assert.equal(s2.players[0].balance, 50_000); // 10k + 300k - 260k
      s2 = gameReducer(s2, { type: GAME_ACTIONS.RESOLVE_INSOLVENCY });
      assert.equal(s2.players[1].balance, 20_260_000, 'Setelah P1 melikuidasi & pulih, P2 menerima penuh Rp260.000');
    },
  },
  {
    name: 'Bug 1: RECEIVE_FROM_ALL menjaga creditorId untuk debitur ke-2 saat >1 pemain bangkrut',
    run() {
      let s = createInitialGameState([{ name: 'P1' }, { name: 'P2' }, { name: 'P3' }, { name: 'P4' }]);
      s.players[1].balance = 50_000;
      s.players[1].properties = [1];
      s.properties[1] = { ownerId: 'p2', houses: 0, mortgaged: false };

      s.players[2].balance = 50_000;
      s.players[2].properties = [3];
      s.properties[3] = { ownerId: 'p3', houses: 0, mortgaged: false };

      s.decks.community_chest = ['cc_09', ...s.decks.community_chest.filter((id) => id !== 'cc_09')]; // 200k dari tiap pemain lain
      s = gameReducer(s, {
        type: GAME_ACTIONS.ROLL_DICE,
        payload: { dice: { die1: 1, die2: 1, total: 2, isDouble: true } },
      });
      s = gameReducer(s, { type: GAME_ACTIONS.RESOLVE_CARD });

      assert.equal(s.phase, GAME_PHASES.BANKRUPTCY_RESOLUTION);
      assert.equal(s.pendingTransaction.debtorId, 'p2');
      assert.equal(s.pendingTransaction.creditorId, 'p1');

      // P2 bangkrut -> aset #1 ke P1, lalu lanjut ke P3 dengan creditorId TETAP p1!
      s = gameReducer(s, { type: GAME_ACTIONS.DECLARE_BANKRUPTCY });
      assert.equal(s.properties[1]?.ownerId, 'p1');
      assert.equal(s.phase, GAME_PHASES.BANKRUPTCY_RESOLUTION);
      assert.equal(s.pendingTransaction.debtorId, 'p3');
      assert.equal(s.pendingTransaction.creditorId, 'p1', 'creditorId debitur ke-2 wajib tetap p1');

      // P3 bangkrut -> aset #3 juga diserahkan ke P1!
      s = gameReducer(s, { type: GAME_ACTIONS.DECLARE_BANKRUPTCY });
      assert.equal(s.properties[3]?.ownerId, 'p1');
    },
  },
  {
    name: 'Bug 3: Denda penjara percobaan ke-3 tidak menghilangkan transaksi petak tujuan setelah pulih',
    run() {
      let s = createInitialGameState([{ name: 'P1' }, { name: 'P2' }]);
      s.players[0] = {
        ...s.players[0],
        position: 10,
        inJail: true,
        jailTurns: 2,
        balance: 200_000,
        properties: [1],
      };
      s.properties[1] = { ownerId: 'p1', houses: 0, mortgaged: false }; // gadai +300k
      s.phase = GAME_PHASES.JAIL_DECISION;

      // Gagal ke-3, lempar 1+3=4 -> mendarat di #14 Dana Umum, saldo 200k - 500k = -300k
      s = gameReducer(s, {
        type: GAME_ACTIONS.JAIL_ROLL_DOUBLES,
        payload: { dice: { die1: 1, die2: 3, total: 4, isDouble: false } },
      });
      assert.equal(s.phase, GAME_PHASES.BANKRUPTCY_RESOLUTION);

      // Gadai #1 (+300k) -> saldo = 0 -> Pulihkan & Lanjut -> kartu Dana Umum HARUS tetap muncul!
      s = gameReducer(s, { type: GAME_ACTIONS.MORTGAGE_PROPERTY, payload: { tileIndex: 1 } });
      assert.equal(s.players[0].balance, 0);
      s = gameReducer(s, { type: GAME_ACTIONS.RESOLVE_INSOLVENCY });

      assert.equal(s.phase, GAME_PHASES.CARD_RESOLUTION, 'Fase harus kembali ke CARD_RESOLUTION');
      assert.equal(s.pendingTransaction?.type, 'CARD_EFFECT', 'Kartu Dana Umum tidak boleh hilang');
    },
  },
  {
    name: 'Bug 4: Bangkrut ke kreditur dengan bangunan menyerahkan hasil jual bangunan (50%) ke kreditur',
    run() {
      let s = createInitialGameState([{ name: 'P1' }, { name: 'P2' }, { name: 'P3' }]);
      // P1 punya Rp50.000 + monopoli Brown (#1, #3, #6) masing-masing 1 rumah (3 * 250k = 750k nilai jual bangunan)
      s.players[0].balance = 50_000;
      s.players[0].properties = [1, 3, 6];
      s.properties[1] = { ownerId: 'p1', houses: 1, mortgaged: false };
      s.properties[3] = { ownerId: 'p1', houses: 1, mortgaged: false };
      s.properties[6] = { ownerId: 'p1', houses: 1, mortgaged: false };
      // P2 punya #59 SCBD dengan 1 rumah (sewa Rp2.250.000)
      s.properties[59] = { ownerId: 'p2', houses: 1, mortgaged: false };
      s.players[0].position = 56;

      // P1 lempar 1+2=3 -> #59 SCBD -> utang Rp2.250.000 ke P2 (kas P1 50k + jual 3 rumah 750k = Rp800.000)
      s = gameReducer(s, {
        type: GAME_ACTIONS.ROLL_DICE,
        payload: { dice: { die1: 1, die2: 2, total: 3, isDouble: false } },
      });
      assert.equal(s.phase, GAME_PHASES.BANKRUPTCY_RESOLUTION);

      // P1 langsung klik Nyatakan Bangkrut -> bangunan dijual 50% (750k) + kas 50k = tepat Rp800.000 diserahkan ke P2!
      s = gameReducer(s, { type: GAME_ACTIONS.DECLARE_BANKRUPTCY });
      assert.equal(s.properties[1]?.ownerId, 'p2');
      assert.equal(s.properties[1]?.houses, 0);
      assert.equal(
        s.players[1].balance,
        20_800_000,
        `P2 harus menerima tepat kas (50k) + hasil jual bangunan 50% (750k) = 800k, aktual: ${s.players[1].balance}`
      );
    },
  },
  {
    name: 'Bug 5: BUILD_HOUSE dan REDEEM_PROPERTY diblokir saat pendingTransaction aktif',
    run() {
      let s = createInitialGameState([{ name: 'P1' }, { name: 'P2' }]);
      s.players[0].properties = [1, 3, 6, 5];
      s.properties[1] = { ownerId: 'p1', houses: 0, mortgaged: false };
      s.properties[3] = { ownerId: 'p1', houses: 0, mortgaged: false };
      s.properties[6] = { ownerId: 'p1', houses: 0, mortgaged: false };
      s.properties[5] = { ownerId: 'p1', houses: 0, mortgaged: true };

      // Mendarat di #8 Bogor -> PROPERTY_DECISION aktif
      s = gameReducer(s, {
        type: GAME_ACTIONS.ROLL_DICE,
        payload: { dice: { die1: 4, die2: 4, total: 8, isDouble: true } },
      });
      assert.equal(s.phase, GAME_PHASES.PROPERTY_DECISION);

      const sBuild = gameReducer(s, { type: GAME_ACTIONS.BUILD_HOUSE, payload: { tileIndex: 1 } });
      assert.equal(sBuild.properties[1].houses, 0, 'BUILD_HOUSE wajib ditolak saat pendingTransaction aktif');
      assert.ok(sBuild.error);

      const sRedeem = gameReducer(s, { type: GAME_ACTIONS.REDEEM_PROPERTY, payload: { tileIndex: 5 } });
      assert.equal(sRedeem.properties[5].mortgaged, true, 'REDEEM_PROPERTY wajib ditolak saat pendingTransaction aktif');
      assert.ok(sRedeem.error);
    },
  },
  {
    name: 'Tambahan PAY_TO_ALL (Opsi A): kas + hasil jual bangunan dibagi rata ke pemain lain & properti balik ke Bank',
    run() {
      // 3 pemain (P1, P2, P3). P1 punya kas Rp100.000 + properti #1 (1 rumah, nilai jual 250k).
      // P1 kena ch_07 (PAY_TO_ALL Rp250.000 ke tiap pemain lain -> total utang Rp500.000).
      let s = createInitialGameState([{ name: 'P1' }, { name: 'P2' }, { name: 'P3' }]);
      s.players[0].balance = 100_000;
      s.players[0].properties = [1];
      s.properties[1] = { ownerId: 'p1', houses: 1, mortgaged: false };
      s.decks.chance = ['ch_07', ...s.decks.chance.filter((id) => id !== 'ch_07')];

      s = gameReducer(s, {
        type: GAME_ACTIONS.ROLL_DICE,
        payload: { dice: { die1: 3, die2: 4, total: 7, isDouble: false } },
      });
      s = gameReducer(s, { type: GAME_ACTIONS.RESOLVE_CARD });

      assert.equal(s.phase, GAME_PHASES.BANKRUPTCY_RESOLUTION);
      // Belum ada pemain lain yang dikredit sebelum likuidasi/bangkrut
      assert.equal(s.players[1].balance, 20_000_000, 'P2 belum boleh dikredit sebelum pelunasan');
      assert.equal(s.players[2].balance, 20_000_000, 'P3 belum boleh dikredit sebelum pelunasan');

      // P1 bangkrut -> kas (100k) + jual rumah 50% (250k) = 350k dibagi rata ke 2 pemain = 175k masing-masing, #1 balik ke Bank!
      s = gameReducer(s, { type: GAME_ACTIONS.DECLARE_BANKRUPTCY });
      assert.equal(s.players[0].bankrupt, true);
      assert.equal(s.players[1].balance, 20_175_000, 'P2 harus menerima Rp175.000');
      assert.equal(s.players[2].balance, 20_175_000, 'P3 harus menerima Rp175.000');
      assert.equal(s.properties[1], undefined, 'Properti debitur harus kembali ke Bank (Opsi A)');

      // Jalur penyelamatan: P1 gadai #8 Bogor (+450k) -> saldo 100k + 450k - 500k = 50k -> semua pemain terima penuh 250k!
      let s2 = createInitialGameState([{ name: 'P1' }, { name: 'P2' }, { name: 'P3' }]);
      s2.players[0].balance = 100_000;
      s2.players[0].properties = [8];
      s2.properties[8] = { ownerId: 'p1', houses: 0, mortgaged: false };
      s2.decks.chance = ['ch_07', ...s2.decks.chance.filter((id) => id !== 'ch_07')];

      s2 = gameReducer(s2, {
        type: GAME_ACTIONS.ROLL_DICE,
        payload: { dice: { die1: 3, die2: 4, total: 7, isDouble: false } },
      });
      s2 = gameReducer(s2, { type: GAME_ACTIONS.RESOLVE_CARD });
      s2 = gameReducer(s2, { type: GAME_ACTIONS.MORTGAGE_PROPERTY, payload: { tileIndex: 8 } });
      s2 = gameReducer(s2, { type: GAME_ACTIONS.RESOLVE_INSOLVENCY });
      assert.equal(s2.players[1].balance, 20_250_000, 'Setelah P1 pulih, P2 terima penuh Rp250.000');
      assert.equal(s2.players[2].balance, 20_250_000, 'Setelah P1 pulih, P3 terima penuh Rp250.000');
    },
  },
];

let failed = 0;
for (const t of tests) {
  try {
    t.run();
    console.log('PASS | ' + t.name);
  } catch (err) {
    failed += 1;
    console.log('FAIL | ' + t.name + '\n       -> ' + err.message);
  }
}

console.log(`\nSummary: ${tests.length - failed}/${tests.length} passed, ${failed} failed.`);
process.exit(failed > 0 ? 1 : 0);
