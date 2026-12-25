# Kemajuan

Tahap aktif: 1

| Tahap | Status | Dikonfirmasi pemilik produk |
| --- | --- | --- |
| 1. Fondasi dan kerangka | Sedang dikerjakan | Belum |
| 2. Isi, desain, dan animasi | Menunggu Tahap 1 | Belum |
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

## Data yang masih memakai contoh

- (diisi AI)

## Pertanyaan untuk pemilik produk

- (diisi AI)
