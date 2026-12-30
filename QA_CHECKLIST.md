# QA & UAT CHECKLIST: MONOPOLI NUSANTARA
## Indonesian Hexagon Edition — 60 Tiles

- **Dokumen:** `QA_CHECKLIST.md`
- **Versi:** 1.1 — Final QA Baseline
- **Status:** Approved QA Design Baseline — Pre-Implementation
- **Cakupan:** Fase 1 sampai Fase 9
- **Acuan:**
  - `GAME_DESIGN_CONCEPT.md` v1.1
  - `CARDS_DATA.md` v2.1
  - `GAME_RULES.md` v1.1
  - `ARCHITECTURE.md` v1.1

---

# 1. TUJUAN PENGUJIAN

QA Checklist digunakan untuk memastikan seluruh fitur Monopoli Nusantara berjalan sesuai desain, aturan permainan, dan arsitektur yang telah ditetapkan.

Pengujian mencakup:

- Validasi data permainan.
- Tampilan papan dan antarmuka.
- Pergerakan pemain dan sistem giliran.
- Transaksi dan ekonomi permainan.
- Efek kartu.
- Manajemen aset.
- Penjara dan kebangkrutan.
- Penyimpanan dan pemulihan permainan.
- Responsivitas dan pengalaman pengguna.
- Pengujian skenario permainan menyeluruh.

## 1.1 Status Pengujian

Setiap item pengujian menggunakan status:

| Status | Keterangan |
|---|---|
| PENDING | Belum diuji |
| PASS | Berhasil sesuai kriteria |
| FAIL | Tidak sesuai kriteria |
| BLOCKED | Belum dapat diuji karena ketergantungan |
| N/A | Tidak berlaku pada cakupan pengujian |

Pengujian dinyatakan selesai apabila seluruh item wajib berstatus PASS.

Item BLOCKED dan FAIL harus diselesaikan sebelum fitur terkait dinyatakan siap.

---

# 2. FASE 1 — DATA FOUNDATION & STATIC BOARD UI

## 2.1 Validasi Data Papan

- [ ] Total data `boardData.js` tepat 60 petak.
- [ ] Index petak lengkap dari 0 sampai 59.
- [ ] Tidak terdapat duplikasi ID.
- [ ] Tidak terdapat duplikasi index.
- [ ] Seluruh petak memiliki nama dan jenis yang valid.
- [ ] Distribusi petak sesuai:
  - 6 Corner.
  - 30 Property.
  - 6 Station.
  - 3 Utility.
  - 6 Dana Umum.
  - 6 Kesempatan.
  - 3 Tax.
- [ ] Terdapat tepat 10 kelompok warna properti dengan masing-masing 3 kota.
- [ ] Posisi enam petak sudut benar: 0, 10, 20, 30, 40, dan 50.
- [ ] Posisi enam stasiun benar: 5, 15, 25, 35, 45, dan 55.
- [ ] Posisi tiga utilitas benar: 12, 32, dan 44.
- [ ] Posisi tiga pajak benar: 4, 27, dan 54.
- [ ] Harga, tarif sewa, dan biaya pembangunan tersedia sesuai jenis petak.
- [ ] Seluruh referensi kartu menuju index papan yang valid.

## 2.2 Validasi Visual Papan

- [ ] Papan SVG berbentuk Regular Hexagon.
- [ ] Papan simetris dalam `viewBox 1200 × 1200`.
- [ ] Seluruh 60 petak tampil sesuai urutan.
- [ ] Keenam petak sudut tampil pada posisi yang benar.
- [ ] Tidak terdapat petak yang bertumpuk atau memiliki jarak tidak konsisten.
- [ ] Nama kota dan informasi harga tidak terpotong.
- [ ] Orientasi teks pada keenam sisi tetap mudah dibaca.
- [ ] Tidak ada teks yang terbalik 180 derajat.
- [ ] Warna kelompok properti sesuai desain.
- [ ] Warna petak khusus konsisten.
- [ ] Palet Nusantara Luxury diterapkan secara konsisten:
  - `#101B1B`
  - `#172522`
  - `#E8DCC3`
  - `#A88A5D`
  - `#1F5C49`
  - `#D9B56D`
