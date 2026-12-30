# DEVELOPMENT CHECKLIST: MONOPOLI NUSANTARA
**Indonesian Hexagon Edition — 60 Tiles (Fase 1–5)**

- **Dokumen:** `DEVELOPMENT_CHECKLIST.md`
- **Versi:** 1.0
- **Acuan:**
  - `GAME_DESIGN_CONCEPT.md` v1.1 (Fase 1–5)
  - `GAME_RULES.md` v1.1
  - `CARD_DATA.md` v2.1 (dirujuk sebagai `CARDS_DATA.md` di dokumen lain)
  - `ARCHITECHTURE.md` v1.1 (dirujuk sebagai `ARCHITECTURE.md` di dokumen lain)
  - `QA_CHECKLIST.md` v1.1

> Gunakan checklist ini untuk melacak progres coding dari nol hingga seluruh fitur inti permainan (Fase 1–5) selesai dan teruji. Setelah Fase 5 selesai, pengembangan lanjutan (Persistence `localStorage`, refinement responsif mobile/tablet, & UAT/balancing penuh) dapat dilanjutkan sesuai Fase 7–9 di `ARCHITECHTURE.md` & `QA_CHECKLIST.md`.

---

## Ringkasan Progres

| Fase | Fokus Utama | Status |
|---|---|---|
| **Persiapan** | Setup React + Vite + Tailwind & finalisasi data awal | `[x]` Selesai |
| **Fase 1** | Data Foundation & Static Board UI | `[x]` Selesai |
| **Fase 2** | Turn Engine, Dice & Player Movement | `[x]` Selesai |
| **Fase 3** | Transaksi, Sewa, Pajak, Petak Khusus & Penjara | `[x]` Selesai |
| **Fase 4** | Kartu Dana Umum & Kesempatan | `[x]` Selesai |
| **Fase 5** | Bangunan, Hipotek, Lelang, Kebangkrutan & Menang | `[x]` Selesai |

---

## Persiapan Awal (Pre-Development)

- [x] Inisialisasi project **React + Vite** di `d:\Project\Monopoli`
- [x] Instalasi dan konfigurasi **Tailwind CSS**
- [ ] Rapikan penamaan file referensi jika diperlukan (`ARCHITECHTURE.md` → `ARCHITECTURE.md`, `CARD_DATA.md` → `CARDS_DATA.md`)
- [ ] Bersihkan catatan lama di `QA_CHECKLIST.md` soal nominal pajak & tabel investasi Pasar Saham (sudah dikunci di `GAME_RULES.md` v1.1)
- [x] Tetapkan dan review tabel **`rent` 6 level** (`rent[0]` s.d. `rent[5]`) untuk seluruh 30 kota properti
- [x] Buat konfigurasi warna *Nusantara Luxury* (`#101B1B`, `#172522`, `#E8DCC3`, `#A88A5D`, `#1F5C49`, `#D9B56D`, `#FFFDF8`, `#F8FAF8`, `#94A3B8`)
- [x] Siapkan struktur folder dasar di `src/` (`data/`, `game/`, `state/`, `hooks/`, `utils/`, `components/`) sesuai kebutuhan tiap fase

---

## Fase 1 — Data Foundation & Static Board UI

**Target:** Seluruh 60 petak tampil akurat dalam papan Hexagon SVG simetris bersama panel 4 pemain dummy dalam satu layar desktop.

### 1.1 Data & Utilitas Dasar
- [x] Buat `src/data/gameConfig.js` (jumlah pemain `2–4`, modal awal `Rp20.000.000`, gaji `MULAI` `Rp2.000.000`, denda penjara `Rp500.000`, nominal pajak tetap, konfigurasi dadu)
- [x] Buat `src/data/boardData.js` berisi array `BOARD_DATA` tepat **60 objek** (`id` & `index` `0–59` unik):
  - [x] 6 Corner (`0, 10, 20, 30, 40, 50`)
  - [x] 30 Property (10 kelompok warna × 3 kota lengkap dengan `price`, `houseCost`, `rent` 6 level)
  - [x] 6 Station / Bandara / Pelabuhan (`5, 15, 25, 35, 45, 55`)
  - [x] 3 Utility (`12` PLN, `32` PDAM, `44` Telkom Indonesia)
  - [x] 6 Dana Umum (`2, 14, 23, 34, 42, 53`)
  - [x] 6 Kesempatan (`7, 18, 29, 38, 48, 57`)
  - [x] 3 Tax (`4` Pajak Penghasilan, `27` PBB, `54` Pajak Barang Mewah)
