# Serah terima: dari landing page ke login dan admin

Untuk siapa pun yang mengerjakan halaman login dan fitur admin, baik junior maupun asisten AI di sesi baru. Isinya: apa yang sudah terjadi, cara bekerja berdampingan dengan pekerjaan landing page, apa yang sudah disiapkan, dan apa yang akan bentrok.

Ditulis 26 Desember 2026 pada `main` commit `2a6a9b8`. Cara kerja kodenya ada di `docs/DOKUMENTASI.md`, jadi tidak diulang di sini.

## 1. Baca ini dulu

1. Landing page selesai secara kode dan sudah ada di `main`. Data asli dan rilis masih menunggu.
2. Belum ada satu baris pun kode login, admin, atau database.
3. Pada 26 Desember 2026, pemilik produk memutuskan ada sesi kerja terpisah yang fokus dari halaman login sampai fitur-fitur admin. Pekerjaan landing page tetap di sesi lama.
4. `AGENTS.md` mengizinkan login, admin, dan database hanya di branch `dashboard`. Larangan di `docs/PRD.md` tetap berlaku untuk pekerjaan landing page.
5. Syarat admin ditulis di `docs/PRD-ADMIN.md`. Isinya baru keputusan awal: fiturnya masih direncanakan pemilik produk. Rencana lama di "tab Arsip" (PRD bagian 1) tidak boleh dibaca atau dikerjakan AI, kecuali pemilik produk sendiri yang membagikannya.

Urutan membaca: `AGENTS.md`, dokumen ini, `docs/DOKUMENTASI.md`, `docs/PROGRESS.md`, lalu PRD bagian 5 dan 6.

## 2. Ringkasan percakapan landing page

Seluruhnya dikerjakan 25 dan 26 Desember 2026.

| Putaran | Yang diminta pemilik produk | Hasil |
| --- | --- | --- |
| Tahap 1 | Kerangka, data contoh, pengaman dasar | Selesai dan dikonfirmasi |
| Tahap 2 dan 3 | Isi asli, desain, animasi, keamanan, konfigurasi rilis. Yang belum ada boleh diisi contoh | Selesai secara kode |
| Revisi hero | Animasi logo bongkar pasang seperti trionn.com, tema gelap yang mewah, tombol tema, teks "HIMATIF GLORY" | Panggung WebGL dan tirai pembuka |
| Revisi hero lanjutan | Tanpa rekaman, tanpa warna kuning, butiran dari kode, gulir halus, efek tahan klik | Selesai |
| Galeri dan Pengurus | Pamer foto setelah hero, lalu semua pengurus dalam bentuk pohon | Selesai, fotonya masih contoh |
| Sepuluh permintaan | Visi Misi dengan benda yang berubah, Program kerja mendatar, berita berputar, kalender | Selesai |
| Dua belas permintaan | Karya disembunyikan dulu, footer dirapikan, WhatsApp admin, tema bawaan gelap | Selesai |
| Tujuh permintaan | Benda Visi Misi menjadi komponen mesin, ganti tema dengan efek glitch | Selesai |
| Dua putaran terakhir | Glitch tanpa tersendat dan garisnya bercampur tebal tipis, teks berjalan tidak berhenti, petak Visi Misi lebih lama terlihat | Selesai, `main` hijau |

### Keputusan yang masih berlaku

- Database memakai PostgreSQL. PRD menyebut Prisma dan Better Auth sebagai rencananya.
- Admin atau ketua himpunan nanti bisa menyalakan dan mematikan section Karya dari halaman admin.
- Nomor WhatsApp dan email himpunan di `content/site.json` adalah kontak resmi, jadi boleh tampil.
- Kas dan toko tidak akan dibuat (PRD bagian 1).
- Pustaka boleh dipasang jika memang dibutuhkan. Izin ini diberikan saat mengerjakan landing page, jadi untuk admin tanyakan lagi dan sebutkan alasannya.
- Merge ke `main` boleh langsung dilakukan jika semua pemeriksaan hijau, untuk landing page maupun dashboard.

### Cara kerja yang disukai pemilik produk

