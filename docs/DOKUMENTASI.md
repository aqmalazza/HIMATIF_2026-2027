# Dokumentasi teknis situs HIMATIF

Untuk pengembang yang baru pertama kali membuka proyek ini, termasuk junior dan asisten AI. Setelah membacanya, kamu bisa menjalankan situs di komputer sendiri, tahu letak setiap hal, dan bisa mengubahnya tanpa merusak bagian lain.

Ditulis 26 Desember 2026, untuk keadaan `main` pada commit `2a6a9b8`. Jika isi dokumen ini berbeda dengan kodenya, kodenya yang benar. Perbaiki dokumennya.

## 1. Gambaran singkat

Situs ini adalah landing page satu halaman untuk Himpunan Mahasiswa Teknik Informatika Universitas Islam Nusantara, periode 2026–2027. Halamannya ada di alamat `/`.

| Pertanyaan | Jawaban |
| --- | --- |
| Apa yang sudah ada? | Landing page lengkap dengan animasi, dua tema, halaman 404, dan konfigurasi rilis |
| Dari mana isinya? | Berkas JSON di `content/`. Database baru dipakai dashboard |
| Bagaimana login dan dashboard? | Dikerjakan terpisah, lihat `docs/DOKUMENTASI-DASHBOARD.md` |
| Sudah tayang? | Belum. Menunggu data asli, alamat situs, dan akses server |
| Siapa yang memutuskan? | Pemilik produk. Keputusannya dicatat di `docs/PROGRESS.md` |

### Dokumen mana untuk apa

| Dokumen | Isinya | Kapan dibaca |
| --- | --- | --- |
| `AGENTS.md` | Aturan kerja singkat | Selalu, paling pertama |
| `docs/PRD.md` | Syarat produk, aturan data (`DTA`), arsitektur (`ARC`), dan keamanan (`SEC`) | Saat butuh alasan di balik sebuah aturan |
| `docs/PROGRESS.md` | Yang sudah dikerjakan, keputusan pemilik produk, data contoh, dan yang masih menunggu | Sebelum mulai bekerja |
| `docs/DOKUMENTASI.md` | Dokumen ini: cara kerja kodenya | Saat baru bergabung |
| `docs/STRUKTUR.md` | Tabel "ingin mengubah apa, buka berkas mana" | Setiap hari |
| `docs/SERAH-TERIMA.md` | Bekal untuk pekerjaan login dan admin | Sebelum menyentuh login, admin, atau database |
| `docs/PRD-ADMIN.md`, `docs/PROGRESS-ADMIN.md` | Syarat dan kemajuan dashboard | Saat mengerjakan dashboard |
| `docs/DOKUMENTASI-DASHBOARD.md` | Cara kerja login, hak akses, dan database | Saat mengerjakan dashboard |
| `docs/PANDUAN-ADMIN.md` | Cara memakai dashboard, tanpa istilah teknis | Oleh Ketua dan pengurus |
| `deploy/README.md` | Cara memasang di server, langkah demi langkah | Saat rilis |

Jika PRD berbeda dengan keputusan pemilik produk yang lebih baru di `docs/PROGRESS.md`, ikuti keputusan yang lebih baru. Tampilan landing page sudah banyak berbeda dari PRD karena alasan ini.

## 2. Mulai dari nol

### Yang dibutuhkan

- Node.js 24 ke atas. GitHub dan server memakai versi 26.
- Git. Di Windows, pakai Git Bash atau PowerShell.
- Koneksi internet saat memasang dan membangun. Huruf Plus Jakarta Sans diunduh saat build, lalu disajikan dari server sendiri.

### Langkah

```sh
git clone https://github.com/aqmalazza/HIMATIF_2026-2027.git
cd HIMATIF_2026-2027
git config core.hooksPath .githooks   # wajib, sekali per komputer
npm ci                                # bukan npm install, supaya versinya persis sama
npm run dev                           # buka http://localhost:3000
```

