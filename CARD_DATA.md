# CARDS DATA SPECIFICATION: MONOPOLI NUSANTARA
**Indonesian Hexagon Edition — 60 Tiles**

- **Dokumen:** `CARDS_DATA.md`
- **Versi:** 2.1 (Final Approved Baseline)
- **Acuan:** `GAME_DESIGN_CONCEPT.md` v1.1
- **Target Implementasi:** `src/data/cardsData.js` (Fase 4)
- **Total Kartu:** 60 Kartu (30 **Dana Umum** + 30 **Kesempatan**)

---

## 1. IDENTITAS & ARAH VISUAL DECK

### 1.1 Dana Umum (`#42A58C` — Emerald Green)
- **Tema:** Kehidupan sehari-hari masyarakat Indonesia (keluarga, pendidikan, kesehatan, UMKM, kegiatan sosial, pajak, dan penghasilan).
- **Nuansa Visual:** Elegan, membumi, aksen emas dan ivory, ilustrasi semi-3D / 2.5D modern board game.

### 1.2 Kesempatan (`#E99A45` — Warm Orange)
- **Tema:** Dinamika perjalanan antarkota, pariwisata Nusantara, investasi, proyek infrastruktur nasional, dan risiko bisnis.
- **Nuansa Visual:** Dinamis, eksploratif, aksen emas dan ivory, ilustrasi semi-3D / 2.5D modern board game.

---

## 2. KONTRAK `actionType` & ATURAN KHUSUS (`useGameLogic.js`)

| `actionType` | Parameter | Aturan Eksekusi |
|---|---|---|
| `RECEIVE` | `amount` (number) | Tambah saldo pemain dari Bank. |
| `PAY` | `amount` (number) | Kurangi saldo pemain ke Bank. |
| `RECEIVE_FROM_ALL` | `amount` (number) | Semua pemain **aktif lain** membayar `amount` ke pemain aktif (tidak menghitung diri sendiri). |
| `PAY_TO_ALL` | `amount` (number) | Pemain aktif membayar `amount` ke semua pemain **aktif lain** (cek kecukupan dana & bangkrut jika kurang). |
| `MOVE_TO` | `targetIndex` (0–59), `passStartBonus` (bool), `directBonus` (number, opsional) | Pindahkan pion ke `targetIndex`. Jika `targetIndex === 0`, gunakan `passStartBonus: false` dan `directBonus: 2000000` agar bonus hanya cair **1×**. Jika `targetIndex !== 0` dan `passStartBonus: true`, cairkan Rp2.000.000 hanya bila `targetIndex < currentIndex`. |
| `MOVE_RELATIVE` | `steps` (number) | Geser pion menggunakan modulo aman: `((currentIndex + steps) % 60 + 60) % 60`. |
| `MOVE_NEAREST` | `targetType` (`station` \| `utility`), `rentMultiplier` (number) | Maju ke fasilitas terdekat searah permainan (`station`: `5,15,25,35,45,55` \| `utility`: `12,32,44`). Jika melewati `0`, terima Rp2.000.000. Jika kosong, pemain boleh membeli; jika milik lawan, bayar sewa sesuai aturan × `rentMultiplier`. |
| `GO_TO_JAIL` | `targetIndex: 10` | Langsung pindah ke indeks `10`, set `inJail = true`. **Tidak** mendapat bonus melewati `MULAI`. |
| `GET_OUT_OF_JAIL` | — | Simpan kartu ke `player.getOutOfJailCards`. **Jangan** dikembalikan ke deck sampai digunakan/dijual ke pemain lain. |
| `REPAIR` | `perHouse` (number), `perHotel` (number) | Hitung seluruh rumah & hotel milik pemain aktif. Jika tidak punya bangunan, biaya = `0`. |

---

## 3. KARTU DANA UMUM (30 KARTU — `#42A58C`)