- [x] Buat `src/utils/formatCurrency.js` (format `Rp2.000.000`, dsb.)
- [x] Buat `src/utils/hexGeometry.js` (helper trigonometri Regular Hexagon `60°` per sisi, koordinat petak & posisi pion di `viewBox="0 0 1200 1200"`)

### 1.2 Komponen Visual Papan & Layout
- [x] Buat `src/components/board/BoardTile.jsx`
  - [x] Render strip warna kelompok properti / warna petak khusus
  - [x] Tampilkan nama petak dan harga tanpa terpotong
  - [x] Rotasi kondisional teks (`+180°`) agar tidak ada teks terbalik di keenam sisi
- [x] Buat `src/components/board/Board.jsx`
  - [x] SVG `viewBox="0 0 1200 1200"` dengan layer bayangan & ketebalan papan kayu (*board rim*)
  - [x] Render seluruh 60 petak berlawanan arah jarum jam mulai dari index `0`
  - [x] Area tengah papan: Branding (`MONOPOLI NUSANTARA`, badge `Edisi 60 Petak`, tagline), placeholder tumpukan kartu Dana Umum & Kesempatan, dan placeholder area interaksi dadu/log
- [x] Buat `src/components/player/PlayerPanel.jsx` (dan `PlayerCard.jsx` bila diperlukan) untuk 4 pemain dummy dengan saldo awal `Rp20.000.000`
- [x] Buat `src/components/layout/GameLayout.jsx` & hubungkan di `src/App.jsx` (desktop responsif tanpa horizontal overflow)

### 1.3 Gate Validasi Fase 1
- [x] Skrip/cek cepat memastikan total `BOARD_DATA` = 60, index `0–59` unik, distribusi tipe petak 100% cocok
- [x] Keenam sisi papan simetris, tidak ada petak bertumpuk, semua label terbaca jelas
- [x] Palet *Nusantara Luxury* konsisten dan UI rapi di layar desktop

---

## Fase 2 — Turn Engine, Dice & Player Movement

**Target:** Game bisa dijalankan oleh 2–4 pemain lokal dengan lempar 2 dadu, pergerakan pion `0–59`, bonus `MULAI`, dan aturan dadu kembar (*double*).

### 2.1 State Management & Domain Inti
- [x] Buat `src/state/gameState.js` (struktur state awal: pemain, posisi, saldo, `properties`, `turn`, `dice`, `phase`, `pendingTransaction`, `history`, `decks`)
- [x] Buat `src/state/gameHistory.js` (helper pencatatan event Activity Log terstruktur)
- [x] Buat `src/state/gameReducer.js` (Phase-Based State Machine: `WAITING_FOR_TURN`, `TURN_START`, `ROLLING_DICE`, `MOVING_PLAYER`, `RESOLVING_TILE`, `PROCESSING_ACTION`, `PROCESSING_TRANSACTION`, `TURN_COMPLETION`, `GAME_OVER`)
- [x] Buat `src/game/turnManagement.js` (validasi jumlah pemain `2–4`, pergantian giliran pemain aktif, reset/hitung *doubles*, skip pemain bangkrut)
- [x] Buat `src/game/movementRules.js`:
  - [x] Lempar 2 dadu standar (`1–6`)
  - [x] Pergerakan maju modulo aman `0–59` (contoh: `58 + 5 → 3`)
  - [x] Pergerakan mundur modulo aman `((index + steps) % 60 + 60) % 60`
  - [x] Bonus lewat atau berhenti di `MULAI` (`index 0`) = `Rp2.000.000` **tepat 1×** per putaran
  - [x] Aturan **3× doubles berturut-turut** langsung kirim ke Penjara (`index 10`) tanpa bonus `MULAI`
- [x] Buat `src/hooks/useGameLogic.js` sebagai penghubung terpusat UI ↔ reducer ↔ domain modules

