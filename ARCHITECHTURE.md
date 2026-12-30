# TECHNICAL ARCHITECTURE
# MONOPOLI NUSANTARA
## Indonesian Hexagon Edition — 60 Tiles

**Dokumen:** `ARCHITECTURE.md`  
**Versi:** 1.1 — Final Architecture Baseline  
**Status:** Approved Design Baseline — Pre-Implementation  
**Platform:** Web Browser  
**Stack:** React + Vite + Tailwind CSS + SVG Renderer  
**Arsitektur:** Modular Frontend Architecture  
**Model Permainan:** Local Pass-and-Play  
**Acuan Utama:**
- `GAME_DESIGN_CONCEPT.md` v1.1
- `CARDS_DATA.md` v2.1
- `GAME_RULES.md` v1.1

---

# 1. TUJUAN DAN RUANG LINGKUP ARSITEKTUR

## 1.1 Tujuan

Dokumen ini menetapkan struktur teknis dan pembagian tanggung jawab aplikasi Monopoli Nusantara sebelum tahap implementasi dimulai.

Arsitektur dirancang untuk memastikan:

1. Aturan permainan terpisah dari komponen visual.
2. Kondisi permainan dikelola secara konsisten.
3. Setiap aksi pemain mengikuti aturan yang telah ditetapkan.
4. Sistem dapat menangani transaksi, kartu, aset, dan kondisi khusus tanpa ketergantungan antarmodul yang berlebihan.
5. Permainan dapat disimpan dan dilanjutkan.
6. Struktur aplikasi tetap mudah dipelihara dan dikembangkan.
7. Pengembangan fitur berikutnya tidak mengharuskan perubahan besar pada keseluruhan arsitektur.

## 1.2 Ruang Lingkup MVP

Versi MVP mencakup:

- Permainan lokal untuk 2–4 pemain.
- Sistem giliran bergantian.
- Papan permainan hexagon dengan 60 petak.
- Dua dadu standar.
- Sistem pembelian dan kepemilikan properti.
- Sistem sewa, bangunan, dan hipotek.
- Sistem Dana Umum dan Kesempatan.
- Sistem penjara.
- Sistem pajak dan petak khusus.
- Sistem kebangkrutan.
- Sistem riwayat aktivitas.
- Sistem penyimpanan dan pemulihan permainan.
- Tampilan responsif desktop, tablet, dan mobile.

## 1.3 Di Luar Ruang Lingkup MVP

Fitur berikut tidak menjadi bagian implementasi awal:

- Multiplayer online.
- Akun dan autentikasi pengguna.
- Backend server.
- Database eksternal.
- Sistem matchmaking.
- Chat antarpemain.
- AI lawan komputer.
- Sistem turnamen dan leaderboard online.
- Integrasi pembayaran nyata.
- Sinkronisasi lintas perangkat.

Fitur tersebut dapat dipertimbangkan pada fase pengembangan berikutnya.

---

# 2. PRINSIP ARSITEKTUR

Arsitektur menggunakan pendekatan Modular Frontend dengan pemisahan berdasarkan tanggung jawab domain.

Prinsip utama:

### 2.1 Separation of Concerns

Setiap bagian aplikasi memiliki tanggung jawab yang jelas.

- Game Domain mengelola aturan permainan.
- State Management mengelola kondisi permainan.
- UI Components menampilkan informasi dan menerima interaksi.
- Data Layer menyediakan konfigurasi dan data statis.
- Persistence Layer menangani penyimpanan dan pemulihan permainan.

### 2.2 Single Source of Truth

Kondisi permainan harus memiliki satu sumber kebenaran.

Komponen visual tidak boleh menyimpan salinan kondisi permainan yang dapat menghasilkan perbedaan dengan kondisi utama.

Contoh:
- Saldo pemain berasal dari Game State.
- Pemilik properti berasal dari Game State.
- Posisi pion berasal dari Game State.
- Status penjara berasal dari Game State.

### 2.3 Rule-Based Game Processing

Semua aksi yang memengaruhi permainan harus mengikuti aturan pada `GAME_RULES.md`.

Komponen tampilan tidak boleh menentukan sendiri hasil transaksi atau perubahan kondisi permainan.

### 2.4 Predictable Game Flow

Permainan harus berjalan berdasarkan fase yang terdefinisi.

Pemain tidak boleh menjalankan aksi yang tidak sesuai dengan fase permainan saat ini.

### 2.5 Modular and Maintainable

Modul dapat dikembangkan atau diperbaiki tanpa harus mengubah seluruh bagian aplikasi.

### 2.6 MVP First

Prioritas diberikan pada kestabilan aturan, kejelasan pengalaman bermain, dan konsistensi tampilan.

Kompleksitas teknis yang belum dibutuhkan tidak ditambahkan pada MVP.

---

# 3. ARSITEKTUR SISTEM

Aplikasi dibagi menjadi lima lapisan utama.

## 3.1 Data Layer

Bertanggung jawab menyediakan data statis permainan.

Mencakup:
- Definisi 60 petak.
- Informasi kota dan kelompok properti.
- Harga pembelian dan tarif sewa.
- Biaya pembangunan.
- Definisi kartu.
- Konfigurasi ekonomi.
- Konfigurasi permainan.

