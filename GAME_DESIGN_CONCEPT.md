# GAME DESIGN CONCEPT: MONOPOLI NUSANTARA
**Indonesian Hexagon Edition — 60 Tiles**

- **Dokumen:** `GAME_DESIGN_CONCEPT.md`
- **Versi:** 1.1 (Locked 60-Tile Mapping)
- **Status:** Siap Eksekusi (Fase 1)
- **Platform:** Web Application (React + Vite + Tailwind CSS)
- **Rendering:** SVG-Based Hexagon Board Renderer
- **Visual Direction:** Stylized 3D / Isometric Board Game (*Nusantara Luxury*)

---

## 1. PROJECT OVERVIEW
**Monopoli Nusantara** adalah permainan papan digital berbasis web yang mengadaptasi mekanisme Monopoli klasik dengan identitas geografis, budaya, dan ekonomi Indonesia. Papan berbentuk **Segi Enam (Regular Hexagon)** dengan total **60 petak** yang mengelilingi enam sisi papan.

### Prinsip Desain
1. **Indonesian Identity:** Lokasi, transportasi, utilitas, dan kartu mencerminkan Indonesia dari Sumatera hingga Papua.
2. **Visual Immersion:** Tampilan seperti *board game* fisik premium (*wooden tabletop & stylized 3D*).
3. **Readable Interface:** Teks nama petak dan harga di ke-6 sisi wajib terbaca jelas (tidak terbalik).
4. **Responsive Experience:** Papan SVG beradaptasi mulus di layar desktop tanpa terpotong.
5. **Scalable Architecture:** Memisahkan data (`boardData.js`, `cardsData.js`), logika (`useGameLogic.js`), dan UI komponen.

---

## 2. COLOR SYSTEM (NUSANTARA LUXURY)
### 2.1 Primary Palette
| Token | Hex | Penggunaan |
|---|---|---|
| Primary Background | `#101B1B` | Background utama aplikasi |
| Secondary Background | `#172522` | Sidebar / Player Panel / Header |
| Board Surface | `#E8DCC3` | Permukaan dasar papan kayu/krem |
| Board Border | `#A88A5D` | Garis tepi & ketebalan papan |
| Emerald | `#1F5C49` | Aksen identitas utama |
| Gold | `#D9B56D` | Aksen premium & badge |
| White | `#FFFDF8` | Permukaan petak reguler |
| Text Primary | `#F8FAF8` | Teks utama (dark mode) |
| Text Secondary | `#94A3B8` | Teks pendukung |

### 2.2 Property Color Groups (10 Kelompok)
| Group | Warna | Hex | Harga Dasar | Harga Bangun Rumah |
|---|---|---|---|---|
| Brown | Cokelat | `#8B5A3C` | Rp600.000 | Rp500.000 |
| Light Blue | Biru Muda | `#65C9E8` | Rp900.000 | Rp500.000 |
| Pink | Merah Muda | `#D96BB5` | Rp1.200.000 | Rp1.000.000 |
| Orange | Oranye | `#EF913F` | Rp1.500.000 | Rp1.000.000 |
| Red | Merah | `#E64B4B` | Rp1.800.000 | Rp1.500.000 |
| Yellow | Kuning | `#E8C547` | Rp2.200.000 | Rp1.500.000 |
| Green | Hijau | `#399C70` | Rp2.700.000 | Rp2.000.000 |
| Dark Blue | Biru Tua | `#4268C5` | Rp3.200.000 | Rp2.000.000 |
| Purple | Ungu | `#8B69CB` | Rp3.800.000 | Rp2.500.000 |
| Gold | Emas | `#C99A36` | Rp4.500.000 | Rp3.000.000 |

### 2.3 Special Tile Colors
- **Start:** `#D9A441`
- **Jail:** `#E8E8E8`
- **Free Parking:** `#4B9B86`
- **Terminal Mudik:** `#D98C42`
- **Go To Jail:** `#D75C54`
- **Stock Market:** `#536EAF`
- **Station / Transport:** `#A7A7A7`
- **Utility:** `#6C7A89`
- **Chance (Kesempatan):** `#E99A45`
- **Community Chest (Dana Umum):** `#42A58C`
- **Tax (Pajak):** `#C95C5C`

---

## 3. BOARD GEOMETRY & DISTRIBUTION
- **Bentuk:** Regular Hexagon (6 sisi).
- **Total Petak:** **60 petak** (`0`–`59`), bergerak **berlawanan arah jarum jam** mulai dari indeks `0`.
- **Komposisi:**
  - `6` Corner Tiles (indeks kelipatan 10)
  - `30` Property Tiles (10 kelompok warna × 3 kota)
  - `6` Station / Bandara / Pelabuhan (1 di tiap sisi)
  - `3` Utility Tiles (PLN, PDAM, Telkom)
  - `6` Community Chest (Dana Umum)
  - `6` Chance (Kesempatan)
  - `3` Tax Tiles (Pajak)