- [ ] Tidak terdapat elemen visual yang keluar dari area papan.

## 2.3 Layout Awal

- [ ] Papan dan Player Panel tampil dengan proporsi yang sesuai pada desktop.
- [ ] Tidak terdapat horizontal overflow pada ukuran layar desktop yang ditargetkan.
- [ ] Informasi pemain dapat dibaca dengan jelas.
- [ ] Kontrol permainan memiliki posisi yang konsisten.
- [ ] Tidak terdapat elemen UI yang saling bertumpuk.

---

# 3. FASE 2 — TURN ENGINE, DICE & PLAYER MOVEMENT

## 3.1 Inisialisasi Permainan

- [ ] Permainan dapat dimulai dengan 2 pemain.
- [ ] Permainan dapat dimulai dengan 3 pemain.
- [ ] Permainan dapat dimulai dengan 4 pemain.
- [ ] Permainan menolak jumlah pemain di luar batas 2–4.
- [ ] Seluruh pemain dimulai pada index 0.
- [ ] Saldo awal setiap pemain tepat Rp20.000.000.
- [ ] Urutan giliran pemain terbentuk dengan benar.
- [ ] Tidak terdapat pemain aktif ganda.
- [ ] Status awal permainan sesuai konfigurasi.

## 3.2 Sistem Dadu

- [ ] Dadu standar menghasilkan nilai 1–6 pada masing-masing dadu.
- [ ] Total hasil dadu dihitung dengan benar.
- [ ] Hasil dadu yang ditampilkan sesuai dengan hasil pergerakan.
- [ ] Doubles terdeteksi dengan benar.
- [ ] Doubles pertama memberikan hak lempar ulang setelah resolusi petak selesai.
- [ ] Doubles kedua memberikan hak lempar ulang setelah resolusi petak selesai.
- [ ] Doubles ketiga berturut-turut mengirim pemain ke Penjara.
- [ ] Pemain tidak memperoleh bonus MULAI ketika dikirim langsung ke Penjara karena tiga doubles.
- [ ] Penghitungan doubles direset setelah kondisi yang mengakhiri rangkaian doubles.

## 3.3 Pergerakan Pion

- [ ] Pergerakan maju sesuai total dadu.
- [ ] Pergerakan melewati index 59 kembali ke index 0 dengan benar.
- [ ] Contoh: posisi 58 ditambah 5 langkah menghasilkan index 3.
- [ ] Melewati MULAI memberikan gaji Rp2.000.000 tepat satu kali.
- [ ] Berhenti tepat di MULAI memberikan gaji Rp2.000.000 tepat satu kali.
- [ ] Pergerakan yang melewati sekaligus berhenti di MULAI tidak memberikan bonus ganda.
- [ ] Pergerakan mundur tidak memberikan bonus MULAI kecuali aturan efek tertentu menetapkannya.
- [ ] Perpindahan langsung ke Penjara tidak memberikan bonus MULAI.
- [ ] Posisi pion tidak pernah menghasilkan index di luar 0–59.
- [ ] Animasi pion berakhir pada posisi yang sesuai dengan Game State.

## 3.4 Validasi Giliran

- [ ] Hanya pemain aktif yang dapat melakukan aksi permainan.
- [ ] Pemain tidak dapat melempar dadu ketika transaksi wajib belum selesai.
- [ ] Pemain tidak dapat mengakhiri giliran ketika masih ada kewajiban transaksi.
- [ ] Pemain bangkrut tidak mendapatkan giliran.
- [ ] Giliran tambahan hanya diberikan ketika memenuhi aturan doubles.
- [ ] Pergantian giliran berjalan sesuai urutan pemain aktif.

---

# 4. FASE 3 — TRANSAKSI, SEWA, PAJAK & PENJARA

## 4.1 Pembelian Properti