Data statis tidak boleh berubah akibat transaksi pemain selama permainan berlangsung.

## 3.2 Game Domain Layer

Bertanggung jawab memproses aturan permainan.

Mencakup:
- Manajemen giliran.
- Pergerakan pemain.
- Resolusi petak.
- Pembelian properti.
- Perhitungan sewa.
- Pengelolaan bangunan.
- Pengelolaan hipotek.
- Pengelolaan kartu.
- Penjara.
- Kebangkrutan.
- Penghitungan kondisi kemenangan.

Lapisan ini menjadi pusat penerapan aturan permainan.

## 3.3 State Management Layer

Bertanggung jawab menyimpan kondisi aktual permainan.

Mencakup:
- Identitas pemain.
- Saldo pemain.
- Posisi pemain.
- Kepemilikan properti.
- Bangunan.
- Status penjara.
- Status kartu.
- Dadu terakhir.
- Fase permainan.
- Transaksi yang sedang berlangsung.
- Riwayat aktivitas.

State Management tidak boleh mencampurkan tanggung jawab rendering visual.

## 3.4 Presentation Layer

Bertanggung jawab menyajikan informasi dan interaksi pengguna.

Mencakup:
- Papan permainan.
- Pion.
- Panel pemain.
- Panel aset.
- Kontrol dadu.
- Dialog aksi.
- Kartu.
- Riwayat aktivitas.
- Indikator giliran.
- Informasi pemenang.

## 3.5 Persistence Layer

Bertanggung jawab menyimpan dan memulihkan kondisi permainan.

Mencakup:
- Penyimpanan permainan.
- Pemulihan permainan.
- Validasi data penyimpanan.
- Pengelolaan versi format penyimpanan.
- Penanganan data penyimpanan yang rusak atau tidak kompatibel.

---

# 4. STRUKTUR FOLDER PROYEK

Struktur folder final yang direkomendasikan:

```text
monopoli-nusantara/
│
├── docs/
│   ├── GAME_DESIGN_CONCEPT.md
│   ├── CARDS_DATA.md
│   ├── GAME_RULES.md
│   ├── ARCHITECTURE.md
│   └── QA_CHECKLIST.md
│
├── src/
│   │
│   ├── data/
│   │   ├── boardData.js
│   │   ├── cardsData.js
│   │   └── gameConfig.js
│   │
│   ├── game/
│   │   ├── turnManagement.js
│   │   ├── movementRules.js
│   │   ├── tileResolution.js
│   │   ├── propertyManagement.js
│   │   ├── economyManagement.js
│   │   ├── buildingManagement.js
│   │   ├── mortgageManagement.js
│   │   ├── cardManagement.js
│   │   ├── jailManagement.js
│   │   ├── bankruptcyManagement.js
│   │   └── winCondition.js
│   │
│   ├── state/
│   │   ├── gameState.js
│   │   ├── gameReducer.js
│   │   └── gameHistory.js
│   │
│   ├── hooks/
│   │   ├── useGameLogic.js
│   │   └── useGameStorage.js
│   │
│   ├── utils/
│   │   ├── hexGeometry.js
│   │   ├── formatCurrency.js
│   │   ├── shuffle.js
│   │   └── gameValidation.js
│   │
│   ├── components/
│   │   │
│   │   ├── board/
│   │   │   ├── Board.jsx
│   │   │   ├── BoardTile.jsx
│   │   │   └── PlayerToken.jsx
│   │   │
│   │   ├── player/
│   │   │   ├── PlayerPanel.jsx
│   │   │   ├── PlayerCard.jsx
│   │   │   └── PlayerAssets.jsx
│   │   │
│   │   ├── controls/
│   │   │   ├── DiceControl.jsx
│   │   │   └── TurnControl.jsx
│   │   │
│   │   ├── dialogs/
│   │   │   ├── ActionModal.jsx
│   │   │   ├── PropertyModal.jsx
│   │   │   ├── AuctionModal.jsx
│   │   │   ├── CardModal.jsx
│   │   │   ├── JailModal.jsx
│   │   │   ├── StockMarketModal.jsx
│   │   │   └── BankruptcyModal.jsx
│   │   │
│   │   ├── history/
│   │   │   └── ActivityLog.jsx
│   │   │
│   │   ├── layout/
│   │   │   ├── GameLayout.jsx
│   │   │   └── GameSidebar.jsx
│   │   │
│   │   └── common/
│   │       ├── CurrencyDisplay.jsx
│   │       ├── StatusBadge.jsx
│   │       └── ConfirmationDialog.jsx
│   │
│   ├── persistence/
│   │   ├── gameStorage.js
│   │   └── storageValidation.js
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── public/
│   └── assets/
│       ├── images/
│       ├── icons/
│       └── sounds/
│
└── package.json
```

Catatan:
- Struktur ini merupakan target organisasi proyek, bukan kewajiban membuat semua file sejak awal.
- Modul baru dibuat ketika tanggung jawabnya benar-benar diperlukan.
- Hindari membuat file hanya untuk membungkus satu fungsi sederhana tanpa manfaat pemisahan yang jelas.

---

# 5. DATA ARCHITECTURE

## 5.1 Static Game Data

Data statis menjadi referensi utama permainan.

