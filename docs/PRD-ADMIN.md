# PRD Dashboard HIMATIF

Syarat untuk halaman login sampai fitur admin. Untuk pekerjaan ini, dokumen ini didahulukan jika berbeda dengan `docs/PRD.md`.

**Status: disetujui pemilik produk pada 26 Desember 2026.** Susunan dan ukuran dashboard diubah atas permintaannya pada 27 Desember 2026 (`ADM-12`). Kemajuannya ada di `docs/PROGRESS-ADMIN.md`.

Bagian 1 dan 2 berisi ringkasan dan keputusan. Bagian 3 dan seterusnya adalah rincian untuk yang mengerjakan.

## 1. Ringkasan

| Permintaan | Kode | Tahap |
| --- | --- | --- |
| Halaman login | `MSK` | 1 |
| Peran Admin untuk Ketua, dan peran lain yang dibuat Admin | `PRN` | 1 dan 2 |
| Dashboard yang gayanya mengikuti landing page | `DSB`, `TMP` | 1 dan 2 |
| Jejak audit | `AUD` | Mencatat sejak 1, halamannya di 2 |
| Berita | `BRT` | 3 |
| Program kerja | `PRK` | 3 |
| Kalender kegiatan | `KLD` | 3 |
| Anggota | `AGT` | 4 |
| Notulensi rapat | `NTL` | 4 |
| Inventaris barang | `INV` | 4 |
| Pengelolaan database | `DBS` | 5 |
| Muncul di Google | `GGL` | 3 dan 5 |
| Struktur modular dan dokumentasi | `STR` | Setiap tahap |

## 2. Keputusan

### Sudah diputuskan pemilik produk

| Kode | Hal | Keputusan | Tanggal |
| --- | --- | --- | --- |
| A-08 | Alamat halaman login | `/asup` | 26 Des 2026 |
| A-09, K-04 | Server kampus | Tersedia SSH dan Docker | 26 Des 2026 |
| K-05 | Alamat situs | `himatif.uninus.ac.id`, akan didaftarkan | 26 Des 2026 |
| ADM-01 | Database | PostgreSQL | 25 Des 2026 |
| ADM-02 | Saklar section Karya | Bisa dinyalakan dan dimatikan oleh admin atau ketua himpunan | 26 Des 2026 |
| ADM-03 | Landing page | Tidak diubah dalam pekerjaan ini | 26 Des 2026 |
| ADM-04 | Cara kerja | Di folder lokal utama, branch `dashboard`. Commit bertahap, langsung push, lalu gabung ke `main` jika sudah aman | 26 Des 2026 |
| ADM-05 | Halaman login | Susunannya seperti handhold.io/login, gayanya mengikuti landing page. Kartu kanan berisi siluet jalur bus dan log debugging yang bergerak, dan temanya selalu kebalikan halaman: terang di tema gelap, gelap di tema cerah | 26 Des 2026 |
| ADM-06 | Peran bawaan | Hanya Admin, dipakai oleh Ketua HIMATIF, dan memiliki semua fitur | 26 Des 2026 |
| ADM-07 | Peran lain | Hanya Admin yang bisa menambah peran dan memilih fiturnya | 26 Des 2026 |
| ADM-08 | Gaya dashboard | Warna, huruf, dan rasanya mengikuti landing page dan rujukannya, trionn.com. Contoh Neumorphism sudah dilihat dan ditolak | 26 Des 2026 |
| ADM-09 | Fitur | Berita, program kerja, notulensi, database, inventaris, anggota, kalender kegiatan, dan jejak audit | 26 Des 2026 |
| ADM-10 | Mutu | Fitur lengkap sesuai praktik terbaik, struktur modular, dokumentasi lengkap | 26 Des 2026 |
| ADM-11 | Google | HIMATIF muncul paling atas saat dicari. Batasnya ada di bagian 10 | 26 Des 2026 |
| ADM-12 | Susunan dashboard | Menu di sisi kiri, dengan susunan seperti dashboard profesional. Tidak terlalu besar, tetap bersih, dan teks yang tidak penting dihapus | 27 Des 2026 |
| ADM-13 | Butiran latar | Sedikit dikurangi di halaman login dan dashboard. Landing page tetap | 27 Des 2026 |
| ADM-14 | Data percobaan | Semua data dihapus sebelum dirilis ke server | 27 Des 2026 |

### Usulan yang disetujui pada 26 Desember 2026

| Kode | Hal | Keputusan | Alasan |
| --- | --- | --- | --- |
| S-01 | Alat penghubung database | Drizzle, bukan Prisma seperti di `docs/PRD.md` | Prisma 8 baru terbit 22 Desember 2026 dan belum didukung pustaka login. Prisma 7 mengunduh program tambahan saat dipasang, padahal itu sengaja dimatikan di server kita |
| S-02 | Pustaka baru | Sembilan untuk situs dan dua untuk pengembang, daftarnya di bagian 8 | Login, database, dan editor berita terlalu berisiko jika dibuat dari nol |
| S-03 | Pengaman yang dibuka | Daftarnya di bagian 7, hanya untuk alamat login dan dashboard | Login butuh form, cookie, dan database. Landing page tetap seketat sekarang |
| S-04 | Kode dua langkah | Wajib untuk Admin, pilihan untuk peran lain. Kodenya dari aplikasi seperti Google Authenticator | Satu akun ini bisa membuka semuanya, jadi kata sandi saja tidak cukup |
| S-05 | Data anggota | NIM disimpan, sedangkan email dan WhatsApp boleh kosong. Ketiganya disamarkan, kecuali untuk peran yang diberi hak | Usulan lama tidak menyimpan NIM, tetapi NIM dibutuhkan untuk membedakan nama yang sama. Alamat, tanggal lahir, dan NIK tetap tidak disimpan |
| S-06 | Halaman berita untuk umum | `/berita` dan `/berita/<judul>` ditambahkan | Berita sekarang tidak punya halaman sendiri, jadi tidak bisa dibaca lengkap atau ditemukan di Google |
| S-07 | Sentuhan di landing page | Tampilannya tidak berubah. Berita, program, kegiatan, dan saklar section dibaca dari database, dan keterangan untuk Google ditambahkan tanpa terlihat pengunjung | Tanpa ini, dashboard tidak bisa mengatur isi landing page |
| S-08 | Lupa kata sandi | Diatur ulang oleh Admin. Jika Admin yang lupa, lewat perintah di server | Situs tidak punya layanan pengirim email. Bisa ditambahkan nanti |
| S-09 | Database percobaan | Dibuat di folder `.data/` proyek dengan PostgreSQL 18 yang sudah ada di komputer pemilik produk, port 5433 | Terpisah dari database lain di komputer itu, dan tidak ikut ke repositori |

