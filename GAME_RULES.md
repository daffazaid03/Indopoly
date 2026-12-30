# GAME RULES & ECONOMY SPECIFICATION: MONOPOLI NUSANTARA
**Indonesian Hexagon Edition — 60 Tiles**

- **Dokumen:** `GAME_RULES.md`
- **Versi:** 1.1 (Final Approved Baseline)
- **Acuan:** `GAME_DESIGN_CONCEPT.md` v1.1 & `CARDS_DATA.md` v2.1
- **Target Implementasi:** `src/hooks/useGameLogic.js` (Fase 2, 3, dan 5)

---

## 1. SETUP AWAL, GILIRAN, & DADU
- **Jumlah Pemain:** 2–4 pemain (mode lokal *pass-and-play*).
- **Modal Awal:** **Rp20.000.000** per pemain.
- **Posisi Awal:** Semua pion mulai di indeks `0` (**MULAI**).
- **Mode Dadu Utama:** **2 dadu (1–6)**. *(Mode 3 dadu belum termasuk versi standar karena mengubah frekuensi melewati MULAI dan durasi permainan.)*
- **Aturan Dadu Kembar (*Double*):**
  1. Pemain yang mendapat angka kembar **wajib menyelesaikan seluruh transaksi dan efek petak** terlebih dahulu, lalu berhak melempar ulang.
  2. Jika mendapat angka kembar **3 kali berturut-turut** dalam satu giliran, pemain langsung masuk **Penjara** (`index 10`), tanpa bonus `MULAI`, dan kesempatan lempar ulang dibatalkan.

---

## 2. ATURAN MULAI & BONUS PERJALANAN
- **Melewati atau Berhenti di `MULAI` (`index 0`):** Terima **Rp2.000.000** dari Bank (**tepat 1×** per putaran, tidak pernah dibayar ganda).
- **Perpindahan Langsung ke Penjara:** Tidak pernah memperoleh bonus `MULAI`.
- **Perpindahan Mundur (`MOVE_RELATIVE` negatif):** Tidak memberikan bonus `MULAI` secara otomatis kecuali tertulis eksplisit pada kartu.
- **Perpindahan karena Kartu:** Mengikuti parameter `passStartBonus` / `directBonus` yang sudah dikunci di `CARDS_DATA.md` v2.1.

---

## 3. ATURAN PENJARA (`index 10`)
### 3.1 Cara Keluar dari Penjara
1. Membayar denda **Rp500.000** ke Bank sebelum melempar dadu.
2. Menggunakan 1 kartu **Bebas Penjara** (dikembalikan ke bagian bawah deck asalnya).
3. Melempar 2 dadu untuk mendapatkan angka kembar (maksimal **3 giliran**).

### 3.2 Batas Percobaan & Status Ekonomi
- Jika berhasil dapat angka kembar pada percobaan ke-1 s.d. ke-3, pemain bebas dan langsung bergerak sesuai jumlah dadu (tanpa bonus lempar ulang tambahan).
- Jika gagal pada percobaan ke-3, pemain **wajib membayar Rp500.000** lalu bergerak sesuai hasil lemparan terakhir (aturan kebangkrutan berlaku jika tidak mampu membayar).
- **Selama di Penjara:** Pemain **tidak** bisa membeli properti dari pergerakan normal, tetapi **tetap** menerima uang sewa, dapat mengelola aset (hipotek/bangun/jual), dan melakukan transaksi yang diizinkan.

---

## 4. PEMBELIAN & PELELANGAN PROPERTI
### 4.1 Pembelian Langsung
- Jika berhenti di properti (`property`, `station`, `utility`) yang belum dimiliki, pemain bisa memilih **Beli** (sesuai harga `price`) atau **Lewati**.

### 4.2 Sistem Lelang (Fitur Opsional Mode Lanjutan)
- Aktif jika pemain memilih **Lewati** pada mode lanjutan.
- Harga awal lelang dimulai dari **50% harga asli properti**.
- Seluruh pemain aktif selain pemain yang melewatkan kesempatan boleh menawar bergantian.
- Penawar tertinggi wajib memiliki saldo cukup; jika tidak ada penawaran, properti tetap milik Bank.

---

## 5. ATURAN SEWA & PAJAK
### 5.1 Properti Kota (`property`)
- **Tanah kosong (belum monopoli):** `rent[0]`.
- **Tanah kosong (sudah monopoli 1 warna, tanpa bangunan):** `2 × rent[0]`.
- **Ada bangunan:** Sesuai array `rent[level]` (`level 1–4` = Rumah, `level 5` = Hotel).
- **Sedang dihipotek:** Tidak menarik sewa.

### 5.2 Stasiun / Bandara / Pelabuhan (`station`)
| Jumlah Dimiliki | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| **Sewa Dasar** | Rp250.000 | Rp500.000 | Rp1.000.000 | Rp1.500.000 | Rp2.000.000 | Rp3.000.000 |

