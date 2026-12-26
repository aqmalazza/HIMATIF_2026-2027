# Kemajuan dashboard

Syaratnya ada di `docs/PRD-ADMIN.md`. Kemajuan landing page tetap di `docs/PROGRESS.md`.

Posisi sekarang: Tahap 2 (ringkasan, peran, dan jejak audit) sedang dikerjakan. Pada 27 Desember 2026 pemilik produk meminta tampilan dashboard dirombak lebih dulu, lalu Tahap 2 diselesaikan sampai akhir.

## Tahap 2

| Bagian | Hasilnya |
| --- | --- |
| Tampilan baru | Menu di sisi kiri, ukuran untuk alat kerja, dan teks yang tidak penting dihapus (`ADM-12`). Butiran di login dan dashboard lebih tipis (`ADM-13`) |
| Peran | Tambah, ubah, salin, dan hapus peran di `/dashboard/peran`, dengan satu baris centang per fitur, lima contoh siap pakai, dan pratinjau menu |
| Akun pengurus | Tambah, ubah, cari, dan nonaktifkan akun di `/dashboard/akun-pengurus`. Kata sandi sementaranya tampil satu kali di pesan yang siap dikirim, dan berhenti berlaku setelah tujuh hari jika tidak dipakai |
| Jejak audit | Semua catatan di `/dashboard/jejak-audit`, dengan saringan orang, kegiatan, dan tanggal, rincian sebelum dan sesudah, serta ekspor CSV. Peran dan akun punya riwayatnya sendiri. Catatan yang lebih tua dari dua tahun terhapus otomatis saat ada yang masuk |
| Pengaturan | Periode kepengurusan dan departemen di `/dashboard/pengaturan`. Tanggal dua periode tidak bisa bertabrakan. Daftar departemen yang masih kosong bisa diisi dari landing page |

## Wajib sebelum dirilis ke server

- **Hapus semua data percobaan** (`ADM-14`), diminta pemilik produk pada 27 Desember 2026. Belum dikerjakan, karena datanya masih dipakai mencoba. Tanyakan sekali lagi sebelum menghapus, karena tidak bisa dibatalkan.

## Tahap 1

| Bagian | Hasilnya |
| --- | --- |
| Database | PostgreSQL 18 di komputer sendiri dan di GitHub, tabel akun, peran, dan jejak audit, serta dua akun database dengan hak berbeda |
| Login | `/asup` dengan kartu jalur bus yang temanya selalu kebalikan halaman, jeda setelah salah berkali-kali, dan sesi yang berakhir sendiri |
| Kode dua langkah | Wajib untuk Admin. Kode QR, kode dari aplikasi, dan sepuluh kode pemulihan |
| Akun pertama | Perintah `npm run account:create` dan `npm run account:recover`, dijalankan manusia |
| Kerangka dashboard | Header, menu, tema, Ringkasan sementara, Akun saya, penyiapan akun, serta halaman 404 dan gagal |
| Satu pintu | Setiap perubahan memeriksa sesi, hak, dan isi, lalu mencatat jejaknya dalam satu transaksi |
| Dokumentasi | `docs/PANDUAN-ADMIN.md` untuk pemakai, `docs/DOKUMENTASI-DASHBOARD.md` untuk pengembang |

### Yang berbeda dari rencana

- Ada satu cookie tambahan, yaitu penanda perangkat yang pernah berhasil masuk (`MSK-06`). Tanpa itu, orang yang sengaja salah terus dari Wi-Fi yang sama bisa membuat Ketua ikut tertahan.
- Ada aturan baru `AMN-18`. Saat database sengaja dimatikan, catatan server ternyata ikut menulis token sesi. Sekarang nilainya disembunyikan, dan diuji.
- Ringkasan baru berisi keadaan akun. Isi sebenarnya (`DSB-02` sampai `DSB-08`) menyusul bersama fiturnya.

### Yang diperiksa di awal tahap

- Pustaka login bisa dipakai hanya dari server, tanpa membuka alamat sendiri (`AMN-17`). Terbukti.
- Isi database yang bocor tidak cukup untuk masuk, karena cookie sesi ditandatangani dengan kunci yang tidak ada di database. Terbukti.
- Pengolah gambar Next.js bisa membaca foto dari `/media/` (`AMN-06`). Belum diperiksa, dan dipindahkan ke awal Tahap 3.

### Langkah pertama Ketua, dicoba dari awal

Dicoba 27 Desember 2026 di komputer pemilik produk, dengan database uji.

| Langkah | Hasil |
| --- | --- |
| Membuat dan memulihkan akun di konsol Windows yang asli | Berjalan. Kata sandinya tidak pernah tampil |
| Masuk dan menyiapkan akun lewat `npm run dev` | Dialog tertutup sendiri begitu dibuka. Sudah dibetulkan |
| Membaca isi kode QR | Nama situsnya tertulis `HIMATIF+UNINUS`. Sudah dibetulkan |
| Menyalakan database setelah mati mendadak | Pulih sendiri dalam 5 detik, dan situs yang sedang menyala tersambung lagi |

### Yang belum terbukti

- Masuk lewat Safari, dan lewat Nginx di server. Nginx masih menolak pengiriman form sampai Tahap 5 (`AMN-03`), jadi untuk sementara dashboard hanya bisa dipakai di komputer sendiri.

## Data contoh

Tidak ada data contoh di dashboard. Nama kabinet dan logonya diambil dari `content/`, sama seperti landing page.

## Sebelum Tahap 1

- Branch `dashboard` dibuat dari `main` pada 26 Desember 2026, dan GitHub memeriksa setiap push ke sana.
- `AGENTS.md` mengizinkan pekerjaan dashboard hanya di branch `dashboard`.
- Contoh tampilan dibuat di `docs/contoh/`. Versi pertama memakai Neumorphism dan ditolak. Versi kedua mengikuti landing page dan trionn.com. Keduanya sudah dihapus: login sudah jadi, dan susunan dashboard diganti pada 27 Desember 2026.

## Menunggu pemilik produk

- Pendaftaran alamat `himatif.uninus.ac.id` ke pihak kampus.