Folder `bahan/` di repositori hanya berisi petunjuk. Berkas aslinya (logo, PDF, dokumen) hanya ada di komputer pemilik produk dan sengaja tidak ikut ke GitHub.

### Perintah yang tersedia

| Perintah | Gunanya |
| --- | --- |
| `npm run dev` | Menjalankan situs untuk pengembangan. Perubahan langsung terlihat |
| `npm run build` | Memeriksa isi `content/`, lalu membangun versi produksi |
| `npm run start` | Menjalankan hasil build. Port diatur lewat variabel `PORT`, bawaannya 3000 |
| `npm run check:content` | Memeriksa semua berkas di `content/` |
| `npm run check:release` | Mendaftar data contoh yang masih tersisa. Harus bersih sebelum rilis |
| `npm run format` | Merapikan semua berkas dengan Prettier |
| `npm run lint` | Memeriksa kesalahan kode dan aturan arsitektur |
| `npm run typecheck` | Memeriksa tipe TypeScript |
| `npm test` | Uji unit (Vitest), sekitar 10 detik |
| `npm run test:e2e` | Uji di browser (Playwright). Jalankan `npm run build` lebih dulu |

Uji browser butuh `npx playwright install chromium` sekali saja.

Mode pengembangan lebih lambat daripada versi produksi. Ukur kelancaran animasi hanya dari hasil `npm run build`.

## 3. Teknologi

| Bagian | Dipakai | Catatan |
| --- | --- | --- |
| Kerangka | Next.js 16.5 (App Router), React 19.3 | `src/proxy.ts` adalah pengganti `middleware.ts` di versi lama |
| Bahasa | TypeScript 6, mode strict | `noUncheckedIndexedAccess` menyala: `daftar[0]` bisa `undefined` |
| Gaya | Tailwind CSS 4 dan CSS biasa | Tanpa `tailwind.config`. Tokennya di `src/styles/tokens.css` |
| Pemeriksa data | Zod 4 | Satu skema per berkas isi |
| Animasi | GSAP 3.15 dengan ScrollTrigger, Lenis 1.3 | Lenis menghaluskan gulir roda mouse |
| Gambar 3D | WebGL2 langsung | Tanpa pustaka 3D |
| Pengujian | Vitest 5, Playwright 1.66 | |
| Rilis | Docker Compose, Nginx | |

Versi dikunci di `package-lock.json`. Panduan resmi yang cocok dengan versi Next.js terpasang ada di `node_modules/next/dist/docs/`. Pakai itu, bukan ingatan atau artikel lama (aturan `VER-04`).

## 4. Peta folder

```text
content/                 isi situs, 11 berkas JSON
public/images/           logo dan foto
src/
  proxy.ts               memasang CSP dan nonce di setiap permintaan
  app/
    layout.tsx           kerangka semua halaman: huruf, metadata, skrip tema
    globals.css          pintu masuk semua CSS
    (public)/page.tsx    landing page
    not-found.tsx        halaman 404
    api/health/          pemeriksa kesehatan server
    robots.ts, sitemap.ts, .well-known/security.txt/
  server/
    content/             pintu data: schema.ts, select.ts, index.ts
    app-url.ts           alamat situs dari variabel APP_URL
  features/landing/      satu folder per bagian landing page
  components/            komponen bersama
    layout/              header (navbar) dan footer
    theme/               tombol tema dan efek glitch
    motion/              alat bantu gerak
    webgl/               alat bantu kartu grafis
    background/          cahaya dan butiran latar
    ui/                  tombol, logo, label, kotak gambar
  styles/                tokens.css, base.css, utilities.css
scripts/                 pemeriksa isi, pemecah logo, penyala hasil build
tests/unit, tests/e2e    pengujian
tests/fixtures/          data contoh khusus pengujian
deploy/                  Docker Compose, Nginx, panduan server
```

Tiga aturan yang dijaga ESLint atau pengujian:

1. Berkas JSON hanya boleh diimpor oleh `src/server/content/`. Komponen lain mengambil data dari `@/server/content`.
2. `src/components/` tidak boleh mengimpor dari `src/features/` atau `src/app/`.
3. `dangerouslySetInnerHTML`, `eval`, dan sejenisnya dilarang.

