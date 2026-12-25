# Kemajuan

Tahap aktif: 2

| Tahap | Status | Dikonfirmasi pemilik produk |
| --- | --- | --- |
| 1. Fondasi dan kerangka | Selesai | Ya, 25 Desember 2026 |
| 2. Isi, desain, dan animasi | Menunggu bahan dan persetujuan rencana | Belum |
| 3. Keamanan, mutu, dan rilis | Menunggu Tahap 2 | Belum |

## Perubahan di tahap aktif

- Paket awal sudah ada di `main`. Pekerjaan Tahap 1 berjalan di branch `landing-page`.
- Akhir baris berkas diseragamkan menjadi LF.
- Proyek Next.js 16.5, TypeScript, dan Tailwind siap, dengan token tampilan netral.
- ESLint, Prettier, cek tipe, Vitest, dan Playwright siap. Memakai ESLint 9 dan TypeScript 6 karena `eslint-config-next` belum mendukung versi di atasnya.
- CSP dengan nonce dan header keamanan aktif di semua halaman, termasuk 404, dan diuji di browser.
- `/api/health` menjawab `{"status":"ok"}` (T-07).
- Skema untuk 8 berkas isi. Alamat layanan yang mengarah ke situs lain (`//...`) ditolak.
- GitHub Actions menjalankan semua pemeriksaan di setiap push dan pull request.
- Data contoh untuk 8 berkas isi, semuanya lolos skema (T-01).
- Build berhenti jika isi salah, dengan menyebut nama berkas dan kolomnya.
- Pintu data `@/server/content` dan fungsi pemilih isi siap dan diuji (T-02, T-03).
- LP-01 Navbar: selalu terlihat, penanda section aktif, dan menu HP yang bisa ditutup dengan Esc (T-05).
- LP-02 Hero: nama, kampus, kalimat pengenal, dan tombol terlihat tanpa scroll di 360 x 640.
- LP-04 Tentang: profil, kabinet, dan angka. Angka kosong atau 0 tidak tampil.
- LP-05 Program kerja: tiga kartu dengan label status dan divisi.
- LP-06 Kegiatan: hitung mundur dan tiga jadwal WIB. Tetap tampil saat tidak ada kegiatan.
- LP-07 Karya: satu karya utama dan dua lainnya. Tautan demo dan kode hanya tampil jika diisi.
- LP-08 Pengurus: maksimal 4 kartu, bisa dibuka dengan klik, ketuk, atau Enter. Tanpa foto tampil inisial.
- LP-10 Berita: tiga berita terbaru, yang paling baru paling menonjol.
- LP-11 Layanan: empat layanan berlabel "Segera hadir" dan tombol Hubungi kami.
- LP-12 Footer dan halaman 404 selesai.
- Uji daftar kosong (T-04), semua tautan (T-06), keyboard, dan tampilan tanpa JavaScript.
- Next.js tidak lagi menyisipkan teks ke `AGENTS.md` saat `npm run dev` dijalankan.
- Skema menolak kolom yang tidak dikenal, atas persetujuan pemilik produk. Salah ketik seperti `publised` kini menghentikan build.
- Hook `pre-commit` menolak berkas dan teks yang mirip kredensial. Pemindaian seluruh riwayat Git bersih.
- Tahap 1 dikonfirmasi pemilik produk.
- Pengujian memakai data contoh sendiri di `tests/fixtures/`, terpisah dari isi situs.
- Isi asli: nama, kontak, dan logo HIMATIF UNINUS.
- Isi asli: kalimat pengenal dan foto gedung fakultas di hero.
- Isi asli: profil, kabinet, tahun berdiri, dan jumlah pengurus. Foto bersama masih contoh.
- Isi asli: nama dan jabatan empat pengurus inti, tanpa NIM.
- Desain: warna dari filosofi logo dan huruf Plus Jakarta Sans yang disajikan dari server sendiri.
- Desain: gaya kartu, label, judul, dan kotak gambar kosong.
- Desain LP-01 Navbar dan menu HP.
- Desain LP-02 Hero dengan foto gedung fakultas.
- Desain LP-04 Tentang.
- Desain LP-05 Program kerja.
- Desain LP-06 Kegiatan.
- Desain LP-07 Karya.
- Desain LP-08 Pengurus.
- Desain LP-10 Berita.
- Desain LP-11 Layanan.
- Desain LP-12 Footer dan halaman 404.
- Pustaka animasi GSAP dan `@gsap/react` terpasang. Penerbit resmi, tanpa skrip pemasangan, `npm audit` bersih.
- Animasi LP-02 Hero. Teks hero tidak digerakkan supaya langsung terbaca.
- Animasi LP-04 Tentang.
- Animasi LP-05 Program kerja.
- Animasi LP-06 Kegiatan.
- Animasi LP-07 Karya.
- Animasi LP-08 Pengurus.
- Animasi LP-10 Berita.
- Animasi LP-11 Layanan. Animasi mati jika pengguna memilih gerakan minimal, dan ini diuji.
- Uji halaman mengikuti section yang tampil, dan menu harus sama persis dengannya.
- Isi contoh: jam sekretariat dan lima media sosial. Tautan peta mencari alamat asli kampus di Google Maps.
- Isi contoh: kutipan, Instagram, dan LinkedIn pengurus inti, supaya kartunya bisa dibuka.
- Program contoh yang tidak terbit dihapus dari isi situs. DTA-02 tetap diuji dengan data di `tests/fixtures/`.