Sumber data:
- `boardData.js`
- `cardsData.js`
- `gameConfig.js`

### Board Data

Harus mencakup seluruh 60 petak.

Informasi setiap petak mengikuti kebutuhan jenis petaknya, seperti:

- Identitas petak.
- Index 0–59.
- Nama petak.
- Jenis petak.
- Kelompok warna jika merupakan properti.
- Harga pembelian.
- Tarif sewa.
- Biaya pembangunan.
- Informasi stasiun atau utilitas.
- Informasi efek khusus.

Ketentuan:
- Index harus unik.
- Total petak harus tepat 60.
- Urutan petak harus konsisten dengan desain papan.
- Petak sudut harus berada pada index 0, 10, 20, 30, 40, dan 50.
- Referensi tujuan kartu harus cocok dengan index dan nama petak yang benar.

### Cards Data

Harus mencakup:
- 30 kartu Dana Umum.
- 30 kartu Kesempatan.

Setiap kartu memiliki identitas unik, nama, deskripsi, jenis efek, dan parameter efek yang sesuai.

Data kartu tidak boleh mengubah definisi kartu asli selama permainan berjalan.

### Game Configuration

Menyediakan konfigurasi yang digunakan secara konsisten.

Mencakup:
- Jumlah pemain minimum dan maksimum.
- Saldo awal.
- Nilai gaji MULAI.
- Konfigurasi dadu.
- Nilai pajak.
- Biaya penjara.
- Konfigurasi bangunan.
- Pengaturan mode permainan.
- Konfigurasi penyimpanan.

Nilai ekonomi harus mengikuti `GAME_RULES.md` sebagai acuan utama.

## 5.2 Runtime Game Data

Runtime Data merupakan kondisi permainan yang berubah selama permainan berlangsung.

Contohnya:

- Pemain aktif.
- Saldo terkini.
- Posisi pion.
- Status kepemilikan properti.
- Jumlah bangunan.
- Status hipotek.
- Status penjara.
- Kartu yang dimiliki.
- Kartu yang sudah digunakan.
- Riwayat transaksi.
- Fase permainan.

Runtime Data tidak boleh mengubah sumber Static Game Data.

## 5.3 Data Ownership

Setiap informasi harus mempunyai satu pemilik data yang jelas.

| Informasi | Sumber utama |
|---|---|
| Harga properti | Board Data |
| Tarif sewa dasar | Board Data |
| Saldo pemain | Game State |
| Posisi pemain | Game State |
| Pemilik properti | Game State |
| Jumlah bangunan | Game State |
| Status penjara | Game State |
| Kartu yang dimiliki | Game State |
| Urutan giliran | Game State |
| Riwayat aktivitas | Game History |
| Fase permainan | Game State |

---

# 6. GAME STATE MANAGEMENT

## 6.1 Prinsip Pengelolaan State

Seluruh kondisi permainan harus dikelola secara terpusat.

Setiap perubahan state hanya boleh terjadi melalui aksi permainan yang valid.

Tidak diperbolehkan mengubah saldo, kepemilikan, posisi, atau status pemain secara langsung dari komponen tampilan.

## 6.2 Komponen Game State

Game State secara konseptual memiliki bagian berikut:

### A. Game Information

- Game ID.
- Status permainan.
- Versi permainan.
- Waktu permainan dimulai.
- Waktu penyimpanan terakhir.
- Konfigurasi permainan.

### B. Player Information

Setiap pemain mempunyai:

- Player ID.
- Nama pemain.
- Identitas atau warna pion.
- Saldo.
- Posisi petak.
- Status aktif atau bangkrut.
- Status penjara.
- Jumlah kesempatan keluar penjara.
- Kartu bebas penjara yang dimiliki.
- Daftar aset yang dimiliki.

### C. Property Information

Setiap aset mempunyai:

- Identitas aset.
- Pemilik.
- Status hipotek.
- Jumlah rumah.
- Status hotel.
- Status kepemilikan.

### D. Turn Information

- Pemain aktif.
- Urutan pemain.
- Jumlah doubles berturut-turut.
- Hasil dadu terakhir.
- Status giliran.
- Status penyelesaian transaksi.

### E. Card Information

- Kartu yang tersedia.
- Urutan kartu dalam deck.
- Kartu yang sedang diproses.
- Kartu bebas penjara yang sedang dipegang pemain.
- Riwayat penggunaan kartu.

### F. Transaction Information

- Transaksi aktif.
- Jenis transaksi.
- Pihak yang terlibat.
- Nominal transaksi.
- Status transaksi.
- Kewajiban pembayaran yang belum selesai.

### G. Game History

- Aktivitas pemain.
- Perubahan saldo.
- Perubahan kepemilikan.
- Aktivitas kartu.
- Aktivitas bangunan.
- Aktivitas hipotek.
- Peristiwa kebangkrutan.

## 6.3 Immutability dan Konsistensi State

Perubahan kondisi permainan harus dilakukan melalui proses yang terkontrol.

Satu aksi permainan harus menghasilkan perubahan state yang konsisten.

Contoh:

Ketika pemain membeli properti:
1. Sistem memvalidasi bahwa properti belum dimiliki.
2. Sistem memvalidasi saldo pemain.
3. Sistem mengurangi saldo pemain.
4. Sistem menetapkan pemilik properti.
5. Sistem mencatat transaksi.
6. Sistem memperbarui tampilan.