- [ ] Berhenti pada properti kosong menampilkan pilihan Beli atau Lewati.
- [ ] Pembelian hanya berhasil apabila saldo mencukupi.
- [ ] Saldo berkurang sesuai harga pembelian.
- [ ] Kepemilikan properti berpindah kepada pembeli.
- [ ] Properti yang telah dimiliki tidak dapat dibeli kembali.
- [ ] Pemain tidak dapat membeli properti ketika transaksi sebelumnya belum selesai.
- [ ] Pemilihan Lewati tidak mengubah saldo atau kepemilikan.
- [ ] Properti yang dilewati tetap tersedia sesuai aturan mode permainan.

## 4.2 Sewa Properti

- [ ] Properti belum monopoli menggunakan `rent[0]`.
- [ ] Monopoli tanpa bangunan menggunakan 2 × `rent[0]`.
- [ ] Properti dengan bangunan menggunakan tarif sesuai level bangunan.
- [ ] Properti dengan hipotek aktif tidak menghasilkan sewa.
- [ ] Sewa dibayarkan kepada pemilik yang benar.
- [ ] Saldo penyewa dan penerima berubah sesuai nominal transaksi.
- [ ] Pembayaran sewa tidak diproses dua kali.

## 4.3 Sewa Stasiun

- [ ] Satu stasiun menghasilkan Rp250.000.
- [ ] Dua stasiun menghasilkan Rp500.000.
- [ ] Tiga stasiun menghasilkan Rp1.000.000.
- [ ] Empat stasiun menghasilkan Rp1.500.000.
- [ ] Lima stasiun menghasilkan Rp2.000.000.
- [ ] Enam stasiun menghasilkan Rp3.000.000.
- [ ] Stasiun yang digadaikan tidak dihitung sebagai stasiun aktif untuk penentuan sewa sesuai aturan final.
- [ ] Sewa diterima pemilik stasiun yang benar.

## 4.4 Sewa Utilitas

- [ ] Satu utilitas menggunakan total dadu × Rp40.000.
- [ ] Dua utilitas menggunakan total dadu × Rp100.000.
- [ ] Tiga utilitas menggunakan total dadu × Rp200.000.
- [ ] Perhitungan menggunakan hasil dadu yang relevan dengan transaksi.
- [ ] Utilitas yang digadaikan tidak dihitung sebagai utilitas aktif.
- [ ] Pembayaran diterima pemilik yang benar.

## 4.5 Pajak

- [ ] Ketiga petak pajak terdeteksi pada index 4, 27, dan 54.
- [ ] Pemain wajib membayar pajak ketika berhenti pada petak pajak.
- [ ] Pajak dibayarkan kepada Bank.
- [ ] Saldo berkurang sesuai nominal pajak yang ditetapkan dalam `GAME_RULES.md`.
- [ ] Pajak tidak dihitung berdasarkan kepemilikan properti kecuali aturan menetapkannya.
- [ ] Pembayaran pajak tercatat dalam Activity Log.
- [ ] Pemain yang tidak mampu membayar masuk ke proses penyelesaian kewajiban.

**Catatan:** nominal pajak wajib ditetapkan di `GAME_RULES.md` sebelum pengujian nominal dinyatakan PASS.

## 4.6 Petak Khusus

- [ ] Berhenti di index 20 (Parkir Bebas) tidak menghasilkan penalti atau bonus.
- [ ] Berhenti di index 30 (Terminal Mudik) memberikan Rp500.000.
- [ ] Melewati index 30 tidak memberikan bonus Terminal Mudik.
- [ ] Berhenti di index 50 (Zona Pasar Saham) menampilkan pilihan sesuai aturan.
- [ ] Pilihan Dividen Aman memberikan Rp750.000.
- [ ] Pilihan Investasi menggunakan hasil dadu sesuai rentang yang ditetapkan.
- [ ] Setiap hasil investasi memberikan dampak sesuai tabel risiko dan imbal hasil yang telah ditetapkan.
- [ ] Pemain tidak dapat mengambil kedua pilihan sekaligus.
- [ ] Efek petak khusus hanya diproses satu kali untuk satu kunjungan.

**Catatan:** tabel hasil investasi, termasuk rentang dadu dan nominal untung/rugi, harus dikunci di `GAME_RULES.md` sebelum pengujian dinyatakan PASS.

