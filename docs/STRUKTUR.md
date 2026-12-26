# Struktur proyek

Panduan singkat untuk pengurus yang merawat situs ini. Aturan lengkapnya ada di `docs/PRD.md`, dan penjelasan cara kerja kodenya untuk pengembang ada di `docs/DOKUMENTASI.md`.

## Isi tiap folder

| Folder | Isinya |
| --- | --- |
| `content/` | Isi situs dalam JSON: teks, program kerja, kegiatan, pengurus, berita |
| `public/images/` | Logo dan foto |
| `src/app/` | Halaman, metadata, dan pintu masuk gaya (`globals.css`) |
| `src/features/landing/` | Bagian-bagian landing page, satu folder atau berkas per bagian |
| Folder lain di `src/features/` dan `src/server/`, serta `src/components/panel/` | Login dan dashboard. Lihat `docs/DOKUMENTASI-DASHBOARD.md` |
| `src/components/` | Komponen yang tidak bergantung pada satu halaman: header, footer, tema, latar, gerak |
| `src/server/content/` | Pintu data: membaca, memeriksa, dan memilih isi dari `content/` |
| `src/styles/` | Warna, huruf, dan ukuran (`tokens.css`), gaya dasar, dan kelas bantu |
| `scripts/` | Pemeriksa isi, pemecah logo, serta perintah database dan akun. Tidak ikut ke situs |
| `tests/` | `unit/` untuk fungsi, `database/` untuk tindakan dashboard, `e2e/` untuk perilaku di peramban |
| `deploy/` | Konfigurasi dan panduan server |

Komponen, gaya, dan animasi satu bagian disimpan berdekatan. Contohnya `hero/hero.tsx`, `hero/hero.css`, dan `hero/log-stream.tsx`.

## Ingin mengubah apa?