### Di luar pekerjaan ini

- Kas, iuran, harga barang, dan toko. PRD landing page sudah memutuskan kas dan toko tidak dibuat.
- Aspirasi, bank materi, surat, dan info peluang. Keempatnya tetap "Segera hadir".
- Mengatur pengurus, galeri, karya, visi misi, dan kontak di landing page. Isinya tetap di `content/`.
- Akun untuk mahasiswa umum, serta pengiriman email dan WhatsApp otomatis.
- Pembatasan hak per departemen. Peran berlaku untuk seluruh isi satu fitur.

## 3. Peran dan hak akses

- `PRN-01` Peran **Admin** sudah ada sejak awal. Peran ini tidak bisa dihapus, diubah, atau dikurangi haknya.
- `PRN-02` Admin hanya dipegang satu akun aktif, yaitu Ketua. Masa jabatan Ketua satu tahun (PRT pasal 19), jadi ada langkah **Serah jabatan** yang memindahkan peran Admin ke Ketua berikutnya. Kedua orang memasukkan kata sandinya, dan perpindahannya tercatat.
- `PRN-03` Hanya Admin yang bisa menambah, menyalin, mengubah, dan menghapus peran. Peran yang masih dipakai tidak bisa dihapus.
- `PRN-04` Hak dipilih per fitur dengan centang. Layar pengaturannya memperlihatkan menu yang akan dilihat pemegang peran itu.
- `PRN-05` Tersedia lima contoh yang bisa disalin saat membuat peran: penulis berita, notulis, pengelola anggota, pengelola inventaris, dan hanya melihat.
- `PRN-06` Akun dibuat Admin dengan kata sandi sementara yang wajib diganti saat pertama masuk. Akun bisa dihubungkan ke data anggota dan diberi tanggal berakhir.
- `PRN-07` Perubahan hak langsung berlaku tanpa menunggu orangnya keluar. Menonaktifkan akun langsung mengakhiri semua sesinya.
- `PRN-08` Wakil Ketua bisa diberi peran dengan semua hak yang boleh dibagikan, supaya pekerjaan tetap jalan saat Ketua berhalangan.

| Fitur | Lihat | Tulis | Terbitkan | Hapus | Hak khusus |
| --- | --- | --- | --- | --- | --- |
| Berita | Bisa dipilih | Bisa dipilih | Menyetujui dan menjadwalkan | Bisa dipilih | |
| Program kerja | Bisa dipilih | Bisa dipilih | Menampilkan di landing page | Bisa dipilih | |
| Kalender kegiatan | Bisa dipilih | Bisa dipilih | Menampilkan di landing page | Bisa dipilih | |
| Notulensi | Bisa dipilih | Bisa dipilih | Memfinalkan | Bisa dipilih | |
| Anggota | Bisa dipilih | Bisa dipilih | | Bisa dipilih | Melihat data pribadi, mengekspor |
| Inventaris | Bisa dipilih | Bisa dipilih | | Bisa dipilih | |
| Jejak audit | Bisa dipilih | | | | |
| Peran dan pengguna, pengaturan, database | Hanya Admin | Hanya Admin | Hanya Admin | Hanya Admin | |

Peran dan database sengaja tidak bisa dibagikan. Orang yang bisa membuat akun atau memulihkan data bisa menjadikan dirinya Admin.

"Hapus" berarti memindahkan ke sampah. Menghapus permanen hanya bisa dilakukan Admin.

## 4. Fitur

### Login (`MSK`)

- `MSK-01` Form di kiri, kartu di kanan. Di HP, kartu menjadi pita pendek di atas form.
- `MSK-02` Kartu kanan selalu memakai tema kebalikan halaman. Kartu itu menggambar jalur chip dari logo HIMATIF. Denyut data berjalan di jalurnya, log debugging berjalan di bawahnya, dan lampunya menyala menjadi logo asli saat berhasil masuk. Lognya tidak pernah memuat isi yang diketik.
- `MSK-03` Masuk dengan email dan kata sandi. Tidak ada pendaftaran umum.
- `MSK-04` Kata sandi paling sedikit 15 karakter dan boleh berupa kalimat. Tidak ada syarat huruf besar atau simbol, dan tidak ada kewajiban ganti berkala. Kata sandi yang umum ditolak. Menempel dari pengelola kata sandi diizinkan.
- `MSK-05` Pesan gagal selalu sama, jadi orang luar tidak bisa menebak email yang terdaftar.
- `MSK-06` Percobaan masuk dihitung per akun dan per jaringan. Setelah lima kali salah ada jeda satu menit, lalu dua kali lipat sampai paling lama 15 menit. Akun tidak pernah terkunci selamanya, supaya orang lain tidak bisa mengunci akun Ketua. Perangkat yang pernah berhasil masuk punya hitungan sendiri, jadi orang yang sengaja salah terus dari Wi-Fi yang sama juga tidak bisa menahan Ketua.
- `MSK-07` Kode dua langkah dengan sepuluh kode pemulihan sekali pakai.
- `MSK-08` Sesi berakhir setelah satu jam tanpa kegiatan, dan paling lama 12 jam. Tulisan yang belum tersimpan tetap ada setelah masuk lagi.
- `MSK-09` Tindakan berisiko, seperti memulihkan database, meminta kata sandi sekali lagi.
- `MSK-10` Halaman **Akun saya**: ganti kata sandi, atur kode dua langkah, serta lihat dan keluarkan perangkat lain.
- `MSK-11` Akun pertama dan pemulihan akun Admin dibuat lewat perintah yang dijalankan manusia di server. Kata sandinya diketik di sana dan tidak ditulis di mana pun.

Selesai jika: orang tanpa akun tidak bisa membuka satu pun halaman dashboard, kata sandi salah berkali-kali terkena jeda, sesi yang habis meminta masuk lagi, dan landing page tetap tanpa cookie.

### Ringkasan dashboard (`DSB`)