## 4.7 Penjara

- [ ] Berhenti normal pada index 10 berstatus Just Visiting.
- [ ] Petak Go To Jail mengirim pemain ke index 10.
- [ ] Status `inJail` aktif ketika pemain dikirim ke penjara.
- [ ] Pemain dapat memilih membayar Rp500.000.
- [ ] Pemain dapat menggunakan kartu Bebas Penjara.
- [ ] Pemain dapat mencoba memperoleh doubles sesuai batas aturan.
- [ ] Pemain memiliki maksimal tiga kesempatan sesuai aturan penjara.
- [ ] Kegagalan pada kesempatan ketiga mewajibkan pembayaran Rp500.000.
- [ ] Setelah keluar dari penjara, pemain bergerak sesuai ketentuan hasil dadu.
- [ ] Pemain dalam penjara tetap dapat menerima sewa.
- [ ] Pemain dalam penjara tetap dapat mengelola aset sesuai aturan.
- [ ] Status penjara dihapus setelah berhasil keluar.
- [ ] Pemain tidak melakukan pergerakan normal selama masih berstatus dipenjara.

---

# 5. FASE 4 — DANA UMUM & KESEMPATAN

## 5.1 Validasi Deck

- [ ] Terdapat tepat 30 kartu Dana Umum.
- [ ] Terdapat tepat 30 kartu Kesempatan.
- [ ] Setiap kartu memiliki ID unik.
- [ ] Setiap kartu memiliki nama dan deskripsi.
- [ ] Setiap kartu memiliki tipe aksi yang valid.
- [ ] Seluruh referensi tujuan kartu sesuai index papan.
- [ ] Tidak terdapat kartu dengan parameter efek yang tidak lengkap.
- [ ] Pengacakan deck berjalan dengan metode Fisher-Yates.
- [ ] Urutan deck tetap konsisten selama permainan tersimpan dan dipulihkan.

## 5.2 Pengambilan Kartu

- [ ] Berhenti pada petak Dana Umum mengambil kartu dari deck Dana Umum.
- [ ] Berhenti pada petak Kesempatan mengambil kartu dari deck Kesempatan.
- [ ] Kartu ditampilkan kepada pemain.
- [ ] Efek kartu diproses sesuai definisi.
- [ ] Kartu biasa dikembalikan ke bagian bawah deck setelah selesai.
- [ ] Kartu Bebas Penjara tidak langsung dikembalikan ke deck.
- [ ] Deck tetap dapat digunakan setelah kartu terakhir diproses.
- [ ] Tidak terjadi pengambilan kartu ganda dari satu kunjungan petak.

## 5.3 Efek Kartu

- [ ] RECEIVE menambahkan uang sesuai nominal.
- [ ] PAY mengurangi uang sesuai nominal.
- [ ] RECEIVE_FROM_ALL menerima pembayaran dari pemain aktif lain.
- [ ] PAY_TO_ALL membayar pemain aktif lain.
- [ ] Pemain tidak menghitung dirinya sendiri dalam transaksi antarpemain.
- [ ] Pemain bangkrut tidak ikut dalam transaksi.
- [ ] MOVE_TO memindahkan pemain ke index tujuan yang benar.
- [ ] MOVE_RELATIVE menghitung posisi maju atau mundur dengan benar.
- [ ] MOVE_RELATIVE dari index 0, 1, dan 2 menghasilkan index valid ketika bergerak mundur.
- [ ] MOVE_NEAREST memilih petak tujuan terdekat sesuai aturan.
- [ ] Efek stasiun atau utilitas terdekat menggunakan dasar perhitungan sewa yang benar.
- [ ] GO_TO_JAIL mengirim pemain ke index 10 tanpa bonus MULAI.
- [ ] GET_OUT_OF_JAIL masuk ke inventory pemain.
- [ ] Kartu GET_OUT_OF_JAIL dikembalikan ke deck asal setelah digunakan.
- [ ] REPAIR menghitung biaya berdasarkan bangunan yang dimiliki.
- [ ] Efek kartu yang memindahkan pemain memproses petak tujuan sesuai aturan.
- [ ] Kartu yang menyebabkan pembayaran tidak memproses transaksi berulang.
- [ ] Kartu yang mengirim pemain ke MULAI memberikan bonus sesuai ketentuan tepat satu kali.