Jika validasi gagal, transaksi tidak boleh menghasilkan perubahan sebagian.

---

# 7. GAME FLOW ARCHITECTURE

## 7.1 State Machine

Permainan menggunakan pendekatan Phase-Based State Machine.

Setiap giliran mengikuti fase yang telah ditentukan.

Fase utama:

1. WAITING_FOR_TURN
2. TURN_START
3. ROLLING_DICE
4. MOVING_PLAYER
5. RESOLVING_TILE
6. PROCESSING_ACTION
7. PROCESSING_TRANSACTION
8. TURN_COMPLETION
9. GAME_OVER

Fase tambahan dapat digunakan untuk kebutuhan khusus:

- PROPERTY_DECISION
- AUCTION
- CARD_RESOLUTION
- JAIL_DECISION
- BANKRUPTCY_RESOLUTION
- STOCK_MARKET_DECISION

Fase tambahan harus menjadi bagian dari alur utama, bukan alur permainan yang terpisah.

## 7.2 Urutan Giliran

Urutan standar:

1. Memastikan pemain aktif.
2. Memeriksa status pemain.
3. Menentukan apakah pemain sedang dipenjara.
4. Memproses aksi yang tersedia.
5. Melakukan lemparan dadu jika diperbolehkan.
6. Memproses pergerakan pion.
7. Memeriksa bonus melewati MULAI.
8. Menentukan petak tujuan.
9. Menyelesaikan efek petak.
10. Menyelesaikan transaksi.
11. Memeriksa kondisi khusus.
12. Menentukan apakah pemain mendapatkan giliran tambahan.
13. Mengakhiri giliran atau memproses giliran tambahan.

## 7.3 Transaction Blocking

Permainan tidak boleh melanjutkan fase ketika masih ada transaksi wajib yang belum diselesaikan.

Contoh:
- Pemain masih memiliki kewajiban membayar sewa.
- Efek kartu masih berlangsung.
- Pemain belum menyelesaikan pilihan pembelian.
- Proses kebangkrutan belum selesai.
- Proses lelang masih berlangsung.

Pemain hanya dapat mengakhiri giliran ketika seluruh kewajiban yang diwajibkan oleh aturan telah diselesaikan.

## 7.4 Doubles Management

Aturan doubles mengikuti `GAME_RULES.md`.

Arsitektur harus dapat membedakan:

- Lemparan biasa.
- Doubles.
- Doubles berturut-turut.
- Giliran tambahan.
- Tiga doubles berturut-turut.
- Kondisi doubles ketika pemain sedang dipenjara.

Pergerakan, resolusi petak, dan transaksi harus selesai sebelum giliran tambahan dijalankan.

---

# 8. GAME DOMAIN MODULES

## 8.1 Turn Management

Tanggung jawab:
- Menentukan pemain aktif.
- Mengelola urutan pemain.
- Memulai giliran.
- Mengakhiri giliran.
- Mengelola giliran tambahan.
- Memeriksa kondisi pemain yang tidak aktif.
- Memastikan tidak ada pemain bangkrut yang mendapatkan giliran.

## 8.2 Movement Rules

Tanggung jawab:
- Memproses hasil dadu.
- Menghitung perpindahan pion.
- Menangani pergerakan maju dan mundur.
- Memproses perpindahan melalui kartu.
- Memproses bonus MULAI.
- Menangani perpindahan langsung ke penjara.
- Menentukan petak tujuan.

Setiap jenis perpindahan harus memiliki aturan bonus MULAI yang jelas.

Perpindahan langsung ke penjara tidak boleh dianggap melewati MULAI.

## 8.3 Tile Resolution

Tanggung jawab:
- Mengidentifikasi jenis petak tujuan.
- Menentukan efek petak.
- Memulai transaksi yang diperlukan.
- Mengarahkan pemain ke proses aksi yang sesuai.

Jenis petak yang harus didukung:
- Properti.
- Stasiun atau transportasi.
- Utilitas.
- Dana Umum.
- Kesempatan.
- Pajak.
- MULAI.
- Penjara.
- Parkir Bebas.
- Terminal Mudik.
- Masuk Penjara.
- Zona Pasar Saham.

## 8.4 Property Management

Tanggung jawab:
- Pembelian properti.
- Kepemilikan properti.
- Pemeriksaan kelompok warna.
- Perhitungan hak sewa.
- Penentuan kelayakan pembangunan.
- Pengelolaan properti yang digadaikan.
- Pengelolaan perubahan kepemilikan.

## 8.5 Economy Management

Tanggung jawab:
- Saldo pemain.
- Penerimaan uang.
- Pembayaran uang.
- Pembayaran sewa.
- Bonus.
- Pajak.
- Biaya transaksi.
- Pembayaran antarpemain.
- Pembayaran kepada bank.

Seluruh perubahan saldo harus tercatat dalam riwayat transaksi.

## 8.6 Building Management

Tanggung jawab:
- Validasi kepemilikan kelompok warna.
- Pembangunan rumah.
- Peningkatan menjadi hotel.
- Penjualan bangunan.
- Pemeriksaan distribusi bangunan merata.
- Pengelolaan batas bangunan.
- Pemeriksaan status hipotek kelompok properti.