- `DSB-01` Menu hanya menampilkan fitur yang boleh dibuka. Alamat yang diketik langsung tetap diperiksa di server.
- `DSB-02` **Menunggu Anda**: berita yang perlu ditinjau, tugas rapat dan langkah program yang lewat tenggat, barang yang belum kembali, dan notulensi yang belum final. Setiap baris punya satu tombol tindakan.
- `DSB-03` Empat angka utama: program berjalan, kegiatan 30 hari ke depan, anggota aktif, dan barang dipinjam.
- `DSB-04` Kegiatan terdekat, dan agenda dua minggu ke depan dalam satu baris.
- `DSB-05` Kemajuan setiap program kerja, dihitung dari langkah yang selesai.
- `DSB-06` Jejak terakhir dan keadaan cadangan terakhir.
- `DSB-07` Pencarian semua fitur dengan `Ctrl K`. Hasilnya mengikuti hak peran.
- `DSB-08` Pemberitahuan di dalam dashboard. Tombol "Ingatkan" membuka WhatsApp dengan pesan yang sudah ditulis, lalu pengguna sendiri yang mengirimnya.

Selesai jika: dua peran yang berbeda melihat ringkasan yang berbeda, dan semua angkanya sama dengan isi halaman fiturnya.

### Berita (`BRT`)

- `BRT-01` Daftar dengan pencarian, saringan status, kategori, dan penulis, serta pembagian halaman.
- `BRT-02` Lembar tulis: judul, alamat, ringkasan, kategori, sampul, keterangan sampul untuk pembaca layar, sumber foto, isi, dan tautan sumber.
- `BRT-03` Isi berita mendukung judul bagian, tebal, miring, daftar, kutipan, tautan, dan foto. Isinya disimpan sebagai data terstruktur, bukan HTML, supaya kode berbahaya tidak bisa disisipkan.
- `BRT-04` Tersimpan otomatis. Setiap versi bisa dibandingkan dan dikembalikan.
- `BRT-05` Alur: Draf, Ditinjau, Terjadwal, Terbit, lalu Arsip. Peninjau bisa mengembalikan dengan catatan. Penulis tanpa hak Terbitkan hanya bisa mengajukan.
- `BRT-06` Pratinjau persis seperti halaman publiknya, di laptop dan HP.
- `BRT-07` Daftar periksa sebelum terbit: panjang judul dan ringkasan, sampul, serta keterangan sampul.
- `BRT-08` Halaman publik `/berita` dan `/berita/<judul>`, dengan gaya landing page.
- `BRT-09` Jika alamat berita diganti, alamat lama dialihkan ke yang baru.
- `BRT-10` Yang dihapus masuk sampah selama 30 hari.

Selesai jika: berita yang diterbitkan langsung muncul di landing page, berita terjadwal muncul tepat waktu, dan draf tidak bisa dibuka orang luar.

### Program kerja (`PRK`)

- `PRK-01` Nama, ringkasan, departemen pelaksana, penanggung jawab, panitia, tanggal mulai dan selesai, serta sampul.
- `PRK-02` Sasaran: target dan hasil yang dicapai, misalnya jumlah peserta.
- `PRK-03` Langkah kerja dengan penanggung jawab dan tenggat. Kemajuan dihitung otomatis dari langkah yang selesai.
- `PRK-04` Tiga tampilan: daftar, papan status, dan garis waktu.
- `PRK-05` Catatan kemajuan dan kendala. Program yang langkahnya lewat tenggat ditandai "Perlu perhatian".
- `PRK-06` Terhubung ke kegiatan di kalender, notulensi, dan barang yang dipinjam.
- `PRK-07` Laporan akhir: hasil, kendala, dan saran, bisa dicetak. Panitia memang wajib membuat laporan (PRT pasal 23).
- `PRK-08` Saklar tampil di landing page dan tanda unggulan. Batas panjang teksnya sama dengan aturan landing page.
- `PRK-09` Salin program dari periode sebelumnya sebagai rencana baru.

Selesai jika: mengubah status di dashboard mengubah landing page, dan persen kemajuannya cocok dengan langkahnya.

### Kalender kegiatan (`KLD`)

- `KLD-01` Tampilan bulan dan daftar. Klik tanggal untuk menambah kegiatan.
- `KLD-02` Judul, waktu mulai dan selesai, tempat, tautan, keterangan, penanggung jawab, dan program kerja terkait.
- `KLD-03` **Umum** tampil di landing page. **Internal** hanya terlihat di dashboard. Rapat dari notulensi masuk sebagai kegiatan internal.
- `KLD-04` Status Terjadwal, Ditunda, atau Dibatalkan. Yang ditunda dan dibatalkan turun dari landing page.
- `KLD-05` Kegiatan berulang mingguan atau bulanan sampai tanggal tertentu. Bisa diubah satu saja atau semua yang berikutnya.
- `KLD-06` Peringatan jika waktu dan tempatnya bentrok.
- `KLD-07` Alamat langganan supaya kegiatan umum muncul di Google Calendar atau kalender HP.

Selesai jika: kegiatan umum muncul di kalender landing page dengan jam WIB yang benar, dan kegiatan internal tidak pernah terlihat di sana.

### Anggota (`AGT`)

- `AGT-01` Nama, NIM, angkatan, jenis keanggotaan (biasa, luar biasa, kehormatan, sesuai PD pasal 17), dan status. Email dan WhatsApp boleh kosong.
- `AGT-02` Riwayat jabatan per periode: departemen, jabatan, dan nomor SK. Saat periode berganti, pengurus lama disarankan menjadi anggota kehormatan (PRT pasal 8).
- `AGT-03` Pencarian, saringan, dan jumlah per angkatan.
- `AGT-04` Impor dari CSV: contoh berkas, pemeriksaan per baris, dan pratinjau sebelum disimpan. NIM ganda ditolak.
- `AGT-05` Ekspor CSV hanya untuk peran yang diberi hak, dan selalu tercatat.
- `AGT-06` Ubah banyak anggota sekaligus, misalnya satu angkatan yang lulus.
- `AGT-07` Peringatan dan skorsing (PRT pasal 14) hanya terlihat oleh Admin.
- `AGT-08` Data satu orang bisa diunduh atau dihapus atas permintaannya. Tanggal persetujuannya dicatat.

Selesai jika: peran tanpa hak data pribadi hanya melihat NIM yang disamarkan, termasuk di hasil pencarian dan ekspor.

### Notulensi rapat (`NTL`)

