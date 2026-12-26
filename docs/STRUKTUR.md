# Struktur proyek

Panduan singkat untuk pengurus yang merawat situs ini. Aturan lengkapnya ada di `docs/PRD.md`.

## Isi tiap folder

| Folder | Isinya |
| --- | --- |
| `content/` | Isi situs dalam JSON: teks, program kerja, kegiatan, pengurus, berita |
| `public/images/` | Logo dan foto |
| `src/app/` | Halaman, metadata, dan pintu masuk gaya (`globals.css`) |
| `src/features/landing/` | Bagian-bagian landing page, satu folder atau berkas per bagian |
| `src/components/` | Komponen yang tidak bergantung pada satu halaman: header, footer, tema, latar, gerak |
| `src/server/content/` | Pintu data: membaca, memeriksa, dan memilih isi dari `content/` |
| `src/styles/` | Warna, huruf, dan ukuran (`tokens.css`), gaya dasar, dan kelas bantu |
| `scripts/` | Pemeriksa isi dan pemecah logo. Tidak ikut ke situs |
| `tests/` | `unit/` untuk fungsi, `e2e/` untuk perilaku di peramban |
| `deploy/` | Konfigurasi dan panduan server |

Komponen, gaya, dan animasi satu bagian disimpan berdekatan. Contohnya `hero/hero.tsx`, `hero/hero.css`, dan `hero/log-stream.tsx`.

## Ingin mengubah apa?

| Yang diubah | Berkas |
| --- | --- |
| Teks, jadwal, pengurus, berita | `content/*.json`, lalu jalankan `npm run check:content` |
| Warna kedua tema | `src/styles/tokens.css` |
| Urutan bagian halaman | `src/features/landing/landing-page.tsx` |
| Nama dan urutan menu | `src/features/landing/sections.ts` |
| Foto dan kalimat galeri | `content/gallery.json`. Fotonya disimpan di `public/images/` |
| Letak foto galeri dan panjang gulirnya | `src/features/landing/gallery/gallery.css` |
| Urutan gerak galeri | `src/features/landing/gallery/gallery-animation.ts` |
| Pengurus harian: foto, kutipan, media sosial | `content/officers.json` |
| Departement, kepala, divisi, dan stafnya | `content/departments.json`. Jumlah orangnya dihitung sendiri |
| Tampilan dan gerak kartu pengurus | `src/features/landing/officers/officers.css` dan `officers-animation.ts` |
| Sampai section mana header tampil ringkas | Atribut `data-header-ringkas` di komponen section |
| Tiga kata di tirai pembuka | `content/landing.json`, kolom `opening` |
| Lama dan tampilan tirai pembuka | `src/features/landing/opening/curtain.ts` dan `opening.css` |
| Kecepatan dan jarak elemen logo saat terbongkar, lama tahan klik, cahaya | `src/features/landing/logo-stage/config.ts` |
| Kilap logo dan tipisnya elemen yang lepas | `src/features/landing/logo-stage/gl/shaders/` (`common.ts` dan `shard.ts`) |
| Seberapa jauh isi layar terlempar saat klik ditahan | `src/features/landing/logo-stage/debris.ts` |
| Tebal logo dan cara membelahnya | `scripts/logo/himatif.ts` dan `scripts/logo/kabinet.ts`, lalu jalankan `node scripts/pecah-logo.mts` |
| Isi log di latar hero | `src/features/landing/hero/log-entries.ts` |
| Laju teks "HIMATIF GLORY" | `src/features/landing/marquee/marquee.css` |
| Kehalusan gulir | `src/components/motion/smooth-scroll.ts` |
| Kepekatan butiran latar | `src/components/background/grain.ts` |
| Urutan persiapan semua animasi | `src/features/landing/animations.ts` |

## Cara kerja panggung logo

`src/features/landing/logo-stage/` memakai WebGL tanpa pustaka 3D.

1. `scripts/pecah-logo.mts` mengurai kedua SVG menjadi elemen-elemennya di `mesh/pieces.json`: huruf, jalur sirkuit, pin cip, dan ruas bilah. Ini dijalankan manual hanya saat logo berganti.
2. `stage.ts` menyiapkan kartu grafis (`gl/context.ts`) dan menyusun kepingan menjadi benda 3D (`mesh/`). Selama itu tirai di `opening/` menutup halaman.
3. Setiap frame, `timeline.ts` menghitung seberapa jauh logo terbongkar dari waktu dan posisi gulir, dan `hold.ts` menghitung tahan klik. `debris.ts` melempar tulisan dan logo kecil di layar bersama logonya. Elemen yang lepas menipis menjadi lembaran, dan rangka garis seluruh logo tertinggal di tempatnya.
4. `scene.ts` mengubahnya menjadi angka untuk kartu grafis, lalu `gl/renderer.ts` menggambarnya dengan program di `gl/shaders/`.
5. `quality.ts` menurunkan ketajaman jika perangkat lambat.

Penanda di `<html>` yang dibaca CSS:

| Atribut | Artinya |
| --- | --- |
| `data-dibuka` | Tirai pembuka sudah terbuka. Dipasang sekali dan tidak pernah dilepas |
| `data-panggung` | Kanvas 3D sedang dipakai. Tanpa ini, gambar logo diam yang tampil |
| `data-ledakan` | Isi layar siap atau sedang terlempar karena klik ditahan |

Di komponen, `data-hempas` menandai benda yang ikut terlempar dan `data-getar` bagian yang ikut bergetar. Benda baru di hero cukup diberi `data-hempas`.

Saat halaman dimuat ulang, `src/components/motion/restart.ts` dan tirai pembuka mengembalikannya ke atas supaya animasinya mulai dari awal.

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
- Komponen membaca data hanya lewat `@/server/content`, tidak langsung dari JSON.

## Menambah bagian baru di landing page

1. Tambahkan isi di `content/`, lalu skemanya di `src/server/content/`.
2. Buat komponennya di `src/features/landing/`.
3. Daftarkan di `sections.ts` supaya masuk menu, dan pasang di `landing-page.tsx`.
4. Tambahkan pengujian, lalu jalankan `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, dan `npm run test:e2e`.