## 8.7 Mortgage Management

Tanggung jawab:
- Pengajuan hipotek.
- Validasi kelayakan aset.
- Penerimaan dana hipotek.
- Penghapusan hak sewa selama hipotek aktif.
- Penebusan hipotek.
- Pengelolaan bunga sesuai aturan ekonomi.

## 8.8 Card Management

Tanggung jawab:
- Pengacakan kartu.
- Pengambilan kartu.
- Pemrosesan efek kartu.
- Pengembalian kartu ke deck.
- Penyimpanan kartu bebas penjara.
- Pemrosesan kartu yang menyebabkan perpindahan.
- Pemrosesan efek pembayaran dan penerimaan uang.

Efek kartu harus mengikuti definisi pada `CARDS_DATA.md`.

Setiap kartu harus menyelesaikan seluruh efeknya sebelum permainan melanjutkan fase berikutnya.

## 8.9 Jail Management

Tanggung jawab:
- Memasukkan pemain ke penjara.
- Mengatur status pemain dalam penjara.
- Mengelola kesempatan keluar penjara.
- Mengelola pembayaran biaya keluar.
- Mengelola penggunaan kartu bebas penjara.
- Mengelola percobaan doubles.
- Mengakhiri status penjara.

## 8.10 Bankruptcy Management

Tanggung jawab:
- Mengidentifikasi ketidakmampuan membayar.
- Memberikan kesempatan likuidasi aset.
- Memproses penjualan bangunan.
- Memproses hipotek.
- Menentukan aset yang dialihkan.
- Menyelesaikan kewajiban kepada bank atau pemain.
- Mengubah status pemain menjadi bangkrut.
- Memeriksa kondisi kemenangan.

## 8.11 Win Condition

Tanggung jawab:
- Menghitung jumlah pemain aktif.
- Memeriksa kondisi akhir permainan.
- Menentukan pemenang.
- Menghentikan seluruh aksi permainan setelah game over.
- Menampilkan ringkasan hasil permainan.

Kondisi kemenangan utama adalah tersisa satu pemain aktif sesuai ketentuan `GAME_RULES.md`.

---

# 9. TRANSACTION AND EVENT ARCHITECTURE

## 9.1 Prinsip Transaksi

Transaksi permainan harus memiliki awal, proses, dan hasil yang jelas.

Setiap transaksi memiliki status konseptual:

- Pending.
- Processing.
- Completed.
- Cancelled.
- Failed.

Transaksi yang belum selesai tidak boleh dianggap berhasil.

## 9.2 Event History

Setiap kejadian penting dicatat sebagai aktivitas permainan.

Kategori aktivitas:

| Kategori | Contoh |
|---|---|
| TURN | Giliran pemain dimulai |
| DICE | Pemain melempar dadu |
| MOVEMENT | Pion berpindah |
| PROPERTY | Properti dibeli |
| RENT | Pembayaran sewa |
| BUILDING | Rumah dibangun |
| MORTGAGE | Properti digadaikan |
| CARD | Kartu diambil |
| JAIL | Pemain masuk penjara |
| TAX | Pembayaran pajak |
| BANKRUPTCY | Pemain bangkrut |
| GAME | Permainan selesai |

## 9.3 Activity Log

Activity Log memiliki dua bentuk informasi:

**Ringkasan aktivitas**

Informasi yang mudah dipahami pemain.

Contoh:
- Pemain Merah membeli Bandung.
- Pemain Biru menerima bonus MULAI.
- Pemain Kuning membayar sewa.
- Pemain Hijau masuk penjara.

**Riwayat transaksi**

Informasi yang lebih rinci.

Contoh:
- Saldo sebelum transaksi.
- Nominal transaksi.
- Saldo setelah transaksi.
- Pihak yang menerima pembayaran.
- Alasan transaksi.

Riwayat aktivitas tidak boleh menjadi sumber utama untuk menghitung ulang kondisi permainan. Game State tetap menjadi sumber kebenaran.

---

# 10. UI ARCHITECTURE

## 10.1 Application Layout

Tampilan utama menggunakan pendekatan board-centric layout.

Desktop:
- Papan permainan menjadi elemen visual utama.
- Sidebar menampilkan informasi pemain dan aktivitas.
- Kontrol permainan berada pada area yang mudah dijangkau.

Tablet:
- Papan tetap menjadi fokus utama.
- Sidebar dapat menyesuaikan ukuran dan posisi.

Mobile:
- Papan dan informasi pemain ditata secara responsif.
- Informasi penting tidak boleh terpotong.
- Panel tambahan dapat menggunakan tampilan terpisah atau panel yang dapat dibuka.

## 10.2 Board Renderer

`Board.jsx` bertanggung jawab menggambarkan papan permainan.

Spesifikasi:
- 60 petak.
- Bentuk hexagon reguler.
- SVG ViewBox sebagai sistem koordinat utama.
- Posisi petak mengikuti urutan index.
- Pion mengikuti posisi petak.
- Informasi kepemilikan dan bangunan mengikuti Game State.

Renderer tidak boleh memproses aturan transaksi.

## 10.3 Board Tile