- `NTL-01` Jenis rapat mengikuti PRT pasal 24: Musyawarah Besar, Musyawarah Luar Biasa, Rapat Kerja, Rapat Koordinasi, Musyawarah Dengar Pendapat, ditambah Lainnya. Setiap jenis punya contoh agenda.
- `NTL-02` Sebelum rapat: pilih peserta dari daftar anggota, susun agenda, lalu salin undangan untuk WhatsApp.
- `NTL-03` Saat rapat: tulis satu baris, tekan Enter. Satu tombol mengubah baris menjadi **Keputusan** atau **Tugas**. Semuanya bisa dilakukan tanpa mouse.
- `NTL-04` Kehadiran satu ketukan: hadir, izin, sakit, atau tanpa keterangan. Tamu bisa ditambahkan. Kuorum lebih dari setengah undangan dihitung langsung (PRT pasal 24, 25, dan 29).
- `NTL-05` Keputusan mencatat caranya: mufakat atau suara terbanyak beserta jumlah suaranya (PRT pasal 25).
- `NTL-06` Tugas punya penanggung jawab dan tenggat. Yang belum selesai muncul di ringkasan orangnya dan di rapat berikutnya.
- `NTL-07` Tersimpan otomatis. Jika dua orang mengubah bagian yang sama, tulisannya tidak saling menimpa.
- `NTL-08` **Finalkan** mengunci notulensi. Perubahan setelah itu wajib memakai alasan, dan versi lamanya tetap ada.
- `NTL-09` Cetak atau simpan sebagai PDF dengan kop himpunan, dan salin ringkasan untuk WhatsApp.
- `NTL-10` Buku keputusan dan daftar tugas dari semua rapat, bisa dicari.
- `NTL-11` Rapat terbatas hanya bisa dibuka pesertanya dan Admin.

Selesai jika: notulensi satu rapat bisa ditulis penuh dari HP, koneksi yang putus tidak menghilangkan tulisan, dan notulensi final tidak bisa diubah tanpa jejak.

Aturan di atas diambil dari draf PD/PRT di `bahan/`. Jika naskah yang disahkan berbeda, jenis rapat dan kuorum bisa diubah di pengaturan.

### Inventaris barang (`INV`)

- `INV-01` Kode otomatis, nama, kategori, jumlah dan satuan, tempat, kondisi, asal barang, tanggal masuk, penanggung jawab, dan foto. Tidak ada harga.
- `INV-02` Barang bisa dicatat per unit, misalnya proyektor, atau per jumlah, misalnya kursi.
- `INV-03` Peminjaman oleh anggota atau pihak luar: keperluan, tenggat, kondisi saat keluar dan kembali, perpanjangan, dan pengembalian sebagian.
- `INV-04` Jumlah hanya berubah lewat catatan masuk, keluar, rusak, atau hilang, jadi selalu ada alasannya.
- `INV-05` Pemeriksaan berkala: daftar hitung, selisih, dan hasil akhirnya.
- `INV-06` Label QR yang bisa dicetak. Jika dipindai, halaman barangnya terbuka setelah masuk.
- `INV-07` Ekspor CSV dan daftar serah terima untuk pergantian kepengurusan.

Selesai jika: barang tidak bisa dipinjam melebihi jumlahnya, dan jumlah tersedia selalu sama dengan catatan keluar masuknya.

### Pengelolaan database (`DBS`)

- `DBS-01` Keadaan database: tersambung atau tidak, ukuran, jumlah isi per tabel, dan cadangan terakhir.
- `DBS-02` Cadangan otomatis setiap malam: data dan foto. Disimpan 14 cadangan harian dan enam bulanan.
- `DBS-03` **Cadangkan sekarang** dan unduh. Berkasnya dikunci dengan kata sandi yang diketik Admin, karena berisi data anggota.
- `DBS-04` **Pulihkan**: periksa berkas, tampilkan perbedaannya, minta kata sandi dan konfirmasi tertulis, buat cadangan pengaman, lalu pulihkan seluruhnya atau tidak sama sekali. Jejak audit tidak ikut ditimpa.
- `DBS-05` Lihat isi tabel tanpa bisa mengubahnya. Kolom rahasia disembunyikan.
- `DBS-06` Sampah dari semua fitur: kembalikan atau hapus permanen.
- `DBS-07` Tidak ada kotak untuk mengetik perintah SQL. Satu perintah yang salah bisa menghapus semuanya dan melewati jejak audit.

Selesai jika: data yang dihapus bisa kembali dari cadangan, dan berkas cadangan yang rusak ditolak tanpa mengubah apa pun.

### Jejak audit (`AUD`)

- `AUD-01` Setiap tambah, ubah, hapus, terbit, final, ekspor, cadangan, pemulihan, masuk, gagal masuk, dan perubahan hak tercatat.
- `AUD-02` Isinya: siapa, peran saat itu, kapan, apa yang dilakukan, terhadap data mana, nilai sebelum dan sesudah, serta alamat IP dan perangkat.
- `AUD-03` Catatan disimpan bersama perubahannya. Jika pencatatan gagal, perubahannya ikut batal.
- `AUD-04` Tidak ada yang bisa mengubah atau menghapus catatan dari dashboard, termasuk Admin. Larangannya dipasang di database, bukan hanya di tampilan.
- `AUD-05` Halaman audit: saring menurut orang, fitur, tindakan, dan tanggal, lihat rincian, lalu ekspor CSV.
- `AUD-06` Setiap berita, program, barang, dan data lain punya tab Riwayat sendiri.
- `AUD-07` Kata sandi, kode, dan isi sesi tidak pernah dicatat. NIM dan kontak ditulis tersamar.
- `AUD-08` Disimpan dua tahun, lalu dihapus otomatis.

Selesai jika: setiap tombol simpan di semua fitur menghasilkan satu catatan, dan perintah hapus langsung ke tabel audit ditolak database.

### Pengaturan (`PGT`)

- `PGT-01` Saklar section landing page: Pengurus, Program kerja, Karya, Berita, dan Layanan (`ADM-02`).
- `PGT-02` Periode kepengurusan dan daftar departemen.
- `PGT-03` Kop cetakan, jenis rapat, dan kuorum bawaan.
- `PGT-04` Serah jabatan (`PRN-02`).

## 5. Data