## 5. Yang terjadi saat halaman dibuka

```mermaid
flowchart TD
  A[Browser meminta /] --> B[src/proxy.ts<br/>membuat nonce dan CSP]
  B --> C[src/app/layout.tsx<br/>huruf, metadata, skrip tema]
  C --> D["src/app/(public)/page.tsx"]
  D --> E["getLandingData()<br/>src/server/content/index.ts"]
  E --> F[content/*.json]
  E --> G[schema.ts memeriksa<br/>select.ts memilih dan mengurutkan]
  G --> H[LandingPage menyusun semua section]
  H --> I[HTML lengkap dikirim ke browser]
  I --> J[motion.tsx memuat animasi<br/>setelah halaman tampil]
```

Dua hal penting dari alur ini:

- **Halaman dibuat ulang pada setiap permintaan.** `layout.tsx` membaca header permintaan untuk mengambil nonce, jadi halaman tidak pernah menjadi berkas statis. Keuntungannya, kegiatan yang sudah lewat langsung hilang tanpa build ulang.
- **Animasi hanya tambahan.** HTML dari server sudah berisi semua teks. Tanpa JavaScript, atau jika pengunjung memilih gerakan minimal di perangkatnya, semua isi tetap terbaca.

## 6. Pintu data

Semua isi situs lewat `src/server/content/`. Isinya tiga berkas:

| Berkas | Tugas |
| --- | --- |
| `schema.ts` | Bentuk setiap berkas isi, ditulis dengan Zod. Tipe TypeScript dibuat dari skema ini |
| `select.ts` | Menyaring yang belum terbit dan mengurutkan. Fungsi murni, mudah diuji |
| `index.ts` | Fungsi yang dipanggil halaman, misalnya `getSite()` dan `getLandingData()` |

Semua fungsinya `async` walaupun sumbernya masih berkas. Ini disengaja: saat pindah ke database, hanya `index.ts` yang berubah.

### Berkas isi

| Berkas | Bentuk | Fungsi | Tampil di | Yang dipilih |
| --- | --- | --- | --- | --- |
| `site.json` | Objek | `getSite` | Header, hero, Pengurus, Layanan, footer, metadata | Semua |
| `landing.json` | Objek | `getLanding` | Tirai pembuka, Tentang, teks berjalan, Layanan | Semua. Kolom `hiddenSections` menyembunyikan section |
| `profile.json` | Objek | `getProfile` | Header, hero, Tentang, Pengurus | Semua. Angka kosong atau 0 tidak tampil |
| `gallery.json` | Objek | `getGallery` | Galeri | Tepat 7 foto, atau 0 untuk menyembunyikan |
| `vision.json` | Objek | `getVision` | Visi Misi | Semua, paling banyak 6 misi |
| `programs.json` | Daftar | `getPrograms` | Program kerja | Yang terbit: unggulan dulu, lalu terbaru |
| `events.json` | Daftar | `getEvents` | Kegiatan dan kalender | Yang terbit, urut dari yang paling awal |
| `projects.json` | Daftar | `getFeaturedProjects` | Karya (sedang disembunyikan) | Paling banyak 3 |
| `officers.json` | Daftar | `getCoreOfficers` | Pengurus harian | Paling banyak 4, menurut `order` |
| `departments.json` | Daftar | `getDepartments` | Departement di section Pengurus | Semua |
| `posts.json` | Daftar | `getLatestPosts` | Berita | Yang terbit: 6 terbaru di pita, sisanya di daftar |

### Aturan isi