---

## 4. FINAL 60-TILE MAPPING (INDEX 0–59)

### Sisi 1 (Index 0–9) — Sumatera & Awal Jawa
| Index | Nama Petak | Tipe / Kelompok | Harga |
|---|---|---|---|
| 0 | MULAI (START) | Corner (`#D9A441`) | Gaji Rp2.000.000 |
| 1 | Padang | Property (Brown `#8B5A3C`) | Rp600.000 |
| 2 | Dana Umum | Community Chest | — |
| 3 | Palembang | Property (Brown `#8B5A3C`) | Rp600.000 |
| 4 | Pajak Penghasilan | Tax | Bayar Rp1.500.000 |
| 5 | Pelabuhan Bakauheni | Station | Rp2.000.000 |
| 6 | Medan | Property (Brown `#8B5A3C`) | Rp700.000 |
| 7 | Kesempatan | Chance | — |
| 8 | Bogor | Property (Light Blue `#65C9E8`) | Rp900.000 |
| 9 | Depok | Property (Light Blue `#65C9E8`) | Rp900.000 |

### Sisi 2 (Index 10–19) — Jawa Barat & Jawa Tengah
| Index | Nama Petak | Tipe / Kelompok | Harga |
|---|---|---|---|
| 10 | Penjara / Hanya Lewat | Corner (`#E8E8E8`) | — |
| 11 | Cirebon | Property (Light Blue `#65C9E8`) | Rp1.000.000 |
| 12 | PLN | Utility | Rp1.500.000 |
| 13 | Bandung | Property (Pink `#D96BB5`) | Rp1.200.000 |
| 14 | Dana Umum | Community Chest | — |
| 15 | Stasiun Gambir | Station | Rp2.000.000 |
| 16 | Semarang | Property (Pink `#D96BB5`) | Rp1.200.000 |
| 17 | Surakarta (Solo) | Property (Pink `#D96BB5`) | Rp1.300.000 |
| 18 | Kesempatan | Chance | — |
| 19 | Yogyakarta | Property (Orange `#EF913F`) | Rp1.500.000 |

### Sisi 3 (Index 20–29) — Jawa Timur & Kalimantan
| Index | Nama Petak | Tipe / Kelompok | Harga |
|---|---|---|---|
| 20 | Parkir Bebas | Corner (`#4B9B86`) | — |
| 21 | Malang | Property (Orange `#EF913F`) | Rp1.500.000 |
| 22 | Surabaya | Property (Orange `#EF913F`) | Rp1.600.000 |
| 23 | Dana Umum | Community Chest | — |
| 24 | Pontianak | Property (Red `#E64B4B`) | Rp1.800.000 |
| 25 | Bandara Juanda | Station | Rp2.000.000 |
| 26 | Banjarmasin | Property (Red `#E64B4B`) | Rp1.800.000 |
| 27 | PBB (Pajak Bumi & Bangunan) | Tax | Bayar Rp1.000.000 |
| 28 | Balikpapan | Property (Red `#E64B4B`) | Rp2.000.000 |
| 29 | Kesempatan | Chance | — |

### Sisi 4 (Index 30–39) — Sulawesi
| Index | Nama Petak | Tipe / Kelompok | Harga |
|---|---|---|---|
| 30 | Terminal Mudik / Bonus Tol | Corner (`#D98C42`) | Bonus Rp500.000 |
| 31 | Palu | Property (Yellow `#E8C547`) | Rp2.200.000 |
| 32 | PDAM | Utility | Rp1.500.000 |
| 33 | Manado | Property (Yellow `#E8C547`) | Rp2.200.000 |
| 34 | Dana Umum | Community Chest | — |
| 35 | Bandara Sultan Hasanuddin | Station | Rp2.000.000 |
| 36 | Makassar | Property (Yellow `#E8C547`) | Rp2.400.000 |
| 37 | Mataram | Property (Green `#399C70`) | Rp2.700.000 |
| 38 | Kesempatan | Chance | — |
| 39 | Lombok | Property (Green `#399C70`) | Rp2.700.000 |