`BoardTile.jsx` bertanggung jawab menampilkan:

- Nama petak.
- Warna kelompok properti.
- Harga atau informasi yang diperlukan.
- Indikator kepemilikan.
- Indikator bangunan.
- Identitas petak khusus.

Orientasi label harus mempertahankan keterbacaan.

## 10.4 Player Token

`PlayerToken.jsx` bertanggung jawab menampilkan:

- Warna pion.
- Identitas pemain.
- Posisi pion.
- Pergerakan visual.

Animasi pergerakan tidak boleh mengubah posisi aktual dalam Game State.

## 10.5 Player Panel

`PlayerPanel.jsx` menampilkan:

- Nama pemain.
- Saldo.
- Posisi.
- Status aktif.
- Status penjara.
- Kepemilikan aset.
- Informasi bangunan.
- Informasi kartu bebas penjara.

## 10.6 Dialog Management

`ActionModal.jsx` menjadi pengelola dialog utama.

Dialog khusus memiliki tanggung jawab masing-masing:

- Property Modal.
- Auction Modal.
- Card Modal.
- Jail Modal.
- Stock Market Modal.
- Bankruptcy Modal.

Dialog hanya menampilkan pilihan yang diizinkan oleh aturan permainan.

## 10.7 UI and Domain Separation

Komponen visual tidak boleh:

- Menghitung sendiri nilai sewa.
- Mengurangi saldo secara langsung.
- Menentukan pemenang.
- Mengubah kepemilikan properti secara langsung.
- Menentukan hasil kartu.
- Mengubah status penjara tanpa validasi.

Komponen visual hanya mengirimkan permintaan aksi kepada sistem permainan dan menampilkan hasilnya.

---

# 11. PERSISTENCE ARCHITECTURE

## 11.1 Storage Strategy

MVP menggunakan penyimpanan lokal browser.

Tujuan:
- Menyimpan permainan aktif.
- Melanjutkan permainan sebelumnya.
- Memulihkan kondisi permainan setelah browser ditutup atau halaman dimuat ulang.

Tidak diperlukan backend atau database eksternal.

## 11.2 Data yang Disimpan

Penyimpanan mencakup:

- Identitas permainan.
- Versi format penyimpanan.
- Konfigurasi permainan.
- Seluruh data pemain.
- Saldo.
- Posisi pion.
- Kepemilikan aset.
- Jumlah bangunan.
- Status hipotek.
- Status penjara.
- Kondisi dadu dan giliran.
- Fase permainan.
- Urutan deck kartu.
- Kartu yang dimiliki.
- Transaksi yang belum selesai.
- Riwayat aktivitas.

## 11.3 Save and Resume

Pemain harus dapat:

1. Memulai permainan baru.
2. Menyimpan permainan.
3. Melanjutkan permainan yang tersimpan.
4. Menghapus permainan tersimpan setelah konfirmasi.
5. Memulai ulang permainan setelah konfirmasi.

## 11.4 Storage Validation

Data yang dipulihkan harus diperiksa.

Pemeriksaan meliputi:
- Format data.
- Versi penyimpanan.
- Identitas pemain.
- Konsistensi kepemilikan properti.
- Rentang index papan.
- Saldo dan status pemain.
- Status fase permainan.

Jika data tidak valid, aplikasi harus memberikan informasi yang jelas dan tidak melanjutkan permainan dalam kondisi yang tidak konsisten.

---

# 12. ERROR HANDLING AND RECOVERY

Sistem harus menangani kondisi tidak valid tanpa merusak kondisi permainan.

Kategori kondisi:

### 12.1 Invalid Action

Aksi tidak sesuai aturan.

Contoh:
- Membeli properti yang telah dimiliki.
- Membangun rumah tanpa memenuhi persyaratan.
- Menggadaikan properti yang tidak memenuhi syarat.

Respons:
- Aksi ditolak.
- Game State tidak berubah.
- Pemain menerima informasi alasan penolakan.

### 12.2 Insufficient Balance

Saldo pemain tidak cukup.

Respons:
- Memulai proses penyelesaian kewajiban.
- Memberikan kesempatan likuidasi aset sesuai aturan.
- Memproses kebangkrutan jika kewajiban tetap tidak dapat dipenuhi.

### 12.3 Invalid Game State

Kondisi permainan tidak sesuai dengan aturan internal.

Respons:
- Menghentikan aksi yang berpotensi memperburuk kondisi.
- Mencatat kesalahan.
- Memberikan opsi pemulihan jika memungkinkan.

### 12.4 Storage Failure

Penyimpanan gagal atau data rusak.

Respons:
- Menampilkan informasi kegagalan.
- Mempertahankan kondisi permainan yang masih tersedia selama sesi aktif.
- Tidak mengklaim penyimpanan berhasil sebelum operasi selesai.

### 12.5 Interrupted Transaction

Permainan terhenti ketika transaksi belum selesai.

Respons:
- Memulihkan transaksi yang masih pending jika statusnya dapat dipastikan.
- Tidak memproses pembayaran atau efek yang sama dua kali.
- Jika status transaksi tidak dapat dipastikan, hentikan proses dan minta pemulihan yang aman.

---

# 13. RESPONSIVE DESIGN ARCHITECTURE

## 13.1 Desktop