## 5.4 Pengujian Kartu Khusus

- [ ] `cc_01` dan `ch_10` menuju MULAI sesuai tujuan yang ditetapkan.
- [ ] Bonus MULAI dari kartu tersebut hanya diberikan satu kali sesuai aturan.
- [ ] `cc_05` dan `ch_08` memberikan kartu Bebas Penjara.
- [ ] Kartu Bebas Penjara dapat digunakan pada kondisi yang valid.
- [ ] Kartu tidak dapat digunakan setelah status kepemilikannya tidak lagi tersedia.
- [ ] Kartu tidak dapat digunakan oleh pemain bangkrut.

---

# 6. FASE 5 — BANGUNAN, HIPOTEK & KEBANGKRUTAN

## 6.1 Pembangunan Rumah

- [ ] Pemain harus memiliki seluruh tiga kota dalam kelompok warna.
- [ ] Pemain tidak dapat membangun jika terdapat properti dalam kelompok yang sedang dihipotek.
- [ ] Pembangunan mengikuti aturan pemerataan.
- [ ] Selisih jumlah rumah antarkota dalam satu kelompok tidak lebih dari satu.
- [ ] Jumlah rumah maksimal empat per kota.
- [ ] Saldo pemain mencukupi biaya pembangunan.
- [ ] Saldo berkurang sesuai `houseCost`.
- [ ] Bangunan tampil sesuai kondisi Game State.
- [ ] Bangunan tidak dapat dibangun pada properti yang tidak memenuhi syarat.

## 6.2 Pembangunan Hotel

- [ ] Hotel hanya dapat dibangun setelah seluruh kota dalam kelompok memiliki empat rumah.
- [ ] Pembangunan hotel mengurangi empat rumah pada kota terkait sesuai aturan.
- [ ] Hotel tercatat sebagai level 5.
- [ ] Biaya pembangunan hotel sesuai aturan.
- [ ] Hotel tidak dapat dibangun apabila saldo tidak mencukupi.
- [ ] Tampilan hotel sesuai status aset.

## 6.3 Penjualan Bangunan

- [ ] Penjualan rumah mengembalikan 50% biaya rumah.
- [ ] Penjualan hotel mengikuti aturan konversi bangunan.
- [ ] Penjualan bangunan mengikuti aturan pemerataan.
- [ ] Saldo pemain bertambah sesuai nominal penjualan.
- [ ] Status bangunan diperbarui dengan benar.
- [ ] Penjualan bangunan tercatat dalam Activity Log.

## 6.4 Hipotek

- [ ] Hipotek hanya dapat dilakukan pada properti yang memenuhi syarat.
- [ ] Tidak terdapat bangunan dalam kelompok warna ketika properti digadaikan.
- [ ] Hipotek memberikan 50% harga properti.
- [ ] Properti berstatus mortgaged setelah transaksi.
- [ ] Properti yang dihipotek tidak menghasilkan sewa.
- [ ] Properti yang dihipotek tidak dapat digunakan untuk pembangunan.
- [ ] Hipotek tidak dapat diproses dua kali pada properti yang sama.

## 6.5 Penebusan Hipotek

- [ ] Penebusan hanya dapat dilakukan pada properti yang dihipotek.
- [ ] Biaya penebusan sebesar 55% harga properti.
- [ ] Perhitungan mencakup pokok 50% dan bunga 5% dari harga properti.
- [ ] Saldo pemain mencukupi.
- [ ] Status hipotek dihapus setelah pembayaran berhasil.
- [ ] Properti kembali memenuhi syarat untuk menghasilkan sewa sesuai aturan.

## 6.6 Kebangkrutan

