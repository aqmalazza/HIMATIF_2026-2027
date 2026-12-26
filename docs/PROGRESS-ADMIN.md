# Kemajuan dashboard

Syaratnya ada di `docs/PRD-ADMIN.md`. Kemajuan landing page tetap di `docs/PROGRESS.md`.

Posisi sekarang: rencana lengkap sudah ditulis dan menunggu persetujuan. Belum ada kode login, dashboard, atau database.

## Selesai

- Branch `dashboard` dibuat dari `main` pada 26 Desember 2026, dan GitHub memeriksa setiap push ke sana.
- `AGENTS.md` mengizinkan pekerjaan dashboard hanya di branch `dashboard`.
- Daftar fitur dari pemilik produk ditulis menjadi rencana: hak akses, data, tampilan, pengaman, pustaka, lima tahap, dan daftar commit.
- Contoh tampilan login dan dashboard dibuat di `docs/contoh/`. Halaman yang dicontohkan: login, Ringkasan, Berita, dan Notulensi. Dilihat di layar 390 sampai 1920 piksel dan di kedua tema, tetapi belum setiap halaman di setiap ukuran.
- Pustaka yang diusulkan diperiksa di luar proyek. Belum ada yang dipasang.

## Diperiksa lagi di awal Tahap 1

Ketiganya belum terbukti di proyek ini. Jika hasilnya berbeda, rencananya disesuaikan dan dilaporkan.

- Pustaka login bisa dipakai hanya dari server, tanpa membuka alamat sendiri (`AMN-17`).
- Kode sesi tidak tersimpan dalam bentuk yang bisa langsung dipakai jika isi database bocor.
- Pengolah gambar Next.js bisa membaca foto dari `/media/` (`AMN-06`).

## Menunggu pemilik produk

- Jawaban "Setuju" untuk `docs/PRD-ADMIN.md` bagian 2, atau baris yang ingin diubah.
- Pendaftaran alamat `himatif.uninus.ac.id` ke pihak kampus.