Prioritas:
- Papan permainan besar.
- Sidebar pemain terlihat.
- Riwayat aktivitas mudah dibaca.
- Kontrol permainan mudah dijangkau.

## 13.2 Tablet

Prioritas:
- Papan tetap menjadi fokus.
- Sidebar menyesuaikan ruang.
- Dialog tidak menutupi informasi penting secara berlebihan.

## 13.3 Mobile

Prioritas:
- Papan dapat dilihat tanpa kehilangan informasi penting.
- Kontrol mudah digunakan dengan sentuhan.
- Informasi pemain tetap mudah diakses.
- Dialog sesuai ukuran layar.
- Tidak ada elemen penting yang terpotong.

## 13.4 Visual Consistency

Seluruh perangkat harus mempertahankan identitas visual:

**Nusantara Luxury — Modern Isometric Board Game**

Penggunaan warna, tipografi, ikon, kartu, dan komponen antarmuka harus mengikuti `GAME_DESIGN_CONCEPT.md`.

---

# 14. SECURITY AND DATA INTEGRITY

Walaupun MVP berjalan secara lokal, integritas permainan tetap harus dijaga.

Ketentuan:

1. Seluruh aksi pemain harus melalui validasi aturan.
2. Komponen UI tidak boleh mengubah data permainan secara langsung.
3. Data penyimpanan harus divalidasi sebelum dipulihkan.
4. Aksi transaksi tidak boleh diproses berulang tanpa alasan yang sah.
5. Status pemain bangkrut harus konsisten dengan kepemilikan aset.
6. Permainan yang sudah selesai tidak boleh menerima aksi permainan baru.
7. Data konfigurasi asli tidak boleh berubah akibat manipulasi runtime.
8. Proses penyimpanan dan pemulihan harus mempertahankan konsistensi Game State.

Catatan: keamanan penyimpanan lokal tidak dapat dianggap setara dengan sistem server. Pengguna perangkat tetap dapat memodifikasi data lokalnya. MVP tidak menjanjikan integritas kompetitif untuk permainan online.

---

# 15. TESTING STRATEGY

Pengujian dilakukan berdasarkan aturan dan skenario permainan.

## 15.1 Data Validation Testing

Memastikan:
- Total petak tepat 60.
- Index 0–59 lengkap dan unik.
- Posisi enam petak sudut benar.
- Jumlah kartu tepat 60.
- Pembagian deck tepat 30 Dana Umum dan 30 Kesempatan.
- Referensi kartu sesuai papan.
- Data harga dan sewa tersedia.

## 15.2 Game Rules Testing

Memastikan:
- Pergerakan pion.
- Bonus MULAI.
- Doubles.
- Tiga doubles berturut-turut.
- Pembelian properti.
- Pembayaran sewa.
- Pembangunan rumah dan hotel.
- Hipotek dan penebusan.
- Pengambilan dan efek kartu.
- Pajak.
- Penjara.
- Kebangkrutan.
- Kondisi kemenangan.

## 15.3 State Consistency Testing

Memastikan:
- Saldo tidak berubah tanpa transaksi yang sah.
- Properti hanya memiliki satu pemilik.
- Jumlah bangunan sesuai aturan.
- Status hipotek konsisten.
- Pemain bangkrut tidak mendapatkan giliran.
- Transaksi tidak diproses dua kali.
- Fase permainan selalu valid.

## 15.4 Persistence Testing

Memastikan:
- Permainan dapat disimpan.
- Permainan dapat dipulihkan.
- Kondisi pemain tidak berubah setelah pemulihan.
- Urutan kartu tetap konsisten.
- Transaksi pending tidak dieksekusi berulang.
- Data rusak dapat ditangani.

## 15.5 UI Testing

Memastikan:
- Papan menampilkan seluruh 60 petak.
- Pion berada pada petak yang benar.
- Informasi pemain sesuai Game State.
- Dialog menampilkan pilihan yang benar.
- Tampilan responsif.
- Tidak ada informasi penting yang tertutup atau terpotong.

## 15.6 Scenario Testing

Pengujian harus mencakup skenario permainan nyata:

- Dua pemain menyelesaikan permainan.
- Empat pemain menyelesaikan permainan.
- Pemain bangkrut karena sewa.
- Pemain bangkrut karena kartu.
- Pemain masuk penjara berturut-turut.
- Pemain menggunakan kartu bebas penjara.
- Pemain menggadaikan properti.
- Pemain membangun hotel.
- Pemain menerima pembayaran dari beberapa pemain.
- Pemain menyimpan permainan ketika transaksi telah selesai.
- Pemain melanjutkan permainan setelah browser dimuat ulang.

Dokumen `QA_CHECKLIST.md` menjadi acuan detail pengujian.

---

# 16. NON-FUNCTIONAL REQUIREMENTS

## 16.1 Performance

- Tampilan papan harus responsif.
- Animasi tidak boleh menghambat interaksi.
- Pembaruan state tidak boleh menyebabkan rendering seluruh aplikasi secara tidak perlu.
- Pengelolaan SVG harus mempertimbangkan jumlah elemen visual.
- Penyimpanan lokal tidak boleh mengganggu kelancaran permainan.

## 16.2 Maintainability