| Yang diubah | Berkas |
| --- | --- |
| Teks, jadwal, pengurus, berita | `content/*.json`, lalu jalankan `npm run check:content` |
| Warna kedua tema | `src/styles/tokens.css` |
| Urutan bagian halaman | `src/features/landing/landing-page.tsx` |
| Nama dan urutan menu | `src/features/landing/sections.ts` |
| Skala seluruh halaman | `--skala` di `src/styles/tokens.css`. Sekarang 0,925 di laptop dan 0,95 di HP |
| Foto dan kalimat galeri | `content/gallery.json`. Fotonya disimpan di `public/images/` |
| Letak foto galeri dan panjang gulirnya | `src/features/landing/gallery/gallery.css` |
| Urutan gerak galeri | `src/features/landing/gallery/gallery-animation.ts` |
| Pengurus harian: foto, kutipan, media sosial | `content/officers.json` |
| Departement, kepala, divisi, staf, dan fotonya | `content/departments.json`. Letak judulnya selang-seling sendiri |
| Kartu pengurus dan garis pohonnya | `officers.css`, `tree.css`, dan `officers-animation.ts` di `src/features/landing/officers/` |
| Visi, misi, dan judul satu katanya | `content/vision.json` |
| Efek glitch saat tema berganti: lama, tebal garis (`SIZES`), banyaknya garis, dan warnanya | `src/components/theme/glitch.ts` dan `theme-toggle.css` |
| Bagian yang diistirahatkan selama tema berganti | `src/components/theme/rest-sections.ts` |
| Benda mesin di Visi Misi dan pergantian petaknya | `src/features/landing/vision/shaders/`: `objects.ts` untuk bentuk, `scene.ts` untuk logam, cahaya, dan petak. Urutan bendanya mengikuti urutan misi |
| Kapan benda di Visi Misi berganti, dan secepat apa | `SWAP` dan `PACE` di `src/features/landing/vision/vision-stage.ts` |
| Menyembunyikan atau menampilkan section | `hiddenSections` di `content/landing.json`, lihat di bawah |
| Program kerja | `content/programs.json`. Panjang gulirnya mengikuti jumlah program |
| Lebar kartu program dan batas panjang gulirnya | `src/features/landing/programs/programs.css` |
| Cara Kegiatan masuk dari kanan di ujung Program kerja | `programs.css` dan `programs-animation.ts`, angka `--sisa` |
| Kegiatan dan kalender | `content/events.json`. Semua tanggal ditulis dengan `+07:00` |
| Berita | `content/posts.json`. Enam yang terbaru tampil di pita, sisanya pindah sendiri ke daftar |
| Lengkung, putaran, dan cara pita berita terurai | `src/features/landing/posts/ribbon.ts` untuk hitungannya, `sheet.ts` untuk lembarannya, `posts-animation.ts` untuk urutannya |
| Layanan dan peragaan di kartunya | Teks dan `preview` di `content/landing.json`, gambarnya di `src/features/landing/services/service-preview.tsx` |
| Alamat, email, WhatsApp, jam, dan media sosial | `content/site.json`. Nomor WhatsApp ditulis dengan `+62`. Jika diganti, ganti juga pengecualiannya di `tests/unit/content.test.ts` |
| Susunan footer | `src/components/layout/footer.tsx` dan `footer.css` |
| Sampul abstrak saat foto belum ada | `src/components/ui/cover.css` |
| Kata raksasa di footer | `src/components/layout/footer.css` dan `footer-animation.ts` |
| Sampai section mana header tampil ringkas | Atribut `data-header-ringkas` di komponen section. Sekarang menunya muncul mulai Pengurus |
| Tiga kata di tirai pembuka | `content/landing.json`, kolom `opening` |
| Lama dan tampilan tirai pembuka | `src/features/landing/opening/curtain.ts` dan `opening.css` |
| Kecepatan dan jarak elemen logo saat terbongkar, lama tahan klik, cahaya | `src/features/landing/logo-stage/config.ts` |
| Kilap logo dan tipisnya elemen yang lepas | `src/features/landing/logo-stage/gl/shaders/` (`common.ts` dan `shard.ts`) |
| Seberapa jauh isi layar terlempar saat klik ditahan | `src/features/landing/logo-stage/debris.ts` |
| Tebal logo dan cara membelahnya | `scripts/logo/himatif.ts` dan `scripts/logo/kabinet.ts`, lalu jalankan `node scripts/pecah-logo.mts` |
| Isi log di latar hero | `src/features/landing/hero/log-entries.ts` |
| Laju teks "HIMATIF GLORY" | `src/features/landing/marquee/marquee-motion.ts` |
| Efek huruf pada pecahan yang melewatinya | `engrave` di `src/features/landing/logo-stage/gl/shaders/shard.ts` |
| Kehalusan gulir | `src/components/motion/smooth-scroll.ts` |
| Kepekatan butiran latar | `src/components/background/grain.ts` |
| Urutan persiapan semua animasi | `src/features/landing/animations.ts` |
| Section yang baru disusun di balik tirai | `arrange.css` dan `arrange.ts` di `src/features/landing/` |
| Tanda masuk layar untuk gerak yang diatur CSS | `src/components/motion/enter.ts` |

## Cara kerja panggung logo

`src/features/landing/logo-stage/` memakai WebGL tanpa pustaka 3D.

1. `scripts/pecah-logo.mts` mengurai kedua SVG menjadi elemen-elemennya di `mesh/pieces.json`: huruf, jalur sirkuit, pin cip, dan ruas bilah. Ini dijalankan manual hanya saat logo berganti.
2. `stage.ts` menyiapkan kartu grafis (`src/components/webgl/context.ts`) dan menyusun kepingan menjadi benda 3D (`mesh/`). Selama itu tirai di `opening/` menutup halaman.
3. Setiap frame, `timeline.ts` menghitung seberapa jauh logo terbongkar dari waktu dan posisi gulir, dan `hold.ts` menghitung tahan klik. `debris.ts` melempar tulisan dan logo kecil di layar bersama logonya. Elemen yang lepas menipis menjadi lembaran, dan rangka garis seluruh logo tertinggal di tempatnya.
4. `scene.ts` mengubahnya menjadi angka untuk kartu grafis, lalu `gl/renderer.ts` menggambarnya dengan program di `gl/shaders/`.
5. `src/components/webgl/quality.ts` menurunkan ketajaman jika perangkat lambat.