### 2.2 Komponen Kontrol & Pion
- [x] Layar / modal setup permainan baru (pilih 2, 3, atau 4 pemain + nama & warna pion)
- [x] Buat `src/components/board/PlayerToken.jsx` (tampilkan semua pion di papan dengan offset rapi bila satu petak ditempati lebih dari 1 pemain)
- [x] Buat `src/components/controls/DiceControl.jsx` & `TurnControl.jsx` (tombol Lempar Dadu, Akhiri Giliran, indikator *doubles* & pemain aktif)
- [x] Buat `src/components/history/ActivityLog.jsx` (catatan giliran, dadu, pergerakan, dan bonus `MULAI`)

### 2.3 Gate Validasi Fase 2
- [x] Setup 2, 3, dan 4 pemain berjalan benar; di luar `2–4` ditolak
- [x] Semua pion mulai di index `0` dengan saldo `Rp20.000.000`
- [x] Lewat `MULAI`, berhenti di `MULAI`, dan kombinasi keduanya tidak pernah membayar ganda
- [x] Doubles ke-1 & ke-2 memberi lempar ulang setelah resolusi; doubles ke-3 langsung masuk Penjara tanpa bonus `MULAI`
- [x] Hanya pemain aktif yang dapat beraksi sesuai fase saat ini

---

## Fase 3 — Transaksi, Sewa, Pajak, Petak Khusus & Penjara

**Target:** Pemain dapat membeli properti, membayar/menerima sewa (kota, stasiun, utilitas), membayar pajak, menjalankan efek seluruh petak sudut, dan menjalani mekanisme Penjara.

### 3.1 Domain Ekonomi, Properti & Penjara
- [x] Buat `src/game/economyManagement.js` (transfer Bank ↔ Pemain & Pemain ↔ Pemain, deteksi saldo tidak cukup, catat riwayat transaksi)
- [x] Buat `src/game/propertyManagement.js`:
  - [x] Pembelian properti kosong (`property`, `station`, `utility`)
  - [x] Sewa kota: `rent[0]`, `2 × rent[0]` bila monopoli tanpa bangunan, `rent[level]` bila ada bangunan, `0` bila dihipotek
  - [x] Sewa stasiun: 1=`250k`, 2=`500k`, 3=`1jt`, 4=`1,5jt`, 5=`2jt`, 6=`3jt` (stasiun yang dihipotek tidak dihitung aktif)
  - [x] Sewa utilitas: 1=`dadu×40k`, 2=`dadu×100k`, 3=`dadu×200k` (utilitas yang dihipotek tidak dihitung aktif)
- [x] Buat `src/game/jailManagement.js`:
  - [x] Masuk Penjara (`index 10`, `inJail = true`, tanpa bonus `MULAI`)
  - [x] 3 cara keluar: bayar denda `Rp500.000`, pakai kartu Bebas Penjara, atau lempar dadu kembar (maks. 3 giliran)
  - [x] Gagal di percobaan ke-3 wajib bayar `Rp500.000` lalu gerak sesuai hasil dadu terakhir
  - [x] Selama di Penjara tetap bisa terima sewa & kelola aset, tapi tidak gerak normal / beli properti dari pergerakan
- [x] Buat `src/game/tileResolution.js` untuk seluruh tipe petak:
  - [x] `property`, `station`, `utility` (beli/lewati atau bayar sewa)
  - [x] `tax`: index `4` (`Rp1.500.000`), index `27` (`Rp1.000.000`), index `54` (`Rp2.000.000`)
  - [x] Corner `0` (`MULAI`), `10` (Penjara / Hanya Lewat), `20` (Parkir Bebas — aman)
  - [x] Corner `30` (Terminal Mudik — bonus `Rp500.000` hanya jika **berhenti tepat**)
  - [x] Corner `40` (Masuk Penjara — langsung ke `index 10`, giliran selesai)
  - [x] Corner `50` (Zona Pasar Saham — Pilihan A: +`Rp750.000`; Pilihan B: lempar 2 dadu → `2–5`: -`Rp500.000`, `6–8`: +`Rp750.000`, `9–12`: +`Rp1.750.000`)

### 3.2 Komponen Dialog & Indikator Papan
- [x] Buat `src/components/dialogs/ActionModal.jsx` (pengelola dialog terpusat)
- [x] Buat `src/components/dialogs/PropertyModal.jsx` (tawaran Beli / Lewati + rincian harga & sewa)
- [x] Buat `src/components/dialogs/JailModal.jsx` (pilihan bayar `Rp500.000`, pakai kartu Bebas Penjara, atau coba lempar *doubles*)
- [x] Buat `src/components/dialogs/StockMarketModal.jsx` (Pilihan A Aman vs Pilihan B Investasi)
- [x] Tampilkan indikator kepemilikan properti (warna/marker pemilik) di `BoardTile.jsx`
- [x] Blokir tombol Akhiri Giliran & Lempar Dadu selama ada transaksi wajib yang belum selesai (*Transaction Blocking*)