## Data yang masih memakai contoh

Teks contoh di `content/` memakai awalan `[CONTOH]`.
Nilai di bawah tidak bisa diberi awalan, jadi harus diperiksa satu per satu di Tahap 2:

- `profile.json`: foto bersama masih gambar contoh. Jumlah program kerja dikosongkan sampai datanya ada.
- `programs.json`: status dan tanggal mulai. Satu item sengaja tidak terbit untuk menguji DTA-02.
- `events.json`: tanggal dan jam. Kegiatan contoh terakhir selesai 21 Maret 2027, setelah itu section tampil kosong.
- `projects.json`: tahun, teknologi, dan tautan.
- `officers.json`: nama dan jabatan sudah asli. Foto, kutipan, dan media sosial belum ada.
- `posts.json`: kategori, tanggal, dan tautan.
- Semua gambar kosong (`null`) dan tampil sebagai kotak netral.

## Bahan Tahap 2

Sudah ada:

- Logo himpunan dan logo kabinet (SVG, tidak memuat skrip atau tautan luar).
- Nama, singkatan, kampus, tahun berdiri, dan fungsi himpunan, dari draf sidang Mubes 2026.
- Nama kabinet, periode, dan arti warna logo, dari dokumen filosofi logo.
- Susunan pengurus 2026-2027, alamat, dan email, dari dokumen susunan pengurus.

Belum ada:

- Desain di `09-desain`: gaya tampilan, huruf, dan animasi (K-03).
- Program kerja, minimal 3, dan foto bersama. Keduanya wajib sebelum rilis.
- Foto pengurus inti. Tanpa foto, yang tampil adalah inisial.
- Kegiatan, karya, berita, tautan media sosial, dan jam sekretariat. Semuanya boleh kosong.

Perlu dipastikan:

- Berkas Mubes masih berjudul draf. Apakah isinya sudah disahkan?
- Sekretariat: kop surat menulis Gedung Fakultas Teknik dan Pertanian, draf Mubes menulis sekretariat SEMA F-TEK.
- Email di kop surat memakai nama program studi. Apakah itu email himpunan?

## Pertanyaan untuk pemilik produk

- Lihat "Belum ada" dan "Perlu dipastikan" di atas.

## Catatan untuk tahap berikutnya

- ESLint 9 sudah tidak didukung pembuatnya. Naikkan versinya setelah plugin `eslint-config-next` mendukung ESLint 10.
- Node.js di komputer pengembang masih versi 24. GitHub Actions sudah memakai versi 26 sesuai PRD.
- CSP produksi mengalihkan permintaan ke HTTPS, jadi hasil build perlu HTTPS jika dibuka dari HP.