| Kelompok | Tabel | Isi |
| --- | --- | --- |
| Akun | `users`, `accounts`, `sessions`, `two_factors`, `verifications`, `login_attempts` | Akun pengurus, sesi, dan percobaan masuk |
| Hak | `roles`, `role_permissions` | Peran dan haknya |
| Organisasi | `periods`, `departments`, `members`, `member_positions`, `member_notes` | Periode, departemen, anggota, dan riwayat jabatan |
| Berita | `posts`, `post_revisions`, `post_slugs` | Berita, versinya, dan alamat lama |
| Program | `programs`, `program_people`, `program_targets`, `program_steps`, `program_notes` | Program, panitia, sasaran, langkah, dan catatan |
| Kalender | `events` | Kegiatan umum dan internal |
| Notulensi | `meetings`, `meeting_people`, `meeting_topics`, `meeting_entries`, `meeting_revisions`, `tasks` | Rapat, kehadiran, agenda, isi, dan tugas |
| Inventaris | `items`, `loans`, `loan_items`, `stock_moves`, `stock_checks`, `stock_check_lines` | Barang, peminjaman, keluar masuk, dan pemeriksaan |
| Bersama | `media`, `settings`, `audit_log`, `backup_runs` | Foto, pengaturan, jejak audit, dan catatan cadangan |

- `DAT-01` Aturan isi yang sama dipakai di form, di server, dan di database, supaya data yang salah tertahan di tiga tempat.
- `DAT-02` Setiap perubahan tabel ditulis sebagai berkas SQL bernomor yang ikut ke repositori. Uji otomatis memastikan isinya cocok dengan kode.
- `DAT-03` Isi `content/programs.json`, `events.json`, dan `posts.json` diimpor satu kali. Setelah itu sumbernya adalah database.
- `DAT-04` Landing page tetap hidup jika database mati. Isi terakhir yang berhasil dibaca disimpan sebagai salinan.
- `DAT-05` Waktu disimpan lengkap dengan zona waktunya dan selalu ditampilkan dalam WIB.

### Data pribadi

Acuannya UU Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi. Bagian ini aturan kerja situs, bukan nasihat hukum.

| Data | Disimpan | Yang bisa melihat | Sampai kapan |
| --- | --- | --- | --- |
| Nama, angkatan, jabatan | Ya | Peran dengan hak lihat Anggota | Sebagai arsip organisasi |
| NIM, email, WhatsApp | Ya | Peran dengan hak data pribadi | Satu tahun setelah keanggotaan berakhir |
| Akun pengurus | Ya, kata sandinya diacak | Admin, tanpa kata sandinya | Dinonaktifkan di akhir masa jabatan |
| Alamat IP dan perangkat di jejak audit | Ya | Peran dengan hak Jejak audit | Dua tahun |
| Alamat rumah, tanggal lahir, NIK, foto wajah, data kesehatan | Tidak | | |

Data asli tidak pernah masuk ke repositori, uji, tangkapan layar, atau laporan. Uji memakai data buatan berawalan `[CONTOH]`.

## 6. Tampilan