Penanda di `<html>` yang dibaca CSS:

| Atribut | Artinya |
| --- | --- |
| `data-dibuka` | Tirai pembuka sudah terbuka. Dipasang sekali dan tidak pernah dilepas |
| `data-panggung` | Kanvas 3D sedang dipakai. Tanpa ini, gambar logo diam yang tampil |
| `data-ledakan` | Isi layar siap atau sedang terlempar karena klik ditahan |

Di komponen, `data-hempas` menandai benda yang ikut terlempar dan `data-getar` bagian yang ikut bergetar. Benda baru di hero cukup diberi `data-hempas`.

Saat halaman dimuat ulang, `src/components/motion/restart.ts` dan tirai pembuka mengembalikannya ke atas supaya animasinya mulai dari awal.

## Section yang tertahan di layar

Galeri, Visi Misi, Program kerja, Karya, dan Berita memakai cara yang sama:

1. Tinggi section dan `position: sticky` diatur di CSS-nya, hanya untuk layar yang cukup tinggi dan pengunjung yang tidak mematikan gerakan. Di luar itu isinya tampil sebagai kisi atau daftar biasa, juga tanpa JavaScript.
2. Berkas `*-animation.ts` hanya mengisi angka seperti `--maju` atau `--buka` mengikuti gulir. Tampilannya tetap ditentukan CSS.
3. Untuk Program kerja dan Berita, syarat tinggi layar ditulis di kedua berkas. Jika salah satunya diubah, ubah juga yang lain.

Benda di Visi Misi digambar `vision-stage.ts` dengan WebGL, tanpa berkas gambar. Kartu grafisnya baru dipakai saat section itu sudah dekat. Tanpa kartu grafis, yang tampil adalah lambang garisnya.

## Menyembunyikan section

Tulis nama section di `hiddenSections` pada `content/landing.json`, misalnya `["karya"]`. Section dan menunya hilang, tetapi kode dan isinya tetap ada. Hapus namanya untuk menampilkannya lagi. Yang bisa disembunyikan: `pengurus`, `program-kerja`, `karya`, `berita`, dan `layanan`. Setelah itu jalankan `npm run check:content`.

## Mengganti pengurus

1. Ubah nama di `content/officers.json` (pengurus harian) dan `content/departments.json` (departement). Jangan menulis NIM atau nomor telepon.
2. Ubah jumlah pengurus dan periodenya di `content/profile.json`.
3. Jalankan `npm run check:content`.

## Mengganti foto galeri

1. Simpan tujuh foto mendatar di `public/images/`, lebar minimal 1600 piksel.
2. Tulis alamat dan keterangan tiap foto di `content/gallery.json`. Foto pertama menjadi foto utama yang memenuhi layar.
3. Jalankan `npm run check:content`. Jumlahnya harus tepat tujuh, atau nol untuk menyembunyikan galeri.

## Aturan arah impor

- `src/components/` tidak boleh mengimpor dari `src/features/` atau `src/app/`. ESLint menolaknya.
- Satu fitur tidak boleh mengimpor fitur lain. Halaman yang membutuhkan keduanya menggabungkannya di `src/app/`.
- Komponen membaca data hanya lewat `@/server/content`, tidak langsung dari JSON.

## Menambah bagian baru di landing page

1. Tambahkan isi di `content/`, lalu skemanya di `src/server/content/`.
2. Buat komponennya di `src/features/landing/`.
3. Daftarkan di `sections.ts` supaya masuk menu, dan pasang di `landing-page.tsx`.
4. Tambahkan pengujian, lalu jalankan `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, dan `npm run test:e2e`.