| ID | Judul | Teks Kartu | `actionType` | Parameter |
|---|---|---|---|---|
| `cc_01` | THR Cair! | Maju langsung ke petak **MULAI** (`0`). Terima **Rp2.000.000**. | `MOVE_TO` | `{ targetIndex: 0, passStartBonus: false, directBonus: 2000000 }` |
| `cc_02` | Salah Transfer Bank | Kesalahan sistem e-banking menguntungkanmu. Terima **Rp1.800.000**. | `RECEIVE` | `{ amount: 1800000 }` |
| `cc_03` | Biaya Rumah Sakit | Rawat inap mendadak di luar tanggungan asuransi. Bayar **Rp1.000.000**. | `PAY` | `{ amount: 1000000 }` |
| `cc_04` | Laba Usaha UMKM | Kedai dan toko online-mu kebanjiran pesanan! Terima **Rp900.000**. | `RECEIVE` | `{ amount: 900000 }` |
| `cc_05` | Surat Keterangan Bebas | **Bebas dari Penjara.** Simpan kartu ini sampai diperlukan. | `GET_OUT_OF_JAIL` | `{}` |
| `cc_06` | Kena Razia! | **Masuk Penjara!** Langsung menuju indeks `10`, tanpa bonus MULAI. | `GO_TO_JAIL` | `{ targetIndex: 10 }` |
| `cc_07` | Dividen Saham | Dapat dividen tahunan saham blue-chip. Terima **Rp1.200.000**. | `RECEIVE` | `{ amount: 1200000 }` |
| `cc_08` | Iuran Warga & Ronda | Iuran kas RT & perbaikan pos lingkungan. Bayar **Rp400.000**. | `PAY` | `{ amount: 400000 }` |
| `cc_09` | Hari Ulang Tahun | Selamat ulang tahun! Terima kado **Rp200.000** dari setiap pemain lain. | `RECEIVE_FROM_ALL` | `{ amount: 200000 }` |
| `cc_10` | Undian 17 Agustusan | Menang doorprize jalan sehat tingkat kelurahan! Terima **Rp1.250.000**. | `RECEIVE` | `{ amount: 1250000 }` |
| `cc_11` | Uang Pangkal Sekolah | Biaya masuk sekolah & perlengkapan baru. Bayar **Rp1.200.000**. | `PAY` | `{ amount: 1200000 }` |
| `cc_12` | Renovasi Rumah | Pengecatan ulang & perbaikan atap. Bayar **Rp350.000/rumah** dan **Rp1.100.000/hotel**. | `REPAIR` | `{ perHouse: 350000, perHotel: 1100000 }` |
| `cc_13` | Warisan Keluarga | Menerima bagian dana warisan tanah di kampung halaman. Terima **Rp1.500.000**. | `RECEIVE` | `{ amount: 1500000 }` |
| `cc_14` | Servis Kendaraan | Ganti oli, ban, dan servis rutin di bengkel resmi. Bayar **Rp550.000**. | `PAY` | `{ amount: 550000 }` |
| `cc_15` | Bantuan Pemerintah | Mendapat subsidi & insentif modal usaha kecil. Terima **Rp800.000**. | `RECEIVE` | `{ amount: 800000 }` |
| `cc_16` | Dana Sosial | Sumbangan kemanusiaan & bakti sosial warga. Bayar **Rp350.000**. | `PAY` | `{ amount: 350000 }` |
| `cc_17` | Panen Raya | Hasil pertanian dan agrobisnis melimpah. Terima **Rp1.300.000**. | `RECEIVE` | `{ amount: 1300000 }` |
| `cc_18` | Kenaikan Bahan Pokok | Pengeluaran belanja bulanan keluarga melonjak. Bayar **Rp500.000**. | `PAY` | `{ amount: 500000 }` |
| `cc_19` | Reimburse Kantor Cair | Klaim perjalanan dinas akhirnya dibayarkan. Terima **Rp750.000**. | `RECEIVE` | `{ amount: 750000 }` |
| `cc_20` | Amplop Kondangan | Musim nikahan tiba! Bayar **Rp150.000** ke setiap pemain lain. | `PAY_TO_ALL` | `{ amount: 150000 }` |
| `cc_21` | Pajak Kendaraan Tahunan | Waktunya bayar STNK & perpanjang plat nomor. Bayar **Rp650.000**. | `PAY` | `{ amount: 650000 }` |
| `cc_22` | Jual Barang Preloved | Koleksi lamamu laku cepat di grup komunitas! Terima **Rp450.000**. | `RECEIVE` | `{ amount: 450000 }` |
| `cc_23` | Arisan Keluarga | Giliran namamu keluar di arisan bulan ini! Terima **Rp250.000** dari setiap pemain lain. | `RECEIVE_FROM_ALL` | `{ amount: 250000 }` |
| `cc_24` | Tagihan Listrik & Air | Pemakaian listrik & air bulan ini naik drastis. Bayar **Rp450.000**. | `PAY` | `{ amount: 450000 }` |
| `cc_25` | Sewa Billboard | Lahan kosongmu disewa untuk papan iklan. Terima **Rp1.100.000**. | `RECEIVE` | `{ amount: 1100000 }` |
| `cc_26` | Perbaikan Drainase | Pembersihan saluran air setelah hujan deras. Bayar **Rp250.000/rumah** dan **Rp850.000/hotel**. | `REPAIR` | `{ perHouse: 250000, perHotel: 850000 }` |
| `cc_27` | Cashback Poin Belanja | Poin kartu kredit ditukar jadi saldo tunai. Terima **Rp400.000**. | `RECEIVE` | `{ amount: 400000 }` |
| `cc_28` | Denda Keterlambatan | Lupa bayar tagihan tepat waktu. Bayar denda **Rp300.000**. | `PAY` | `{ amount: 300000 }` |
| `cc_29` | Honor Pembicara | Diundang menjadi narasumber workshop nasional. Terima **Rp950.000**. | `RECEIVE` | `{ amount: 950000 }` |
| `cc_30` | Iuran BPJS & Asuransi | Pembayaran premi kesehatan tahunan keluarga. Bayar **Rp700.000**. | `PAY` | `{ amount: 700000 }` |

