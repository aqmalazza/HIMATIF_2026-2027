# Kemajuan dashboard

Syaratnya ada di `docs/PRD-ADMIN.md`. Kemajuan landing page tetap di `docs/PROGRESS.md`.

Posisi sekarang: rencana disetujui pada 26 Desember 2026, dan Tahap 1 (fondasi dan login) sedang dikerjakan.

## Selesai

- Branch `dashboard` dibuat dari `main` pada 26 Desember 2026, dan GitHub memeriksa setiap push ke sana.
- `AGENTS.md` mengizinkan pekerjaan dashboard hanya di branch `dashboard`.
- Daftar fitur dari pemilik produk ditulis menjadi rencana: hak akses, data, tampilan, pengaman, pustaka, lima tahap, dan daftar commit.
- Contoh tampilan dibuat di `docs/contoh/`: login, Ringkasan, Berita, Kalender, dan Notulensi. Versi pertama dashboard memakai Neumorphism dan ditolak. Versi kedua mengikuti landing page dan trionn.com. Dilihat di layar 390, 1310, dan 1920 piksel, tetapi belum setiap halaman di setiap ukuran dan tema.
- Pustaka yang diusulkan diperiksa di luar proyek. Belum ada yang dipasang.

## Diperiksa lagi di awal Tahap 1

Ketiganya belum terbukti di proyek ini. Jika hasilnya berbeda, rencananya disesuaikan dan dilaporkan.

- Pustaka login bisa dipakai hanya dari server, tanpa membuka alamat sendiri (`AMN-17`).
- Kode sesi tidak tersimpan dalam bentuk yang bisa langsung dipakai jika isi database bocor.
- Pengolah gambar Next.js bisa membaca foto dari `/media/` (`AMN-06`).

## Menunggu pemilik produk

- Tanggapan untuk contoh dashboard versi kedua.
- Pendaftaran alamat `himatif.uninus.ac.id` ke pihak kampus.