- Berbahasa Indonesia, dengan penjelasan yang tidak terlalu teknis.
- Langsung mengerjakan, lalu satu laporan yang jujur di akhir, termasuk yang belum berhasil atau belum diuji.
- Tidak mengulang pekerjaan yang sudah selesai dan tidak mengulang uji yang sudah pasti lulus.
- Data yang belum ada boleh diisi contoh berawalan `[CONTOH]`, asalkan di akhir ada daftarnya.
- Kredensial tidak pernah masuk ke repositori.
- Selera tampilannya dirangkum di `docs/DOKUMENTASI.md` bagian 8.

## 3. Bekerja berdampingan dengan sesi landing page

Pemilik produk memutuskan kedua pekerjaan memakai folder lokal yang sama, tanpa worktree. Yang membedakan hanya branch-nya: `landing-page` atau `dashboard`. Folder hanya bisa membuka satu branch, jadi kedua sesi harus bergantian.

```sh
git status                      # harus bersih sebelum pindah
git switch dashboard            # atau landing-page
git fetch personal
git merge personal/main         # ambil hasil terbaru dari pekerjaan lain
```

- Commit dan push dulu semua perubahan sebelum berpindah branch.
- Periksa branch yang aktif sebelum menulis kode. Commit di branch yang salah akan ikut terbawa ke pekerjaan lain.
- Jika `package-lock.json` berbeda antarbranch, jalankan `npm ci` setelah pindah.

Nama remote di komputer pemilik produk adalah `personal`. Jika berbeda, sesuaikan.

- Port 3000 dipakai pemilik produk, 3100 dipakai uji browser, dan 3210 dipakai sesi landing page.
- Komputer pemilik produk hanya punya RAM 8 GB dan ruang disk yang sempit. Jangan menjalankan dua build bersamaan.
- Sering-sering gabungkan `personal/main` ke branch `dashboard`, supaya bentroknya kecil.
- Pakai `git add` dengan nama berkas, bukan `git add -A`.

### Pembagian wilayah

| Wilayah | Pemilik |
| --- | --- |
| `src/features/landing/`, `src/components/theme/`, `motion/`, `webgl/`, `background/`, `layout/`, dan `content/` | Sesi landing page |
| Folder baru untuk admin, login, dan database | Sesi admin |
| `src/proxy.ts`, `next.config.ts`, `src/app/layout.tsx`, `src/app/globals.css`, `src/styles/`, `src/server/content/`, `package.json`, `.github/`, `deploy/`, `Dockerfile` | Bersama. Ubah sekecil mungkin dalam commit tersendiri, lalu cepat gabungkan |

Catatan kemajuan dashboard ada di `docs/PROGRESS-ADMIN.md`, terpisah dari `docs/PROGRESS.md` yang sering berubah dan mudah bentrok.

## 4. Yang sudah disiapkan

| Yang sudah ada | Manfaatnya |
| --- | --- |
| Grup folder `src/app/(public)/` | Halaman admin masuk sebagai grup sendiri tanpa memindahkan landing page |
| Semua fungsi di `src/server/content/index.ts` bersifat `async` | Sumbernya bisa diganti ke database tanpa mengubah komponen landing page |
| Skema Zod untuk semua isi | Bisa dipakai lagi untuk memeriksa form admin di server, jadi aturannya tetap satu |
| Kolom `published`, `featured`, `order`, dan `hiddenSections` | Tinggal diberi saklar di halaman admin |
| `services[].href` di `landing.json` | `null` tampil sebagai "Segera hadir". Diisi alamat dalam situs jika layanannya sudah ada |
| Token warna, tombol tema, `ButtonLink`, `Logo`, `Label`, `ImageBox` | Tampilan admin bisa langsung selaras |
| Kontainer, Nginx, dan pemindai keamanan di GitHub | Database cukup ditambahkan sebagai layanan baru |

### Isi yang mungkin dikelola admin

Ini pemetaan dari data yang sudah ada, bukan daftar fitur yang sudah disetujui.

| Berkas sekarang | Yang bisa dikelola |
| --- | --- |
| `programs.json`, `events.json`, `posts.json`, `projects.json` | Tambah, ubah, terbitkan, sembunyikan |
| `officers.json`, `departments.json` | Nama, jabatan, foto, dan kutipan pengurus |
| `gallery.json` | Tujuh foto dan keterangannya |
| `site.json`, `profile.json`, `vision.json` | Kontak, media sosial, profil kabinet, visi, dan misi |
| `landing.json` | Saklar section, teks pembuka, dan layanan |

## 5. Pengaman yang akan bentrok dengan login