- Kolom kosong ditulis `null`, bukan `""` atau `"-"`.
- `published: false` menyembunyikan satu item tanpa menghapusnya.
- Waktu kegiatan ditulis lengkap dengan zona, misalnya `2027-01-15T09:00:00+07:00`, dan selalu tampil sebagai WIB.
- Tautan keluar wajib `https://`.
- Gambar disimpan di `public/images/` dengan format WebP, sisi terpanjang 1920 piksel, tanpa metadata lokasi.
- Kolom yang tidak dikenal ditolak. Salah ketik `publised` menghentikan build dan menyebut nama berkas serta kolomnya.
- NIM dan nomor telepon tidak boleh masuk. Satu-satunya pengecualian adalah nomor WhatsApp resmi admin di `site.json`, dan pengujian menjaganya.
- Isi buatan sendiri diawali `[CONTOH]` supaya tidak pernah disangka fakta.

## 7. Landing page

### Urutan bagian

Susunannya ada di `src/features/landing/landing-page.tsx`. Setiap bagian punya folder sendiri berisi komponen (`.tsx`), gaya (`.css`), dan gerak (`*-animation.ts`).

| Urutan | Bagian | `id` | Folder | Yang khas |
| --- | --- | --- | --- | --- |
| 1 | Tirai pembuka | | `opening/` | Menutup layar sampai animasi logo siap |
| 2 | Hero | `beranda` | `hero/`, `logo-stage/` | Dua logo 3D yang bisa dibongkar dan ditahan klik |
| 3 | Tentang | `tentang` | `about/` | Kalimat pengenal dan angka |
| 4 | Teks berjalan | | `marquee/` | "HIMATIF GLORY" yang terus melaju |
| 5 | Galeri | `galeri` | `gallery/` | Satu foto mengecil dan membuka enam foto lain |
| 6 | Pengurus | `pengurus` | `officers/` | Pohon pengurus. Menu header muncul mulai dari sini |
| 7 | Visi Misi | `visi-misi` | `vision/` | Benda mesin 3D yang pecah menjadi petak lalu berganti |
| 8 | Program kerja | `program-kerja` | `programs/` | Jalur mendatar yang mengikuti gulir |
| 9 | Kegiatan | `kegiatan` | `events/` | Hitung mundur dan kalender WIB yang berganti sendiri |
| 10 | Karya | `karya` | `projects/` | Disembunyikan lewat `hiddenSections` |
| 11 | Berita | `berita` | `posts/` | Pita 3D yang berputar lalu terurai menjadi kisi |
| 12 | Layanan | `layanan` | `services/` | Empat layanan, semuanya masih "Segera hadir" |
| 13 | Footer | | `src/components/layout/` | Kontak dan nama raksasa yang tersibak kursor |

`sections.ts` menentukan bagian mana yang tampil. Bagian tanpa data atau yang disebut di `hiddenSections` hilang dari halaman, menu, dan footer sekaligus.

### Urutan persiapan animasi

1. `motion.tsx` memuat `animations.ts` setelah halaman tampil, supaya GSAP tidak menunda isi.
2. `animations.ts` berisi daftar semua animasi. `runWhenIdle` menjalankannya satu per satu saat browser senggang.
3. Tirai pembuka terbuka setelah panggung logo siap, paling cepat 2 detik. Pengunjung bisa menekan "Lanjut tanpa animasi" jika persiapannya lama.
4. Semua animasi dibuat di dalam `gsap.matchMedia`. Pada gerakan minimal dan saat dicetak, animasinya tidak pernah dibuat.

Setiap fungsi `animate…` yang memasang pendengar atau pengamat wajib mengembalikan fungsi pembersih.

### Pola untuk bagian yang tertahan di layar

Galeri, Visi Misi, Program kerja, Karya, dan Berita memakai pola yang sama. CSS mengatur tampilan dan `position: sticky`, sedangkan berkas animasi hanya mengisi angka seperti `--maju` mengikuti gulir. Tanpa JavaScript, isinya tampil sebagai daftar biasa.

### Panggung logo dan benda Visi Misi

Keduanya digambar dengan WebGL2. `src/components/webgl/` berisi tiga alat bersama:

- `context.ts` menunggu kartu grafis yang layak. WebGL buatan prosesor ditolak karena membuat halaman tersendat.
- `program.ts` menyusun program kartu grafis.
- `quality.ts` menurunkan ketajaman jika perangkatnya lambat.