---

## 4. KARTU KESEMPATAN (30 KARTU — `#E99A45`)

| ID | Judul | Teks Kartu | `actionType` | Parameter |
|---|---|---|---|---|
| `ch_01` | Meeting di Pusat Bisnis | Maju ke **SCBD (Jakarta)** (`59`). Jika lewat MULAI, terima Rp2.000.000. | `MOVE_TO` | `{ targetIndex: 59, passStartBonus: true }` |
| `ch_02` | Liburan ke Kota Pelajar | Maju ke **Yogyakarta** (`19`). Jika lewat MULAI, terima Rp2.000.000. | `MOVE_TO` | `{ targetIndex: 19, passStartBonus: true }` |
| `ch_03` | Tilang Elektronik | Kena kamera ETLE di jalan protokol. Bayar denda **Rp300.000**. | `PAY` | `{ amount: 300000 }` |
| `ch_04` | Macet & Pengalihan Arus | Jalanan macet karena proyek galian. **Mundur 3 langkah.** | `MOVE_RELATIVE` | `{ steps: -3 }` |
| `ch_05` | Perjalanan Dinas Cepat | Maju ke **Stasiun/Bandara/Pelabuhan terdekat**. Jika ada pemilik, bayar sewa **2×**. | `MOVE_NEAREST` | `{ targetType: "station", rentMultiplier: 2 }` |
| `ch_06` | Untung Reksadana | Portofolio investasimu mencairkan imbal hasil tinggi. Terima **Rp1.500.000**. | `RECEIVE` | `{ amount: 1500000 }` |
| `ch_07` | Traktiran Kantor | Terpilih jadi Ketua Panitia! Bayar **Rp250.000** ke setiap pemain lain. | `PAY_TO_ALL` | `{ amount: 250000 }` |
| `ch_08` | Kartu Bebas Penjara | **Bebas dari Penjara.** Simpan kartu ini sampai diperlukan. | `GET_OUT_OF_JAIL` | `{}` |
| `ch_09` | Masuk Penjara! | Kasus administrasi! Langsung menuju **Penjara** (`10`), tanpa bonus MULAI. | `GO_TO_JAIL` | `{ targetIndex: 10 }` |
| `ch_10` | Kembali ke MULAI | Maju langsung ke petak **MULAI** (`0`). Terima **Rp2.000.000**. | `MOVE_TO` | `{ targetIndex: 0, passStartBonus: false, directBonus: 2000000 }` |
| `ch_11` | Trip ke Pulau Dewata | Maju ke **Denpasar (Bali)** (`41`). Jika lewat MULAI, terima Rp2.000.000. | `MOVE_TO` | `{ targetIndex: 41, passStartBonus: true }` |
| `ch_12` | Jalan Berlubang | Pelek penyok setelah lewat jalan berlubang. Bayar perbaikan **Rp500.000**. | `PAY` | `{ amount: 500000 }` |
| `ch_13` | Wisata Bahari Timur | Maju ke **Raja Ampat** (`52`). Jika lewat MULAI, terima Rp2.000.000. | `MOVE_TO` | `{ targetIndex: 52, passStartBonus: true }` |
| `ch_14` | Cek Tagihan Utilitas | Maju ke **Utilitas terdekat** (PLN, PDAM, atau Telkom). | `MOVE_NEAREST` | `{ targetType: "utility", rentMultiplier: 1 }` |
| `ch_15` | Mudik Cepat | Maju ke **Terminal Mudik / Bonus Tol** (`30`). Jika lewat MULAI, terima Rp2.000.000. | `MOVE_TO` | `{ targetIndex: 30, passStartBonus: true }` |
| `ch_16` | Proyek Infrastruktur | Penataan ulang lahan & retribusi bangunan. Bayar **Rp250.000/rumah** dan **Rp1.000.000/hotel**. | `REPAIR` | `{ perHouse: 250000, perHotel: 1000000 }` |
| `ch_17` | Survei Lahan Sumatera | Maju ke **Medan** (`6`). Jika lewat MULAI, terima Rp2.000.000. | `MOVE_TO` | `{ targetIndex: 6, passStartBonus: true }` |
| `ch_18` | Kuliner Akhir Pekan | Maju ke **Bandung** (`13`). Jika lewat MULAI, terima Rp2.000.000. | `MOVE_TO` | `{ targetIndex: 13, passStartBonus: true }` |
| `ch_19` | Bisnis Pelabuhan | Maju ke **Makassar** (`36`). Jika lewat MULAI, terima Rp2.000.000. | `MOVE_TO` | `{ targetIndex: 36, passStartBonus: true }` |
| `ch_20` | Ekspansi Ibu Kota Baru | Maju ke **Balikpapan** (`28`). Jika lewat MULAI, terima Rp2.000.000. | `MOVE_TO` | `{ targetIndex: 28, passStartBonus: true }` |
| `ch_21` | Jalan Tol Bebas Hambatan | Jalanan lancar jaya! **Maju 4 langkah.** | `MOVE_RELATIVE` | `{ steps: 4 }` |
| `ch_22` | Lupa Bawa Dompet | Harus putar balik ke tempat sebelumnya. **Mundur 2 langkah.** | `MOVE_RELATIVE` | `{ steps: -2 }` |
| `ch_23` | Pembukaan Usaha Baru | Cabang baru bisnismu langsung ramai pembeli! Terima **Rp1.100.000**. | `RECEIVE` | `{ amount: 1100000 }` |
| `ch_24` | Ketinggalan Pesawat | Terpaksa membeli tiket baru di bandara. Bayar **Rp1.000.000**. | `PAY` | `{ amount: 1000000 }` |
| `ch_25` | Investasi Daerah | Proyek pariwisata daerahmu sukses besar! Terima **Rp1.600.000**. | `RECEIVE` | `{ amount: 1600000 }` |
| `ch_26` | Perubahan Jalur Rute | Peta memutar arah karena penutupan jalan. **Mundur 5 langkah.** | `MOVE_RELATIVE` | `{ steps: -5 }` |
| `ch_27` | Rapat di Kawasan Elit | Maju ke **Menteng (Jakarta)** (`56`). Jika lewat MULAI, terima Rp2.000.000. | `MOVE_TO` | `{ targetIndex: 56, passStartBonus: true }` |
| `ch_28` | Parkir Liar & Derek | Kendaraan diderek petugas saat belanja! Bayar tebusan **Rp450.000**. | `PAY` | `{ amount: 450000 }` |
| `ch_29` | Kerjasama Startup | Mendapat pendanaan investor lokal! Terima **Rp200.000** dari setiap pemain lain. | `RECEIVE_FROM_ALL` | `{ amount: 200000 }` |
| `ch_30` | Proyek Tender Nasional | Memenangkan tender pengadaan skala nasional! Terima **Rp1.750.000**. | `RECEIVE` | `{ amount: 1750000 }` |

---

## 5. CHECKLIST IMPLEMENTASI `src/data/cardsData.js`
1. Acak masing-masing array menggunakan *Fisher-Yates Shuffle* saat game dimulai.
2. Kartu yang sudah ditarik dimasukkan kembali ke bagian bawah deck, kecuali `GET_OUT_OF_JAIL`.
3. Kartu `GET_OUT_OF_JAIL` kembali ke bagian bawah deck asalnya hanya setelah pemain menggunakannya untuk keluar dari Penjara.