### 3.3 Gate Validasi Fase 3
- [x] Pembelian mengurangi saldo & memindahkan kepemilikan tepat 1×
- [x] Sewa kota (reguler & monopoli), stasiun (1–6), dan utilitas (1–3) akurat
- [x] Pajak tetap pada index `4`, `27`, dan `54` selalu dibayar ke Bank
- [x] Terminal Mudik (`30`) tidak cair jika hanya dilewati; Pasar Saham (`50`) hanya izinkan 1 pilihan per kunjungan
- [x] Mekanisme Penjara (3 giliran, bayar denda, bebas saat *doubles*) berjalan sesuai `GAME_RULES.md`

---

## Fase 4 — Kartu Dana Umum & Kesempatan

**Target:** Seluruh 60 kartu versi Indonesia aktif, diacak dengan *Fisher-Yates*, dan setiap `actionType` tereksekusi sempurna.

### 4.1 Data & Engine Kartu
- [x] Buat `src/data/cardsData.js` berisi 30 kartu **Dana Umum** (`cc_01`–`cc_30`) dan 30 kartu **Kesempatan** (`ch_01`–`ch_30`) sesuai `CARD_DATA.md` v2.1
- [x] Buat `src/utils/shuffle.js` (*Fisher-Yates Shuffle*)
- [x] Buat `src/game/cardManagement.js` untuk semua 10 `actionType`:
  - [x] `RECEIVE` (terima dari Bank)
  - [x] `PAY` (bayar ke Bank)
  - [x] `RECEIVE_FROM_ALL` (terima dari semua pemain aktif lain, tidak menghitung diri sendiri / pemain bangkrut)
  - [x] `PAY_TO_ALL` (bayar ke semua pemain aktif lain; cek kecukupan dana)
  - [x] `MOVE_TO` (tangani `targetIndex === 0` dengan `passStartBonus: false, directBonus: 2000000` agar bonus tepat 1×)
  - [x] `MOVE_RELATIVE` (maju/mundur dengan modulo aman `0–59`, tanpa bonus `MULAI` otomatis saat mundur)
  - [x] `MOVE_NEAREST` (`station` / `utility` searah permainan + `rentMultiplier`, bonus `MULAI` bila melewati `0`)
  - [x] `GO_TO_JAIL` (langsung ke `index 10`, tanpa bonus `MULAI`)
  - [x] `GET_OUT_OF_JAIL` (simpan ke `player.getOutOfJailCards`, kembalikan ke bawah deck asal hanya setelah dipakai)
  - [x] `REPAIR` (hitung total rumah & hotel milik pemain aktif)
- [x] Hubungkan perpindahan hasil kartu ke `tileResolution.js` agar efek petak tujuan ikut diselesaikan sebelum giliran lanjut

### 4.2 Komponen Visual Kartu
- [x] Buat `src/components/dialogs/CardModal.jsx` (tema Emerald `#42A58C` untuk Dana Umum, Warm Orange `#E99A45` untuk Kesempatan)
- [x] Aktifkan visual tumpukan kartu & tombol/indikator kepemilikan kartu **Bebas Penjara** di `PlayerPanel.jsx` dan `JailModal.jsx`

### 4.3 Gate Validasi Fase 4
- [x] Total deck = 30 Dana Umum + 30 Kesempatan, seluruh ID unik & seluruh `targetIndex` valid
- [x] Kartu `cc_01` dan `ch_10` (ke `MULAI`) hanya memberi `Rp2.000.000` satu kali
- [x] Kartu `MOVE_RELATIVE` negatif dari index `0`, `1`, atau `2` tetap menghasilkan index valid `0–59`
- [x] Kartu `cc_05` dan `ch_08` (Bebas Penjara) tersimpan di inventory dan kembali ke deck asal saat digunakan
- [x] Deck tetap berjalan lancar setelah seluruh 30 kartu berputar habis

---

