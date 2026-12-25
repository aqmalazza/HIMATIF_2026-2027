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
| Kecepatan bongkar pasang, lama tahan klik, jumlah debu, cahaya | `src/features/landing/logo-stage/config.ts` |
| Ukuran kepingan logo | `scripts/logo/himatif.ts` dan `scripts/logo/kabinet.ts`, lalu jalankan `node scripts/pecah-logo.mts` |
| Isi log di latar hero | `src/features/landing/hero/log-entries.ts` |
| Laju teks "HIMATIF GLORY" | `src/features/landing/marquee/marquee.css` |
| Kehalusan gulir | `src/components/motion/smooth-scroll.ts` |
| Kepekatan butiran latar | `src/components/background/grain.ts` |
| Urutan persiapan semua animasi | `src/features/landing/animations.ts` |

## Cara kerja panggung logo

`src/features/landing/logo-stage/` memakai WebGL tanpa pustaka 3D.

1. `scripts/pecah-logo.mts` memecah kedua SVG menjadi `mesh/pieces.json`. Ini dijalankan manual hanya saat logo berganti.
2. `stage.ts` menyiapkan kartu grafis (`gl/context.ts`) dan menyusun kepingan menjadi benda 3D (`mesh/`). Selama itu `loading.ts` menampilkan status memuat.
3. Setiap frame, `timeline.ts` menghitung seberapa jauh logo terbongkar dari waktu dan posisi gulir, dan `hold.ts` menghitung tahan klik.
4. `scene.ts` mengubahnya menjadi angka untuk kartu grafis, lalu `gl/renderer.ts` menggambarnya dengan program di `gl/shaders/`.
5. `quality.ts` menurunkan ketajaman jika perangkat lambat.

Status panggung tertulis di `<html data-panggung>`: `muat`, `tunggu` (kartu grafis belum bisa dipakai), atau `hidup`. Gaya di `logo-stage.css` membacanya.

## Aturan arah impor

- `src/components/` tidak boleh mengimpor dari `src/features/` atau `src/app/`. ESLint menolaknya.
- Komponen membaca data hanya lewat `@/server/content`, tidak langsung dari JSON.

## Menambah bagian baru di landing page

1. Tambahkan isi di `content/`, lalu skemanya di `src/server/content/`.
2. Buat komponennya di `src/features/landing/`.
3. Daftarkan di `sections.ts` supaya masuk menu, dan pasang di `landing-page.tsx`.
4. Tambahkan pengujian, lalu jalankan `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, dan `npm run test:e2e`.