### Sisi 5 (Index 40–49) — Bali, Nusa Tenggara, Maluku & Papua
| Index | Nama Petak | Tipe / Kelompok | Harga |
|---|---|---|---|
| 40 | Masuk Penjara | Corner (`#D75C54`) | Langsung ke Index 10 |
| 41 | Denpasar (Bali) | Property (Green `#399C70`) | Rp2.900.000 |
| 42 | Dana Umum | Community Chest | — |
| 43 | Ambon | Property (Dark Blue `#4268C5`) | Rp3.200.000 |
| 44 | Telkom Indonesia | Utility | Rp1.500.000 |
| 45 | Bandara Ngurah Rai | Station | Rp2.000.000 |
| 46 | Jayapura | Property (Dark Blue `#4268C5`) | Rp3.200.000 |
| 47 | Sorong | Property (Dark Blue `#4268C5`) | Rp3.400.000 |
| 48 | Kesempatan | Chance | — |
| 49 | Labuan Bajo | Property (Purple `#8B69CB`) | Rp3.800.000 |

### Sisi 6 (Index 50–59) — Destinasi & Kawasan Elit Jakarta
| Index | Nama Petak | Tipe / Kelompok | Harga |
|---|---|---|---|
| 50 | Zona Pasar Saham | Corner (`#536EAF`) | Area Bonus/Investasi |
| 51 | Ubud (Bali) | Property (Purple `#8B69CB`) | Rp3.800.000 |
| 52 | Raja Ampat | Property (Purple `#8B69CB`) | Rp4.000.000 |
| 53 | Dana Umum | Community Chest | — |
| 54 | Pajak Barang Mewah | Tax | Bayar Rp2.000.000 |
| 55 | Bandara Soekarno-Hatta | Station | Rp2.000.000 |
| 56 | Menteng (Jakarta) | Property (Gold `#C99A36`) | Rp4.500.000 |
| 57 | Kesempatan | Chance | — |
| 58 | Sudirman (Jakarta) | Property (Gold `#C99A36`) | Rp4.500.000 |
| 59 | SCBD (Jakarta) | Property (Gold `#C99A36`) | Rp5.000.000 |

---

## 5. CENTRAL BOARD DESIGN & LAYOUT
Area tengah papan SVG terbagi menjadi 3 zona:
1. **Branding Area:** Logo/Judul **MONOPOLI NUSANTARA**, badge `Edisi 60 Petak`, dan tagline *"Jelajahi. Investasikan. Kuasai Nusantara."*
2. **Card Area:** Dua placeholder tumpukan kartu **Dana Umum** (`#42A58C`) dan **Kesempatan** (`#E99A45`).
3. **Game Interaction Area (Placeholder Fase 1):** Disediakan untuk animasi dadu, *turn indicator*, dan *game log* pada Fase 2.

---

## 6. DEVELOPMENT ROADMAP (FASE 1–5)
- **Fase 1 (Saat Ini):** Data Foundation (`src/data/boardData.js`) & Static Board UI (`Board.jsx` SVG Hexagon + `PlayerPanel.jsx` untuk 4 pemain dummy dengan saldo awal `Rp20.000.000`).
- **Fase 2:** Turn Engine, Lempar Dadu, Pergerakan Pion `0–59` (gaji `Rp2.000.000` saat lewat `MULAI`), aturan dadu kembar.
- **Fase 3:** Jual-beli tanah, pembayaran sewa otomatis (termasuk Stasiun & Utilitas), pajak, dan mekanisme Penjara.
- **Fase 4:** Kartu **Dana Umum** & **Kesempatan** versi Indonesia (`src/data/cardsData.js`).
- **Fase 5:** Bangun Rumah/Hotel, Hipotek (gadai 50%), Lelang, Trade, Deteksi Bangkrut, dan Layar Pemenang.

---

## 7. TECHNICAL IMPLEMENTATION NOTES (FASE 1)
1. **Struktur File:**
   - `src/data/boardData.js` — Array `BOARD_DATA` (60 objek lengkap dengan `id`, `name`, `region`, `type`, `color`, `price`, `rent` 6 level, `houseCost`).
   - `src/components/Board.jsx` — Renderer SVG `viewBox="0 0 1200 1200"` dengan layer bayangan, ketebalan papan kayu (*board rim*), 60 petak yang diposisikan via trigonometri (`60°` per sisi), dan area tengah.
   - `src/components/PlayerPanel.jsx` — Sidebar dark mode (`#172522`) untuk 4 pemain dummy.
   - `src/App.jsx` — Menggabungkan papan dan sidebar dalam 1 layar desktop responsif.
2. **Keterbacaan Teks SVG:**
   - Gunakan rotasi kondisional (`+180°`) pada sisi bagian bawah/samping agar nama kota tidak tampil terbalik.