Situs ini diamankan dengan anggapan tidak ada login, form, atau database. Setiap baris di bawah perlu diputuskan bersama pemilik produk lebih dulu (`SEC-22`), lalu diubah sesempit mungkin. **Landing page harus tetap seketat sekarang.**

| Pengaman sekarang | Letak | Akibatnya untuk login | Usulan |
| --- | --- | --- | --- |
| `form-action 'none'` | `src/proxy.ts` | Form HTML biasa ditolak browser. Pengiriman lewat `fetch` tetap bisa | `'self'` khusus halaman login dan admin |
| Tanpa cookie (`SEC-08`) | PRD, `tests/e2e/security.spec.ts` | Sesi login butuh cookie | Cookie sesi hanya setelah login: `HttpOnly`, `Secure`, `SameSite`. Uji untuk pengunjung `/` tetap ada |
| Hanya GET dan HEAD (`SEC-14`) | `deploy/nginx.conf`, `tests/e2e/rilis.spec.ts` | Login dan Server Action memakai POST, jadi dijawab 405 | Izinkan POST hanya di alamat login dan admin. `/` tetap 405 |
| Isi permintaan paling besar 16 KB | `deploy/nginx.conf` | Unggah foto gagal | Batas lebih besar hanya di alamat unggah |
| 50 permintaan per detik per IP | `deploy/nginx.conf` | Terlalu longgar untuk menahan tebak kata sandi | Batas khusus login per akun dan per IP. Satu kampus bisa memakai satu IP |
| Gambar hanya dari `/images/`, tanpa `blob:` | `next.config.ts`, `src/proxy.ts` | Foto unggahan dan pratinjau `blob:` tidak tampil | Rute gambar sendiri yang memeriksa berkas. Pratinjau bisa memakai `data:` |
| Berkas kontainer hanya bisa dibaca (`SEC-12`) | `deploy/docker-compose.yml` | Unggahan tidak bisa disimpan di folder aplikasi | Volume khusus unggahan |
| RAM kontainer 768 MB | `deploy/docker-compose.yml` | Database tidak boleh ikut di kontainer yang sama | Layanan PostgreSQL terpisah tanpa port ke luar, dengan volume dan cadangan rutin |
| `npm ci --ignore-scripts` | `Dockerfile` | Pustaka yang membuat kode saat dipasang, seperti Prisma, tidak berjalan otomatis | Jalankan langkah pembuatannya secara eksplisit |
| Daftar berkas yang diizinkan | `.dockerignore` | Folder baru seperti `prisma/` tidak ikut ke image | Tambahkan ke daftar itu |
| Penolak alamat berisi kata sandi | `.githooks/pre-commit` | `DATABASE_URL` lengkap ditolak, termasuk di berkas contoh | Tulis nilainya hanya di `.env`. Di `.env.example`, kosongkan |

Aturan tambahan yang sebaiknya dipakai sejak awal:

- Periksa hak akses di setiap fungsi server yang membaca atau mengubah data, bukan hanya di `src/proxy.ts` atau di halaman. Server Action bisa dipanggil langsung lewat POST. Rinciannya ada di `node_modules/next/dist/docs/app/guides/authentication.md` dan `data-security.md`.
- Halaman admin memakai `Cache-Control: no-store` dan tidak masuk mesin pencari.
- Pesan login yang gagal tidak memberi tahu apakah emailnya terdaftar.
- Catat siapa mengubah apa dan kapan.
- Data mahasiswa di database tidak pernah masuk ke `content/`, `tests/fixtures/`, atau commit. Uji pencari NIM sekarang hanya memeriksa `content/`.
- Akun pertama dibuat lewat perintah yang dijalankan manusia. Kata sandinya tidak ditulis di kode atau dokumen.

## 6. Jebakan di kerangka yang dipakai bersama