Cara kerja panggung logo dijelaskan langkah demi langkah di `docs/STRUKTUR.md`.

## 8. Tampilan dan tema

- Semua warna, huruf, dan ukuran ada di `src/styles/tokens.css`. Jangan menulis kode warna langsung di komponen.
- Nama token menjadi kelas Tailwind: `--color-latar` menjadi `bg-latar`, `--color-teks-lembut` menjadi `text-teks-lembut`.
- Tema bawaan adalah gelap. Tema cerah dipasang lewat atribut `data-tema="cerah"` di `<html>`, dan semua warnanya ditimpa di `tokens.css`.
- Pilihan tema disimpan di `localStorage` dengan kunci `tema-situs`, bukan di cookie. Skrip kecil di `layout.tsx` memasangnya sebelum halaman digambar supaya tidak berkedip.
- Seluruh halaman dikecilkan menjadi 92,5% di laptop dan 95% di HP lewat `--skala`. Akibatnya `1rem` di laptop adalah 14,8 piksel, bukan 16.
- Kelas bantu buatan sendiri: `wadah` (lebar isi dan tepi), `tautan` (garis bawah), `sapuan` (cahaya saat disentuh kursor).
- Nama kelas CSS memakai bahasa Indonesia, nama fungsi dan variabel memakai bahasa Inggris.

Efek saat tema berganti ada di `src/components/theme/glitch.ts`. Lapisan di atas halaman membalik warna baris demi baris, lalu tema aslinya diganti di tengah jalan. `rest-sections.ts` mengistirahatkan bagian di luar layar selama itu supaya layarnya tidak berhenti.

### Selera pemilik produk

Kesimpulan dari revisi yang sudah lewat. Pakai ini sebelum merancang tampilan baru.

- Gelap yang mewah, bukan tema gelap generik. Warnanya dari tiga biru logo kabinet.
- Tanpa kuning, emas, atau sampanye.
- Tanpa rekaman video untuk animasi, dan tanpa gambar untuk butiran latar.
- Judul dan jarak yang lega, tanpa kotak dan garis yang tidak perlu.
- Gerakan harus halus dan terlihat jelas, tetapi halaman tetap ringan.
- Tidak suka tampilan seperti kartun.

## 9. Keamanan

| Lapisan | Letak | Yang dijaga |
| --- | --- | --- |
| Content Security Policy | `src/proxy.ts` | Hanya skrip dengan nonce yang berjalan. Berkas dari situs lain, worker, dan pengiriman form HTML ditolak |
| Header keamanan | `next.config.ts` | `nosniff`, `X-Frame-Options`, dan lainnya di setiap jawaban |
| Pengolah gambar | `next.config.ts` | Hanya gambar dari `/images/` |
| Tanpa cookie | Diuji di `tests/e2e/security.spec.ts` | Halaman publik tidak memasang cookie apa pun |
| Kontainer | `Dockerfile`, `deploy/docker-compose.yml` | Pengguna biasa, berkas hanya bisa dibaca, tanpa hak istimewa |
| Nginx | `deploy/nginx.conf` | HTTPS, hanya GET dan HEAD, batas permintaan |
| Hook Git | `.githooks/` | Menolak kredensial dan atribusi AI di commit |

Aturan `SEC-22` berlaku untuk semua orang dan asisten AI: jangan melonggarkan pengaman supaya sesuatu berfungsi. Jika ada yang bentrok, berhenti dan tanyakan ke pemilik produk.

## 10. Pengujian

| Jenis | Letak | Isinya |
| --- | --- | --- |
| Unit | `tests/unit/` | Skema, pemilihan data, format tanggal, kalender, dan hitungan animasi |
| Browser | `tests/e2e/` | Yang dialami pengunjung: menu, keyboard, tema, animasi, keamanan, SEO |
| Data uji | `tests/fixtures/` | Salinan contoh dari semua berkas isi, terpisah dari `content/` |

Hal yang perlu diketahui:

- Uji browser menyalakan sendiri hasil build di port 3100. Bangun ulang dulu setelah mengubah kode, karena yang diuji adalah hasil build terakhir.
- `BASE_URL` dipakai untuk menguji situs yang sudah berjalan di belakang Nginx, seperti di GitHub. Dengan `BASE_URL`, uji WebKit dan `rilis.spec.ts` ikut berjalan. Tiga uji di `rilis.spec.ts` pasti gagal jika tidak ada Nginx, dan dua uji di `seo.spec.ts` gagal jika `APP_URL` bukan `https://contoh.kampus.ac.id`.
- Mesin uji tidak punya kartu grafis, jadi tirai pembuka tidak terbuka sendiri. Pakai `openPage(page)` dari `tests/e2e/bantuan.ts` untuk membuka landing page.
- Menambah kolom wajib di skema berarti `tests/fixtures/` juga harus diisi.
- Jangan melonggarkan atau menghapus uji supaya lulus. Uji boleh diubah jika perilaku yang diminta memang berubah, dan alasannya ditulis di `docs/PROGRESS.md`.

### Pemeriksaan otomatis di GitHub

`.github/workflows/periksa.yml` berjalan pada setiap push ke `main` dan `landing-page`, serta setiap pull request ke `main`.

| Pekerjaan | Isinya |
| --- | --- |
| `kode` | Format, lint, tipe, uji unit, dan `npm audit` |
| `halaman` | Build dan uji browser di Chromium |
| `rilis` | Membangun kontainer, menjalankannya di belakang Nginx dengan HTTPS, menguji di Chromium dan WebKit, lalu memindai dengan Trivy dan OWASP ZAP |

Branch dengan nama lain tidak diperiksa sampai dibuatkan pull request, atau sampai namanya ditambahkan di berkas itu.

## 11. Git dan commit

- Nama remote di komputer pemilik produk adalah `personal`, bukan `origin`. Cek dengan `git remote`.
- Pekerjaan landing page ada di branch `landing-page`, sedangkan login dan admin di branch `dashboard`. `main` hanya menerima commit yang semua pemeriksaannya hijau.
- Satu commit berisi satu perubahan yang utuh, dan langsung di-push.
- Formatnya `jenis(area): perubahan (kode PRD)`, dalam bahasa Indonesia, paling panjang 72 karakter. Jenisnya `feat`, `fix`, `style`, `refactor`, `perf`, `test`, `docs`, atau `chore`.
- Tidak ada `Co-Authored-By`, "Generated with", atau nama alat AI di commit, pull request, dan komentar kode.
- Jangan memakai `--force` atau `--no-verify`, dan jangan mengubah `user.name` atau `user.email`.

Contoh dari riwayat proyek:

```text
fix(visi): perlambat pergantian petak supaya terlihat (LP-04)
feat(footer): rapikan informasi dan tambah WhatsApp admin (LP-12)
```

## 12. Resep pekerjaan yang sering

### Mengganti isi

1. Ubah berkas di `content/`.
2. Jalankan `npm run check:content`. Pesan kesalahannya menyebut berkas dan kolom, dengan nomor item dihitung dari 0.
3. Buka `http://localhost:3000` dan periksa hasilnya.

### Menambah satu kolom isi

Contoh: menambahkan `phone` pada kontak.

1. Tambahkan kolomnya di `src/server/content/schema.ts`. Jika boleh kosong, pakai `.nullable()`.
2. Isi kolom itu di `content/` dan `tests/fixtures/`.
3. Tampilkan di komponennya. Tipe TypeScript sudah ikut berubah.
4. Tambahkan uji unit untuk keadaan terisi dan kosong.
5. Jalankan format, lint, cek tipe, uji unit, build, dan uji browser yang terkait.

### Menambah animasi

1. Tulis hitungannya sebagai fungsi murni jika bisa, supaya mudah diuji. Contohnya `marquee-motion.ts`.
2. Buat fungsi `animateSesuatu()` di folder bagiannya, lalu daftarkan di `animations.ts`.
3. Gerakkan hanya `transform` dan `opacity`. Properti lain memaksa browser menghitung ulang tata letak.
4. Pastikan isinya tetap tampil tanpa JavaScript, saat dicetak, dan pada gerakan minimal.
5. Hentikan gerakannya saat tidak terlihat di layar.