## Fase 5 — Bangunan, Hipotek, Lelang, Kebangkrutan & Kondisi Kemenangan

**Target:** Seluruh siklus ekonomi akhir permainan lengkap — pemain bisa membangun/menjual rumah & hotel, menggadaikan/menebus properti, melelang, bangkrut secara bersih, dan menentukan pemenang.

### 5.1 Domain Aset Lanjutan & Endgame
- [x] Buat `src/game/buildingManagement.js`:
  - [x] Validasi monopoli penuh 3 kota & tidak ada properti dalam kelompok warna yang sedang dihipotek
  - [x] Bangun rumah merata (selisih antarkota maks. `1`, maks. `4` rumah/kota) sesuai `houseCost`
  - [x] Bangun hotel (`level 5`) hanya setelah seluruh 3 kota memiliki `4` rumah
  - [x] Jual bangunan (harga kembali **50% `houseCost`**) secara merata; hotel turun menjadi `4` rumah dulu
- [x] Buat `src/game/mortgageManagement.js`:
  - [x] Blokir hipotek jika masih ada bangunan di kelompok warna tersebut
  - [x] Gadai properti: terima **50% `price`**, tandai `mortgaged = true` (tidak menarik sewa & tidak dihitung aktif)
  - [x] Tebus hipotek: bayar **55% `price`** (50% pokok + 5% bunga), hapus status `mortgaged`
- [x] Sistem Lelang (opsional mode lanjutan — saat pemain memilih **Lewati**):
  - [x] Harga awal **50% `price`**, penawaran bergantian oleh pemain aktif lain
- [x] Buat `src/game/bankruptcyManagement.js`:
  - [x] Kesempatan penyelamatan/likuidasi (jual bangunan & hipotek) sebelum bangkrut
  - [x] Bangkrut ke **Bank**: aset kembali bebas ke Bank
  - [x] Bangkrut ke **Kreditur (Pemain lain)**: seluruh aset + status hipotek dialihkan ke kreditur
  - [x] Pemain bangkrut dikeluarkan dari giliran & tidak ikut transaksi kartu `PAY_TO_ALL` / `RECEIVE_FROM_ALL`
- [x] Buat `src/game/winCondition.js`:
  - [x] Deteksi tersisa 1 pemain aktif (atau tie-breaker kekayaan bersih bila bangkrut bersamaan)
  - [x] Kunci seluruh aksi setelah `GAME_OVER`

### 5.2 Komponen UI Aset & Endgame
- [x] Buat `src/components/player/PlayerAssets.jsx` (panel kelola aset: bangun/jual rumah & hotel, gadai/tebus hipotek)
- [x] Tampilkan indikator rumah (`1–4`), hotel (`level 5`), dan badge *mortgaged* di `BoardTile.jsx`
- [x] Buat `src/components/dialogs/AuctionModal.jsx` (bila fitur lelang diaktifkan)
- [x] Buat `src/components/dialogs/BankruptcyModal.jsx` (alur likuidasi aset & konfirmasi bangkrut)
- [x] Buat tampilan **Layar Pemenang** lengkap dengan ringkasan saldo/aset akhir & tombol Main Lagi
- [ ] *(Opsional Fase 5+)* Fitur Trade antarpemain & panel statistik permainan

### 5.3 Gate Validasi Fase 5
- [x] Aturan pemerataan pembangunan & penjualan rumah/hotel tidak bisa dilanggar
- [x] Properti dengan bangunan tidak bisa dihipotek; hipotek memberi 50% dan tebus menagih 55%
- [x] Properti yang dihipotek tidak menghasilkan sewa dan memblokir pembangunan pada kelompok warna tersebut sampai ditebus
- [x] Skenario bangkrut karena sewa, pajak, dan kartu menyelesaikan pengalihan aset tanpa error giliran
- [x] Permainan 2–4 pemain dapat selesai penuh hingga Layar Pemenang

---

## Setelah Fase 5 (Roadmap Lanjutan)

- [ ] **Persistence (`localStorage`):** `gameStorage.js`, `storageValidation.js`, `useGameStorage.js` (simpan, lanjutkan, validasi versi & data rusak)
- [ ] **Responsif Tablet & Mobile:** penyesuaian layout papan, sidebar, dialog, dan kontrol sentuh
- [ ] **QA & Balancing Penuh:** jalankan seluruh item wajib di `QA_CHECKLIST.md`