- **`src/app/layout.tsx` dipakai semua halaman.** Skrip `restartOnReload` di dalamnya dibuat untuk landing page. Saat halaman dimuat ulang, skrip itu mematikan ingatan posisi gulir dan menghapus `#bagian` dari alamat. Batasi ke landing page sebelum membuat halaman admin.
- **`globals.css` memuat CSS seluruh landing page.** Nama kelasnya global. Pakai Tailwind atau awalan sendiri di admin, dan hindari nama yang sudah ada seperti `wadah`, `bidang`, `kepala`, `kaki`, dan `gangguan`.
- **Ukuran dasar huruf bukan 16 piksel.** Halaman diperkecil lewat `--skala`, dan admin ikut mengecil.
- **`Navbar` dan `Footer` dibuat untuk tautan antarbagian landing page.** Buat header sendiri untuk admin. `ThemeToggle` dan `Logo` bisa dipakai langsung.
- **`tests/e2e/bantuan.ts` menunggu tirai pembuka.** Halaman admin tidak punya tirai, jadi pakai `page.goto` biasa.
- **Landing page sekarang tetap hidup tanpa database.** Setelah isinya pindah ke database, gangguan database bisa mematikannya. Siapkan cadangan, misalnya salinan isi terakhir yang berhasil dibaca.
- **`next build` memeriksa `content/`.** Selama JSON masih menjadi sumber atau data awal, pemeriksaan itu harus tetap ada.

## 7. Usulan urutan kerja

Usulan ini baru berlaku setelah disetujui pemilik produk. Setiap baris bisa dirilis sendiri tanpa merusak landing page.

1. Lengkapi `docs/PRD-ADMIN.md` dari rencana fitur pemilik produk, lalu minta persetujuan.
2. Siapkan branch, pemeriksaan otomatis, dan perubahan pengaman yang sudah disetujui, beserta ujinya.
3. Pasang PostgreSQL dan struktur tabel untuk akun, sesi, dan catatan perubahan.
4. Buat login, keluar, dan pembatasan percobaan. Uji juga yang gagal: kata sandi salah, sesi habis, peran tidak cukup.
5. Buat kerangka admin: header, menu, dan halaman awal yang hanya bisa dibuka setelah login.
6. Pindahkan satu jenis isi dulu dari JSON ke database, misalnya kegiatan. Data awalnya diimpor lewat skema yang sudah ada.
7. Lanjutkan ke jenis isi lain, saklar section, lalu unggahan foto.
8. Perbarui `deploy/README.md`: cadangan database, pemulihan, dan variabel rahasia.

Tanda selesai untuk setiap langkah: format, lint, tipe, uji unit, build, dan uji browser lulus, serta semua uji landing page tetap hijau.

## 8. Yang harus ditanyakan ke pemilik produk

`A-09` dan alamat login di `A-08` sudah dijawab. Jawaban dan usulan untuk yang lain ada di `docs/PRD-ADMIN.md`.

| Kode | Pertanyaan | Kenapa penting |
| --- | --- | --- |
| A-01 | Bolehkah isi tab Arsip dipakai? Jika boleh, salin bagian admin ke `docs/PRD-ADMIN.md` | Tanpa ini, fitur admin hanya tebakan |
| A-02 | Siapa saja yang bisa masuk, dan apa beda hak tiap peran? | Menentukan tabel akun dan semua pemeriksaan hak akses |
| A-03 | Masuk dengan apa: email dan kata sandi, akun Google, atau keduanya? | Akun Google berarti situs berhubungan dengan pihak lain |
| A-04 | Siapa yang membuat akun, dan bagaimana jika lupa kata sandi? | Pemulihan lewat email butuh layanan pengirim email |
| A-05 | Fitur admin mana yang paling dulu dibutuhkan? | Menentukan urutan kerja |
| A-06 | Apakah aspirasi, bank materi, surat, dan peluang termasuk pekerjaan ini? | Keempatnya sudah tampil sebagai "Segera hadir" |
| A-07 | Data mahasiswa apa yang boleh disimpan, dan berapa lama? | Menyangkut data pribadi |
| A-08 | Alamat halaman login dan admin | Dipakai di Nginx dan pengaman |
| A-09 | Server kampus: SSH dan Docker, atau hanya cPanel (`K-04`)? | PostgreSQL dan kontainer belum tentu bisa dipasang |
| A-10 | Apakah landing page dinyatakan selesai? | PRD bagian 9 menyebut dashboard dibahas setelah pernyataan ini |

## 9. Daftar periksa sebelum menulis kode

- [x] `AGENTS.md` sudah mengizinkan login, admin, dan database
- [ ] Bagian 8 sudah dijawab, paling tidak `A-01` sampai `A-05`
- [x] Branch `dashboard` sudah siap
- [x] `git config core.hooksPath` menjawab `.githooks`
- [x] `npm test` dan `npm run build` lulus di branch `dashboard`
- [ ] Perubahan pengaman di bagian 5 sudah disetujui