- [ ] Pemain yang tidak mampu membayar masuk proses penyelesaian kewajiban.
- [ ] Pemain mendapatkan kesempatan melikuidasi aset sesuai aturan.
- [ ] Penjualan bangunan diproses dengan benar.
- [ ] Hipotek dapat digunakan apabila memenuhi syarat.
- [ ] Kewajiban tetap diperiksa setelah likuidasi aset.
- [ ] Kebangkrutan kepada Bank mengembalikan aset ke Bank.
- [ ] Kebangkrutan kepada pemain mengalihkan aset kepada kreditur.
- [ ] Status hipotek pada aset yang dialihkan ditangani sesuai aturan.
- [ ] Pemain bangkrut tidak dapat melakukan transaksi baru.
- [ ] Pemain bangkrut tidak mendapatkan giliran.
- [ ] Pemain bangkrut dikeluarkan dari daftar pemain aktif.
- [ ] Kebangkrutan tercatat dalam Activity Log.
- [ ] Permainan berakhir ketika tersisa satu pemain aktif.
- [ ] Layar Pemenang menampilkan pemain yang benar.

---

# 7. FASE 6 — STATE MANAGEMENT & TRANSACTION INTEGRITY

## 7.1 Konsistensi Game State

- [ ] Game State menjadi sumber utama kondisi permainan.
- [ ] Komponen visual tidak mengubah saldo secara langsung.
- [ ] Komponen visual tidak mengubah kepemilikan properti secara langsung.
- [ ] Posisi pion selalu sesuai dengan Game State.
- [ ] Status penjara selalu sesuai dengan Game State.
- [ ] Status pemain bangkrut selalu sesuai dengan kondisi aset dan kewajiban.
- [ ] Tidak terdapat properti dengan lebih dari satu pemilik.
- [ ] Tidak terdapat transaksi yang menyebabkan saldo tidak konsisten.
- [ ] Data statis tidak berubah akibat aktivitas permainan.

## 7.2 Validasi Aksi

- [ ] Aksi tidak valid ditolak.
- [ ] Penolakan aksi tidak mengubah Game State.
- [ ] Pemain tidak dapat menjalankan aksi ketika bukan gilirannya.
- [ ] Pemain tidak dapat melakukan aksi yang tidak sesuai fase.
- [ ] Pemain tidak dapat menjalankan transaksi yang sama dua kali.
- [ ] Pemain tidak dapat melakukan aksi setelah permainan selesai.

## 7.3 Transaction Integrity

- [ ] Transaksi memiliki status yang jelas.
- [ ] Transaksi yang berhasil mengubah saldo dan aset secara konsisten.
- [ ] Transaksi yang gagal tidak meninggalkan perubahan sebagian.
- [ ] Transaksi pending tidak dapat dianggap completed.
- [ ] Transaksi tidak diproses dua kali ketika terjadi pemulihan permainan.
- [ ] Pembayaran antarpemain mencatat pengirim dan penerima yang benar.
- [ ] Pembayaran kepada Bank tidak menambah saldo pemain lain.
- [ ] Setiap perubahan saldo memiliki alasan transaksi yang tercatat.

## 7.4 Game Phase Validation

- [ ] Setiap fase memiliki kondisi masuk dan keluar yang jelas.
- [ ] Pemain tidak dapat melewati transaksi wajib.
- [ ] Fase permainan tidak mengalami perpindahan yang tidak valid.
- [ ] Efek kartu selesai sebelum giliran dilanjutkan.
- [ ] Resolusi petak selesai sebelum giliran tambahan.
- [ ] Game Over menghentikan seluruh aksi permainan.

---

# 8. FASE 7 — PERSISTENCE & GAME RECOVERY

## 8.1 Penyimpanan Permainan

- [ ] Permainan dapat disimpan pada penyimpanan lokal browser.
- [ ] Data pemain tersimpan lengkap.
- [ ] Saldo pemain tersimpan dengan benar.
- [ ] Posisi pion tersimpan dengan benar.
- [ ] Kepemilikan properti tersimpan.
- [ ] Jumlah bangunan tersimpan.
- [ ] Status hipotek tersimpan.
- [ ] Status penjara tersimpan.
- [ ] Urutan giliran tersimpan.
- [ ] Urutan deck kartu tersimpan.
- [ ] Inventory kartu Bebas Penjara tersimpan.
- [ ] Riwayat aktivitas tersimpan.
- [ ] Fase permainan tersimpan secara konsisten.