### 5.3 Utilitas (`utility` — PLN, PDAM, Telkom)
- **1 dimiliki:** `Total Dadu × Rp40.000`
- **2 dimiliki:** `Total Dadu × Rp100.000`
- **3 dimiliki:** `Total Dadu × Rp200.000`

### 5.4 Petak Pajak (Dibayar ke Bank)
Berlaku **pajak tetap** — wajib dibayar terlepas dari jumlah properti pemain:
- **Index `4` — Pajak Penghasilan:** **Rp1.500.000**
- **Index `27` — PBB (Pajak Bumi & Bangunan):** **Rp1.000.000**
- **Index `54` — Pajak Barang Mewah:** **Rp2.000.000**

---

## 6. PEMBANGUNAN, PENJUALAN, & HIPOTEK
### 6.1 Pembangunan Rumah & Hotel (Pemerataan)
- **Syarat Monopoli:** Memiliki seluruh 3 kota dalam 1 kelompok warna dan **tidak ada** properti dalam kelompok tersebut yang sedang dihipotek.
- **Pemerataan:** Rumah wajib dibangun merata (selisih jumlah rumah antarkota dalam 1 kelompok warna maksimal **1**).
- **Hotel:** Hanya bisa dibangun setelah seluruh 3 kota dalam kelompok warna masing-masing memiliki **4 rumah**.
- **Harga Bangun:** Mengikuti `houseCost` di `GAME_DESIGN_CONCEPT.md` v1.1.

### 6.2 Penjualan Bangunan
- Rumah/hotel dijual kembali ke Bank seharga **50% dari `houseCost`**.
- Penjualan wajib mengikuti **aturan pemerataan** (jual dari kota dengan bangunan terbanyak).
- Hotel diturunkan kembali menjadi **4 rumah** sebelum rumah bisa dijual satu per satu.

### 6.3 Hipotek (Gadai) & Penebusan
- Seluruh bangunan dalam kelompok warna **wajib dijual habis** sebelum properti di kelompok tersebut boleh dihipotek.
- **Nilai Hipotek:** Pemain menerima **50% dari harga beli properti (`price`)**. Properti tidak bisa menarik sewa atau dibangun selama dihipotek.
- **Nilai Penebusan:** Pemain membayar **55% dari harga beli properti (`price`)** — terdiri dari **50% pokok gadai** + **5 poin persentase (5% dari `price`) sebagai bunga bank**.

---

## 7. ATURAN ENAM PETAK SUDUT (*CORNER TILES*)
| Index | Nama | Aturan |
|---|---|---|
| `0` | **MULAI** | Terima **Rp2.000.000** saat melewati atau berhenti (1× per putaran). |
| `10` | **Penjara / Hanya Lewat** | Aman bila mendarat normal; mengikuti Bagian 3 bila `inJail === true`. |
| `20` | **Parkir Bebas** | Petak aman (tanpa denda, hadiah, atau jackpot). |
| `30` | **Terminal Mudik / Bonus Tol** | Terima **Rp500.000** hanya saat **berhenti tepat** di petak ini (bukan lewat). |
| `40` | **Masuk Penjara** | Langsung pindah ke `index 10` (`inJail = true`), tanpa bonus `MULAI`, giliran berakhir. |
| `50` | **Zona Pasar Saham** | Pemain memilih salah satu: **Pilihan A (Aman):** langsung terima **Rp750.000** \| **Pilihan B (Investasi):** lempar 2 dadu — `2–5`: rugi **Rp500.000**, `6–8`: untung **Rp750.000**, `9–12`: untung **Rp1.750.000**. |

---

## 8. KEBANGKRUTAN & KONDISI KEMENANGAN
1. **Kesempatan Penyelamatan:** Sebelum dinyatakan bangkrut, pemain diberi kesempatan menjual bangunan dan menggadaikan properti untuk melunasi kewajiban.
2. **Bangkrut kepada Bank:** Pemain keluar dari permainan; seluruh aset dikembalikan ke Bank dan bebas dibeli/dilelang kembali.
3. **Bangkrut kepada Pemain Lain (Kreditur):** Seluruh aset (termasuk status hipoteknya) diserahkan kepada kreditur untuk penyelesaian utang, lalu pemain keluar dari permainan.
4. **Pemenang:** Pemain terakhir yang masih aktif bertahan. *(Jika terjadi kebangkrutan bersamaan, pemenang ditentukan berdasarkan total nilai kekayaan bersih terakhir: saldo + nilai aset.)*

---

## 9. FITUR PENGEMBANGAN LANJUTAN (OPSIONAL / FASE 5+)
- **Transaksi Antar Pemain (Trade):** Jual-beli atau tukar properti/uang antar pemain yang disepakati kedua pihak.
- **Statistik Permainan:** Total kekayaan bersih, jumlah properti & bangunan, total pendapatan sewa, pengeluaran, dan jumlah putaran.
- **Riwayat Aktivitas (Activity Log):** Catatan kronologis pembelian, sewa, kartu, pajak, penjara, dan kebangkrutan.