### Menambah halaman baru

Halaman publik masuk ke `src/app/(public)/`. Untuk halaman login dan admin, baca `docs/SERAH-TERIMA.md` dulu, karena beberapa pengaman saat ini memang dirancang untuk situs tanpa login.

## 13. Masalah yang pernah terjadi

| Gejala | Penyebab | Jalan keluar |
| --- | --- | --- |
| Build gagal dengan `EPERM … libvips-42.dll` di Windows | Hasil build sebelumnya masih berjalan dan mengunci berkasnya | Hentikan proses `npm run start` itu, lalu bangun ulang |
| Halaman terasa patah-patah saat dikembangkan | Mode pengembangan, atau laptop kehabisan RAM | Ukur dari hasil `npm run build` |
| Logo hero tidak muncul dan tirai bertahan | Browser tidak memakai kartu grafis | Nyalakan akselerasi perangkat keras, atau tekan "Lanjut tanpa animasi" |
| Hasil build tidak bisa dibuka dari HP lewat alamat IP | CSP produksi memaksa HTTPS | Pakai `npm run dev`, atau taruh di belakang HTTPS |
| Foto dikirim tanpa diperkecil | Pustaka gambar tertinggal dari hasil build | Jangan hapus `outputFileTracingIncludes` di `next.config.ts` |
| Efek glitch hanya berupa serpih warna di WebKit Windows | Versi itu tidak menggambar `backdrop-filter` | Bukan kesalahan kode. Coba di Safari asli |
| Commit ditolak hook | Ada teks mirip kredensial, atau atribusi AI | Hapus teksnya. Jangan melewati hook |
| Lighthouse menampilkan `NO_NAVSTART` | Header `Cross-Origin-Opener-Policy` | Header itu wajib. Lihat catatan di `docs/PROGRESS.md` |

## 14. Yang belum selesai

Daftar lengkapnya selalu ada di `docs/PROGRESS.md`. Ringkasnya:

- Program kerja, kegiatan, karya, berita, dan foto galeri masih data contoh. Begitu juga jam sekretariat, media sosial, serta kutipan pengurus.
- Foto ke-25 pengurus belum ada, jadi yang tampil inisialnya.
- Alamat situs `himatif.uninus.ac.id` (`K-05`) belum didaftarkan.
- Belum pernah dicoba di iPhone atau Safari asli.
- Lighthouse di laptop berkartu grafis bernilai 79 dari syarat 85, dan LCP 2,8–3,6 detik dari syarat 2,5 detik. Penyebabnya pembukaan 3D. Belum diukur ulang setelah perbaikan-perbaikan terakhir pada 26 Desember 2026.
- Pengaman di GitHub, yaitu perlindungan branch `main` dan pemindaian rahasia, perlu dinyalakan oleh pemilik repositori.

## 15. Daftar istilah

| Istilah | Artinya di proyek ini |
| --- | --- |
| Nonce | Kode acak sekali pakai. Hanya skrip yang membawanya yang dijalankan browser |
| CSP | Content Security Policy, daftar hal yang boleh dimuat halaman |
| Pintu data | `src/server/content`, satu-satunya jalan mengambil isi |
| Panggung | Kanvas 3D di belakang hero yang menggambar kedua logo |
| Tirai | Layar pembuka sebelum halaman terlihat |
| Bidang | Kelas CSS `.bidang` yang dipakai setiap section |
| Ringkas | Keadaan header tanpa menu, dari hero sampai galeri |
| Hempas | Efek saat klik ditahan di hero: isi layar terlempar. Penandanya `data-hempas` |
| Pita | Deretan berita yang melengkung dan berputar |
| Gerakan minimal | Setelan `prefers-reduced-motion` di perangkat pengunjung |
| BPH | Badan Pengurus Harian: ketua, wakil, sekretaris, dan bendahara |