## 8.2 Pemulihan Permainan

- [ ] Permainan tersimpan dapat dilanjutkan.
- [ ] Saldo tidak berubah setelah pemulihan.
- [ ] Posisi pion tidak berubah setelah pemulihan.
- [ ] Kepemilikan aset tidak berubah.
- [ ] Status penjara tidak berubah.
- [ ] Urutan deck kartu tetap sama.
- [ ] Giliran pemain tetap benar.
- [ ] Riwayat aktivitas tidak hilang atau terduplikasi.
- [ ] Permainan tidak memproses transaksi yang sudah completed.
- [ ] Transaksi pending dipulihkan sesuai aturan pemulihan.

## 8.3 Validasi Penyimpanan

- [ ] Format penyimpanan dapat dikenali.
- [ ] Versi penyimpanan dapat diperiksa.
- [ ] Data tidak valid ditolak.
- [ ] Data rusak tidak menyebabkan permainan berjalan dalam kondisi tidak konsisten.
- [ ] Kegagalan penyimpanan memberikan informasi yang jelas.
- [ ] Pemain dapat memulai permainan baru setelah data tersimpan dihapus melalui konfirmasi.

---

# 9. FASE 8 — UI REFINEMENT, RESPONSIVENESS & USER EXPERIENCE

## 9.1 Desktop

- [ ] Papan menjadi fokus utama tampilan.
- [ ] Sidebar pemain terlihat jelas.
- [ ] Informasi saldo mudah dibaca.
- [ ] Activity Log mudah dibaca.
- [ ] Dialog tidak menutupi informasi penting secara berlebihan.
- [ ] Tidak terdapat horizontal overflow pada resolusi desktop yang ditargetkan.
- [ ] Kontrol permainan dapat diakses dengan mudah.

## 9.2 Tablet

- [ ] Papan menyesuaikan ukuran layar.
- [ ] Sidebar dapat menyesuaikan ruang.
- [ ] Informasi penting tetap terbaca.
- [ ] Dialog tidak keluar dari batas layar.
- [ ] Tidak terjadi tumpang tindih antarkomponen.

## 9.3 Mobile

- [ ] Papan dapat ditampilkan tanpa merusak proporsi.
- [ ] Seluruh petak tetap dapat dikenali.
- [ ] Informasi pemain dapat diakses dengan mudah.
- [ ] Tombol memiliki area sentuh yang memadai.
- [ ] Dialog sesuai ukuran layar.
- [ ] Tidak terdapat horizontal overflow yang tidak diperlukan.
- [ ] Tidak terdapat informasi penting yang terpotong.
- [ ] Navigasi dan interaksi nyaman digunakan pada layar sentuh.

## 9.4 Visual dan Accessibility

- [ ] Identitas Nusantara Luxury konsisten.
- [ ] Warna teks memiliki kontras memadai.
- [ ] Informasi tidak hanya dibedakan menggunakan warna.
- [ ] Ikon dan label memiliki makna yang jelas.
- [ ] Animasi tidak menghambat interaksi.
- [ ] Kontrol utama dapat diakses menggunakan keyboard.
- [ ] Dialog memiliki alur fokus yang jelas.
- [ ] Teks dan informasi penting tetap terbaca pada ukuran layar kecil.

---

# 10. FASE 9 — FINAL QA, UAT & GAME BALANCING

## 10.1 Full Game Scenario Testing

- [ ] Permainan dua pemain dapat berjalan dari awal sampai akhir.
- [ ] Permainan tiga pemain dapat berjalan dari awal sampai akhir.
- [ ] Permainan empat pemain dapat berjalan dari awal sampai akhir.
- [ ] Seluruh pemain dapat melakukan transaksi.
- [ ] Seluruh jenis petak dapat menghasilkan efek yang benar.
- [ ] Seluruh jenis kartu dapat diproses.
- [ ] Seluruh kondisi khusus dapat diselesaikan.
- [ ] Kebangkrutan tidak merusak urutan giliran.
- [ ] Pemenang ditentukan secara benar.