Acuannya landing page dan [trionn.com](https://trionn.com/), rujukan pemilik produk saat landing page dibuat.

- `TMP-01` Warna, huruf Plus Jakarta Sans, butiran, dan cahaya mengikuti landing page. Butirannya lebih tipis dan cahayanya lebih redup, karena dashboard dipakai membaca dan mengisi data. Tema bawaannya gelap, dan pilihannya sama dengan landing page.
- `TMP-02` Ukurannya untuk alat kerja: judul kecil, jarak rapat, dan isi yang langsung terlihat tanpa menggulir. Data dikelompokkan dalam panel bergaris tipis. Pertemuan garisnya boleh memakai tanda "+" seperti landing page. Tidak ada bayangan lembut di halaman.
- `TMP-03` Setiap teks harus membantu pengguna memutuskan sesuatu. Penjelasan yang mengulang judulnya dihapus.
- `TMP-04` Menu berada di sisi kiri, dikelompokkan, dengan ikon. Halaman yang sedang dibuka ditandai bidang terang dan satu titik. Akun, tema, dan tombol keluar ada di bawahnya. Di layar kecil, sisi kiri menjadi bilah atas dan menunya menjadi panel.
- `TMP-05` Data yang punya sampul memakai sampul landing page. Kemajuan digambar di garis pemisahnya, jadi tidak ada batang tambahan.
- `TMP-06` Setiap isian punya garis tepi dengan kontras paling sedikit 3:1, teks paling sedikit 4,5:1, dan status selalu memakai kata, tidak hanya warna.
- `TMP-07` Lebar terkecil yang didukung 360 piksel. Tabel menjadi daftar di layar kecil.
- `TMP-08` Setiap halaman punya keadaan kosong, memuat, dan gagal, masing-masing dengan langkah berikutnya.
- `TMP-09` Gerak tidak pernah menunda pekerjaan: isinya bisa dipakai sejak tampil. Semua gerak mati jika pengguna meminta sedikit gerak.
- `TMP-10` Semua fungsi bisa dipakai dengan keyboard, dan fokusnya terlihat.

| Teks | Ukuran | Tebal |
| --- | --- | --- |
| Judul halaman | 1,5 rem | 600 |
| Angka utama | 1,875 rem | 500 |
| Judul bagian dan dialog | 1 sampai 1,125 rem | 600 |
| Isi dan judul baris | 0,9375 rem | 400 dan 600 |
| Keterangan | 0,875 rem | 400 |
| Paling kecil | 0,8125 rem | 400 |

Satu rem di laptop sama dengan 14,8 piksel, jadi isi dashboard sekitar 14 piksel. Halaman login tetap memakai ukuran yang lebih besar.

## 7. Pengaman

Landing page tetap seketat sekarang. Yang berubah hanya alamat login dan dashboard.

| Kode | Sekarang | Menjadi | Batasnya |
| --- | --- | --- | --- |
| `AMN-01` | Form dilarang di semua halaman | Form boleh dikirim ke situs sendiri | Hanya `/asup` dan `/dashboard` |
| `AMN-02` | Tidak ada cookie | Cookie sesi, penanda tahap login, dan penanda perangkat yang pernah masuk (`MSK-06`). Tidak bisa dibaca skrip, dan hanya lewat HTTPS | Pengunjung landing page tetap tanpa cookie. Penanda perangkat hanya dikirim ke `/asup` |
| `AMN-03` | Nginx hanya menerima GET dan HEAD | POST diterima | Hanya `/asup` dan `/dashboard` |
| `AMN-04` | Isi permintaan paling besar 16 KB | 1 MB untuk form, 10 MB untuk foto, 50 MB untuk berkas cadangan | Hanya di alamat masing-masing |
| `AMN-05` | 50 permintaan per detik per jaringan | Batas khusus yang jauh lebih kecil untuk login | Ditambah hitungan per akun (`MSK-06`) |
| `AMN-06` | Gambar hanya dari `/images/` | Ditambah `/media/` untuk foto unggahan | Hanya foto yang sudah diolah ulang server |
| `AMN-07` | Kontainer tanpa tempat simpan | Tempat simpan untuk foto dan cadangan | Folder lain tetap hanya bisa dibaca |
| `AMN-08` | Tidak ada database | Layanan PostgreSQL terpisah | Tidak punya jalur ke internet |
| `AMN-09` | Skrip muat ulang landing page berjalan di semua halaman | Dibatasi ke landing page | Perilaku landing page tidak berubah |

Aturan yang ditambahkan:

- `AMN-10` Hak akses diperiksa di server pada setiap pembacaan dan perubahan data, bukan hanya di menu.
- `AMN-11` Semua perubahan lewat satu pintu yang memeriksa login, hak, isi, lalu mencatat jejaknya. Uji otomatis memanggil setiap pintu tanpa login dan dengan peran yang salah, dan semuanya harus ditolak.
- `AMN-12` Aplikasi memakai akun database dengan hak terbatas. Mengubah susunan tabel hanya bisa lewat akun lain yang dipakai saat rilis.
- `AMN-13` Foto unggahan hanya JPG, PNG, atau WebP. Server membaca dan menulis ulang gambarnya, membuang data lokasi, dan memberi nama acak.
- `AMN-14` Halaman login dan dashboard tidak disimpan di tembolok dan tidak masuk mesin pencari.
- `AMN-15` Ekspor CSV dibuat aman dari rumus yang berjalan sendiri di Excel.
- `AMN-16` Rahasia hanya ada di berkas `.env` di server.
- `AMN-17` Pustaka login tidak membuka alamat sendiri. Fungsinya hanya dipanggil dari server, jadi tidak ada pintu tambahan yang bisa dicoba orang luar.
- `AMN-18` Catatan server hanya memuat perintah database dan penyebab galatnya. Nilai yang dikirim, seperti email, token sesi, dan sidik kata sandi, tidak pernah ikut tercatat.

## 8. Pustaka

Versinya diperiksa pada 26 Desember 2026 dan dikunci saat dipasang. Bersama pustaka yang dibawanya, ada 90 paket baru. Tidak ada yang menjalankan skrip saat dipasang, dan `npm audit` tidak menemukan celah pada paket untuk situs.

| Pustaka | Versi | Dipakai untuk | Lisensi |
| --- | --- | --- | --- |
| `drizzle-orm` | 0.45.4 | Membaca dan menulis database | Apache-2.0 |
| `pg` | 8.23.1 | Sambungan ke PostgreSQL | MIT |
| `better-auth` | 1.7.32 | Login, sesi, dan kode dua langkah | MIT |
| `@better-auth/drizzle-adapter` | 1.7.32 | Menghubungkan login ke database | MIT |
| `@tiptap/react`, `@tiptap/pm`, `@tiptap/starter-kit` | 3.35.3 | Editor isi berita | MIT |
| `uqr` | 0.1.3 | Kode QR untuk label barang dan kode dua langkah | MIT |
| `sharp` | 0.35.6 | Mengolah foto. Sudah terpasang lewat Next.js, sekarang dicatat resmi | Apache-2.0 |
| `@types/pg` | 8.23.1 | Pemeriksa tipe. Hanya untuk pengembang | MIT |
| `@axe-core/playwright` | 4.14.1 | Uji kemudahan akses. Hanya untuk pengembang | MPL-2.0 |

Kalender, grafik, tabel, ikon, CSV, dan cetak PDF dibuat sendiri tanpa pustaka tambahan.

`drizzle-kit`, alat pembuat berkas SQL, sengaja tidak dipakai. Alat itu membawa 85 paket lagi, skrip pemasangan, dan empat peringatan keamanan tingkat sedang. Berkas SQL-nya ditulis langsung (`DAT-02`).

## 9. Struktur kode

```text
src/app/
  (public)/            landing page dan /berita
  (auth)/asup/         halaman login
  (dashboard)/dashboard/  halaman dashboard, isinya tipis
src/features/
  landing/             tidak diubah
  auth/  overview/  posts/  programs/  events/  members/
  meetings/  inventory/  roles/  audit/  database/  settings/
    schema.ts          aturan isi
    queries.ts         membaca data, memeriksa hak
    actions.ts         mengubah data lewat satu pintu
    <nama layar>/      tampilan dan CSS setiap layar, misalnya auth/sign-in/
src/components/
  panel/               judul, angka, daftar, tombol, isian, dialog, dan sisi kiri
src/server/
  action/              satu pintu untuk semua perubahan data
  db/                  sambungan, tabel, dan berkas SQL bernomor
  auth/                sesi dan pemeriksaan hak
  audit/               pencatat jejak
  media/               pengolah foto
  content/             pintu data landing page
```

- `STR-01` Setiap fitur berada di satu folder dengan susunan yang sama. Fitur tidak mengimpor isi folder fitur lain, dan ESLint menolaknya.
- `STR-02` Tampilan tidak pernah berbicara langsung dengan database.
- `STR-03` Menambah fitur baru berarti menambah satu folder dan satu baris di daftar fitur. Menu, hak akses, dan jejak audit membaca daftar itu.
- `STR-04` Dokumentasi ditulis di tahap yang sama dengan kodenya:

| Berkas | Untuk siapa |
| --- | --- |
| `docs/PANDUAN-ADMIN.md` | Ketua dan pengurus: cara memakai setiap fitur, tanpa istilah teknis |
| `docs/DOKUMENTASI-DASHBOARD.md` | Pengembang: alur data, tabel, hak akses, dan cara menambah fitur |
| `deploy/README.md` | Pengelola server: memasang, memperbarui, mencadangkan, dan memulihkan |

## 10. Muncul di Google

Google menyatakan tidak ada yang bisa menjamin peringkat pertama. Nama HIMATIF juga dipakai himpunan di kampus lain. Sasaran yang masuk akal adalah paling atas untuk "HIMATIF UNINUS" lebih dulu. Untuk kata "HIMATIF" saja, hasilnya bergantung pada tautan dari situs lain, berita yang rutin, dan waktu.

Yang dikerjakan di situs:

- `GGL-01` Keterangan nama situs dan organisasi yang dibaca Google: HIMATIF, HIMATIF UNINUS, dan nama lengkapnya, beserta logo dan media sosial resmi.
- `GGL-02` Setiap berita punya judul, ringkasan, gambar bagikan, tanggal, dan alamat yang mudah dibaca.
- `GGL-03` Peta situs memuat semua berita beserta tanggal perubahannya.
- `GGL-04` Landing page tidak menjadi lebih berat. Ukuran JavaScript-nya dibandingkan sebelum dan sesudah.

Yang hanya bisa dikerjakan pemilik produk:

1. Mendaftarkan `himatif.uninus.ac.id` dan merilis situsnya.
2. Mendaftarkan situs di Google Search Console, lalu mengirim peta situs.
3. Meminta tautan dari `uninus.ac.id`, situs fakultas, dan situs program studi. Ini yang paling berpengaruh.
4. Memasang alamat situs di profil Instagram dan media sosial himpunan.
5. Mengganti data contoh dengan data asli, lalu menerbitkan berita secara rutin.

## 11. Tahap dan daftar commit

Setiap tahap berakhir dengan laporan. Tahap berikutnya dimulai setelah pemilik produk menulis "Tahap [n] selesai, lanjut", kecuali sejak awal diizinkan lanjut tanpa berhenti. Setiap commit langsung di-push, dan branch digabung ke `main` jika semua pemeriksaan GitHub hijau.

### Tahap 1: fondasi dan login

| Commit | Isi |
| --- | --- |
| `chore(proyek): tambah pustaka database dan login (S-02)` | Pustaka dan berkas contoh `.env` |
| `chore(proyek): siapkan database percobaan di komputer (S-09)` | Perintah untuk menyalakan dan mematikan database percobaan |
| `feat(data): tambah tabel akun, peran, dan jejak audit (AUD-03)` | Tabel, dua akun database, dan data awal peran Admin |
| `test(data): jalankan database di pemeriksaan GitHub (DAT-02)` | PostgreSQL 18 di GitHub |
| `feat(keamanan): buka form dan cookie khusus dashboard (AMN-01)` | Aturan per alamat beserta ujinya |
| `refactor(proyek): batasi skrip muat ulang ke landing page (AMN-09)` | Landing page tetap sama |
| `fix(data): tolak uji di luar database uji (UJI-02)` | Uji tidak bisa menyentuh database lain di komputer yang sama |
| `feat(akun): tambah login, sesi, dan batas percobaan (MSK-03)` | Masuk, keluar, dan jeda |
| `feat(akun): tambah kode dua langkah (MSK-07)` | Aplikasi autentikator dan kode pemulihan |
| `feat(akun): tambah perintah akun pertama dan pemulihan (MSK-11)` | Dijalankan manusia |
| `feat(akun): tambah tampilan login (MSK-01)` | Form dan kartu jalur bus |
| `feat(dashboard): tambah komponen dasar dashboard (TMP-02)` | Tombol, isian, judul, daftar, dan dialog |
| `feat(dashboard): tambah kerangka dan halaman akun (DSB-01)` | Menu, header, tema, dan Akun saya |
| `test(akun): uji login, hak akses, dan sesi habis (AMN-11)` | Termasuk percobaan yang harus gagal |
| `fix(keamanan): sembunyikan nilai database dari catatan (AMN-18)` | Ditemukan saat mencoba keadaan database mati |
| `docs(admin): tulis panduan login dan struktur dashboard (STR-04)` | Tiga dokumen mulai diisi |
| `fix(dashboard): cegah dialog tertutup sendiri di npm run dev (TMP-02)` | Ditemukan saat mencoba mode pengembangan |
| `fix(akun): tulis spasi dengan benar di kode QR (MSK-07)` | Ditemukan saat membaca isi kode QR |

Selesai jika: Ketua bisa masuk di komputer lokal dengan kode dua langkah dan melihat kerangka dashboard. Semua uji landing page tetap hijau.

### Tahap 2: ringkasan, peran, dan jejak audit

| Commit | Isi |
| --- | --- |
| `feat(peran): tambah kelola peran dan hak akses (PRN-03)` | Centang hak dan pratinjau menu |
| `feat(peran): tambah kelola akun pengurus (PRN-06)` | Buat, nonaktifkan, dan atur ulang kata sandi |
| `feat(audit): tambah halaman jejak audit (AUD-05)` | Saringan, rincian, dan ekspor |
| `feat(pengaturan): tambah periode dan departemen (PGT-02)` | Dipakai program, anggota, dan rapat |
| `feat(peran): tambah serah jabatan Ketua (PRN-02)` | Pemindahan peran Admin |
| `feat(dashboard): tambah ringkasan dan pencarian (DSB-02)` | Panel terisi bertahap saat fiturnya jadi |
| `test(peran): uji batas setiap hak (PRN-07)` | Satu peran untuk setiap hak |
| `docs(admin): tulis panduan peran dan jejak audit (STR-04)` | Panduan admin dan pengembang |

Selesai jika: Admin bisa membuat peran baru, dan pemegangnya hanya bisa membuka fitur yang dicentang.

### Tahap 3: isi situs

| Commit | Isi |
| --- | --- |
| `feat(media): tambah unggah dan pengolah foto (AMN-13)` | Pemeriksaan dan tiga ukuran gambar |
| `feat(data): pindahkan isi landing page ke database (DAT-03)` | Impor, salinan cadangan, dan uji tampilan yang sama |
| `feat(pengaturan): tambah saklar section landing page (PGT-01)` | Termasuk Karya |
| `feat(berita): tambah daftar dan lembar tulis (BRT-02)` | Editor, simpan otomatis, dan riwayat |
| `feat(berita): tambah peninjauan dan jadwal terbit (BRT-05)` | Alur dan daftar periksa |
| `feat(berita): tambah halaman berita untuk umum (BRT-08)` | `/berita` dan isinya |
| `feat(program): tambah kelola program kerja (PRK-01)` | Data, langkah, dan sasaran |
| `feat(program): tambah papan, garis waktu, dan laporan (PRK-04)` | Tiga tampilan dan cetak |
| `feat(kalender): tambah kelola kegiatan (KLD-01)` | Umum, internal, berulang, dan bentrok |
| `feat(kalender): tambah langganan kalender (KLD-07)` | Alamat `.ics` |
| `feat(seo): tambah keterangan berita dan peta situs (GGL-02)` | Berita bisa ditemukan Google |
| `test(isi): uji alur dari dashboard ke landing page (BRT-05)` | Terbit, jadwal, sembunyi, dan database mati |
| `docs(admin): tulis panduan isi situs (STR-04)` | Panduan admin dan pengembang |

Selesai jika: berita, program, dan kegiatan di landing page bisa diatur penuh dari dashboard.

### Tahap 4: organisasi

| Commit | Isi |
| --- | --- |
| `feat(anggota): tambah data dan riwayat jabatan (AGT-01)` | Termasuk penyamaran data pribadi |
| `feat(anggota): tambah impor, ekspor, dan ubah massal (AGT-04)` | CSV dan pratinjau |
| `feat(notulensi): tambah rapat, agenda, dan kehadiran (NTL-01)` | Termasuk kuorum |
| `feat(notulensi): tambah lembar tulis cepat (NTL-03)` | Catatan, keputusan, tugas, dan simpan otomatis |
| `feat(notulensi): tambah finalisasi, cetak, dan ringkasan (NTL-08)` | Kunci, revisi, dan PDF |
| `feat(notulensi): tambah buku keputusan dan daftar tugas (NTL-10)` | Dari semua rapat |
| `feat(inventaris): tambah data barang dan keluar masuk (INV-01)` | Termasuk kode otomatis |
| `feat(inventaris): tambah peminjaman dan pengembalian (INV-03)` | Tenggat dan kondisi |
| `feat(inventaris): tambah pemeriksaan stok dan label QR (INV-05)` | Selisih dan cetak |
| `test(organisasi): uji kuorum, stok, dan data tersamar (AGT-05)` | Termasuk dua orang mengubah bersamaan |
| `docs(admin): tulis panduan organisasi (STR-04)` | Panduan admin dan pengembang |

Selesai jika: satu rapat bisa dijalankan dari undangan sampai notulensi final, dan satu barang bisa dipinjam sampai kembali.

### Tahap 5: database, rilis, dan penutup

| Commit | Isi |
| --- | --- |
| `feat(database): tambah keadaan database dan sampah (DBS-01)` | Termasuk lihat isi tabel |
| `feat(database): tambah cadangan dan pemulihan (DBS-04)` | Terkunci, diperiksa, dan bisa dibatalkan |
| `chore(rilis): tambah PostgreSQL dan cadangan malam (DBS-02)` | Layanan Docker baru |
| `chore(rilis): sesuaikan Nginx untuk dashboard (AMN-03)` | Batas per alamat |
| `feat(seo): tambah keterangan organisasi (GGL-01)` | Untuk halaman utama |
| `test(rilis): uji pemulihan dan pemindaian keamanan (DBS-04)` | ZAP, Trivy, dan aksesibilitas |
| `docs(rilis): lengkapi panduan server dan pemulihan (STR-04)` | Perintah untuk pengelola server |
| `docs(admin): rapikan seluruh dokumentasi (STR-04)` | Penutup |

Selesai jika: cadangan yang dibuat di satu tempat berhasil dipulihkan di tempat lain, dan semua pemeriksaan rilis hijau.

**Wajib sebelum dirilis ke server (`ADM-14`): semua data percobaan dihapus**, termasuk akun, peran, isi, foto, dan jejak auditnya. Penghapusannya permanen, jadi dilakukan sekali di akhir, setelah pemilik produk memastikannya lagi. Database di server dimulai kosong, lalu akun Ketua dibuat dengan `npm run account:create`.

## 12. Pengujian

- `UJI-01` Aturan isi, hitungan kuorum, stok, kemajuan, dan tanggal diuji sebagai fungsi.
- `UJI-02` Hak akses, jejak audit, dan pemulihan diuji dengan PostgreSQL sungguhan.
- `UJI-03` Setiap fitur diuji di peramban, dari masuk sampai hasilnya terlihat, di ukuran laptop dan HP.
- `UJI-04` Setiap halaman diperiksa kemudahan aksesnya di kedua tema.
- `UJI-05` Semua uji landing page yang ada tetap dijalankan dan tidak dilonggarkan. Uji yang memeriksa aturan di bagian 7 disesuaikan hanya untuk alamat login dan dashboard.

## 13. Yang masih dibutuhkan dari pemilik produk

| Kapan | Yang dibutuhkan |
| --- | --- |
| Akhir Tahap 1 | Membuat akun Admin sendiri lewat perintah yang disiapkan. Email dan kata sandinya tidak perlu dikirim di chat |
| Tahap 4 | Daftar anggota dan barang diimpor sendiri dari dashboard, tidak lewat chat atau repositori |
| Sebelum rilis | RAM dan ruang disk server dari pengelola kampus, serta tempat menyimpan salinan cadangan di luar server |
| Sebelum rilis | Naskah PD/PRT yang sudah disahkan, jika berbeda dari draf |

## 14. Rujukan

Dibaca pada 26 Desember 2026.

- Susunan halaman login: [handhold.io](https://handhold.io/login)
- Kata sandi dan sesi: [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b/authenticators), OWASP [Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) dan [Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- Unggahan dan pencatatan: OWASP [File Upload](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) dan [Logging](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
- Gaya dashboard: [trionn.com](https://trionn.com/) dan [WCAG 2.2 tentang kontras selain teks](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html). Susunan menunya: [dashboard Vercel](https://vercel.com/changelog/dashboard-navigation-redesign-rollout), yang juga pindah dari menu atas ke sisi kiri pada Februari 2026
- Database: [status rilis Prisma](https://www.prisma.io/docs/orm/release-status), [migrasi Drizzle](https://orm.drizzle.team/docs/migrations), dan [hak akses PostgreSQL 18](https://www.postgresql.org/docs/18/ddl-priv.html)
- Login: [Better Auth](https://better-auth.com/docs/reference/options)
- Google: [SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [nama situs](https://developers.google.com/search/docs/appearance/site-names), dan [tidak ada jaminan peringkat](https://developers.google.com/search/docs/fundamentals/do-i-need-seo)
- Notulensi dan inventaris: [G2](https://learn.g2.com/how-to-take-meeting-minutes) dan [Snipe-IT](https://snipeitapp.com/product)
- Data pribadi: [UU Nomor 27 Tahun 2022](https://id.wikisource.org/wiki/Undang-Undang_Republik_Indonesia_Nomor_27_Tahun_2022)
- Aturan organisasi: draf PD/PRT di `bahan/02-profil/`