- Setiap modul mempunyai tanggung jawab yang jelas.
- Data statis tidak dicampur dengan runtime state.
- Aturan permainan tidak ditempatkan dalam komponen visual.
- Perubahan aturan harus dapat ditelusuri ke modul yang bertanggung jawab.

## 16.3 Usability

- Informasi saldo dan status pemain mudah dibaca.
- Aksi pemain memiliki umpan balik yang jelas.
- Konfirmasi digunakan untuk tindakan yang berisiko.
- Pemain memahami alasan sebuah aksi ditolak.

## 16.4 Accessibility

- Kontras teks harus memadai.
- Informasi penting tidak hanya dibedakan melalui warna.
- Kontrol utama dapat diakses dengan keyboard.
- Dialog memiliki fokus interaksi yang jelas.
- Ukuran teks tetap terbaca pada perangkat kecil.

---

# 17. ARCHITECTURAL DECISIONS

Keputusan arsitektur yang ditetapkan untuk MVP:

| No. | Aspek | Keputusan Final |
|---|---|---|
| 1 | Frontend | React |
| 2 | Build Tool | Vite |
| 3 | Styling | Tailwind CSS |
| 4 | Board Renderer | SVG |
| 5 | Architecture | Modular Frontend |
| 6 | Game Logic | Domain-Based Separation |
| 7 | State | Centralized Game State |
| 8 | Game Flow | Phase-Based State Machine |
| 9 | UI | Component-Based |
| 10 | Dialog | Centralized Dialog Management |
| 11 | Storage | Local Browser Storage |
| 12 | Multiplayer | Local Pass-and-Play |
| 13 | Backend | Tidak digunakan pada MVP |
| 14 | Database | Tidak digunakan pada MVP |
| 15 | Testing | Rule-Based Scenario Testing |

## 17.1 Teknologi yang Tidak Digunakan pada MVP

Untuk menghindari kompleksitas yang tidak diperlukan:

- Tidak menggunakan microservices.
- Tidak menggunakan backend API.
- Tidak menggunakan database eksternal.
- Tidak menggunakan autentikasi online.
- Tidak menggunakan sistem multiplayer online.
- Tidak menggunakan rendering 3D penuh.
- Tidak menambahkan state management library eksternal tanpa kebutuhan yang terbukti.

Penggunaan teknologi tambahan harus memiliki alasan arsitektural yang jelas.

---

# 18. IMPLEMENTATION PHASES

Pengembangan dilakukan bertahap berdasarkan ketergantungan antarbagian.

| Fase | Fokus | Hasil yang Diharapkan |
|---|---|---|
| Phase 1 | Project Foundation | Struktur aplikasi dan kerangka tampilan |
| Phase 2 | Board & Static Data | Papan 60 petak dan data permainan |
| Phase 3 | Core Game State | Pemain, giliran, dadu, dan pergerakan |
| Phase 4 | Property & Economy | Properti, sewa, transaksi, bangunan |
| Phase 5 | Cards & Special Tiles | Kartu dan efek petak khusus |
| Phase 6 | Advanced Game Rules | Penjara, hipotek, lelang, kebangkrutan |
| Phase 7 | Persistence | Simpan dan lanjutkan permainan |
| Phase 8 | UI Refinement | Visual, animasi, responsivitas |
| Phase 9 | QA & Balancing | Pengujian menyeluruh dan penyesuaian ekonomi |

Setiap fase harus memenuhi kriteria pengujian sebelum dilanjutkan ke fase berikutnya.

---

# 19. FINAL ARCHITECTURE PRINCIPLES

Arsitektur Monopoli Nusantara ditetapkan berdasarkan prinsip berikut:

1. Game State merupakan sumber utama kondisi permainan.
2. Game Domain bertanggung jawab terhadap seluruh aturan.
3. UI hanya menampilkan kondisi dan mengirimkan permintaan aksi.
4. Static Data tidak berubah akibat aktivitas permainan.
5. Seluruh transaksi harus tervalidasi.
6. Fase permainan harus berjalan secara konsisten.
7. Riwayat aktivitas harus mencerminkan kejadian sebenarnya.
8. Penyimpanan harus mempertahankan konsistensi kondisi permainan.
9. Papan SVG tidak boleh memiliki tanggung jawab logika permainan.
10. Pengembangan MVP harus mengutamakan kesederhanaan dan kestabilan.

---

# 20. FINAL STATUS

**ARCHITECTURE.md v1.1 — Final Architecture Baseline**

Arsitektur ini menjadi acuan teknis utama pengembangan Monopoli Nusantara Indonesian Hexagon Edition — 60 Tiles.

Dokumen ini dinyatakan siap menjadi dasar implementasi setelah seluruh dokumen acuan berikut konsisten:

- `GAME_DESIGN_CONCEPT.md`
- `CARDS_DATA.md`
- `GAME_RULES.md`
- `ARCHITECTURE.md`

Perubahan terhadap keputusan arsitektur harus disertai alasan, dampak terhadap modul terkait, serta penyesuaian dokumentasi.

**Prinsip akhir:**

Monopoli Nusantara dibangun sebagai permainan browser modular yang mengutamakan konsistensi aturan, kestabilan state, pengalaman bermain, dan kemudahan pengembangan jangka panjang.