## 10.2 Economy Balancing

- [ ] Saldo awal Rp20.000.000 sesuai dengan harga properti.
- [ ] Gaji MULAI Rp2.000.000 tidak menyebabkan inflasi ekonomi berlebihan.
- [ ] Tarif sewa tidak menyebabkan kebangkrutan terlalu cepat.
- [ ] Biaya pembangunan sesuai dengan potensi pendapatan properti.
- [ ] Nilai kartu tidak menghasilkan keuntungan atau kerugian yang tidak proporsional.
- [ ] Pajak sesuai dengan tingkat ekonomi permainan.
- [ ] Zona Pasar Saham memiliki risiko dan imbal hasil yang seimbang.
- [ ] Permainan tetap kompetitif pada 2, 3, dan 4 pemain.
- [ ] Tidak terdapat strategi dominan yang membuat pilihan lain tidak relevan.
- [ ] Durasi permainan berada dalam target yang ditetapkan pada desain produk.

## 10.3 User Acceptance Testing

- [ ] Pemain memahami cara memulai permainan.
- [ ] Pemain memahami cara melempar dadu.
- [ ] Pemain memahami cara membeli properti.
- [ ] Pemain memahami cara membayar sewa.
- [ ] Pemain memahami penggunaan kartu.
- [ ] Pemain memahami cara membangun dan menggadaikan aset.
- [ ] Pemain memahami mekanisme penjara.
- [ ] Pemain memahami alasan transaksi ditolak.
- [ ] Pemain memahami kondisi kebangkrutan.
- [ ] Pemain memahami kondisi kemenangan.
- [ ] Tidak terdapat informasi penting yang membingungkan pemain.

---

# 11. EXIT CRITERIA — KELULUSAN QA

Proyek dapat dinyatakan siap untuk rilis MVP apabila:

1. Seluruh pengujian wajib pada Fase 1–9 berstatus PASS.
2. Tidak terdapat bug kritis atau tinggi yang belum diselesaikan.
3. Seluruh aturan utama sesuai dengan `GAME_RULES.md`.
4. Data papan dan kartu tervalidasi.
5. Game State konsisten pada seluruh skenario utama.
6. Transaksi tidak menghasilkan perubahan saldo atau aset yang keliru.
7. Permainan dapat disimpan dan dipulihkan.
8. Permainan dapat diselesaikan sampai kondisi kemenangan.
9. Tampilan desktop dan mobile dapat digunakan.
10. Pengujian UAT memenuhi kriteria penerimaan.

Bug yang masih berstatus BLOCKED atau FAIL harus memiliki catatan, alasan, dampak, dan rencana penyelesaian. Bug kritis tidak boleh dikecualikan dari kelulusan MVP.

---

# 12. QA EXECUTION RECORD

Setiap pelaksanaan pengujian harus memiliki catatan:

| Informasi | Keterangan |
|---|---|
| Test ID | Identitas pengujian |
| Fase | Fase pengujian |
| Skenario | Skenario yang diuji |
| Expected Result | Hasil yang diharapkan |
| Actual Result | Hasil aktual |
| Status | PASS / FAIL / BLOCKED / N/A |
| Bug Reference | Referensi bug jika ditemukan |
| Tester | Pelaksana pengujian |
| Test Date | Tanggal pengujian |

Catatan pengujian digunakan untuk melacak hasil QA dan perbaikan.

---

# 13. FINAL STATUS

**QA_CHECKLIST.md v1.1 — Final QA Baseline**

Dokumen ini menjadi acuan utama pengujian kualitas dan penerimaan pengguna untuk Monopoli Nusantara — Indonesian Hexagon Edition.

Pengujian harus memastikan bahwa permainan bukan hanya dapat berjalan, tetapi juga memiliki aturan yang konsisten, transaksi yang benar, pengalaman bermain yang layak, serta kondisi akhir permainan yang dapat dipertanggungjawabkan.

**Prinsip akhir:**

Permainan dinyatakan siap bukan ketika seluruh tombol dapat diklik, tetapi ketika seluruh skenario permainan menghasilkan perilaku yang benar dan konsisten.