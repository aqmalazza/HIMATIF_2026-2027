# PRD Dashboard HIMATIF

Syarat untuk halaman login sampai fitur admin. Untuk pekerjaan ini, dokumen ini didahulukan jika berbeda dengan `docs/PRD.md`. Bekal teknisnya ada di `docs/SERAH-TERIMA.md`.

Status: menunggu rencana fitur dari pemilik produk. Belum ada fitur yang disetujui untuk dibuat.

## 1. Sudah diputuskan pemilik produk

| Kode | Hal | Keputusan | Tanggal |
| --- | --- | --- | --- |
| A-08 | Alamat halaman login | `/asup` | 26 Des 2026 |
| A-09, K-04 | Server kampus | Tersedia SSH dan Docker | 26 Des 2026 |
| K-05 | Alamat situs | `himatif.uninus.ac.id`, akan didaftarkan | 26 Des 2026 |
| ADM-01 | Database | PostgreSQL | 25 Des 2026 |
| ADM-02 | Saklar section Karya | Bisa dinyalakan dan dimatikan oleh admin atau ketua himpunan | 26 Des 2026 |
| ADM-03 | Landing page | Tidak diubah dalam pekerjaan ini | 26 Des 2026 |
| ADM-04 | Cara kerja | Di folder lokal utama, branch `dashboard`. Commit bertahap, langsung push, lalu gabung ke `main` jika sudah aman | 26 Des 2026 |

## 2. Usulan yang belum dikonfirmasi

Jangan dianggap keputusan. Semuanya dibahas lagi bersama rencana fitur.

| Kode | Hal | Usulan |
| --- | --- | --- |
| A-02 | Peran | Admin (Ketua dan Wakil Ketua Umum) mengatur semuanya. Editor (pengurus yang ditunjuk) hanya mengisi konten |
| A-03 | Cara masuk | Email dan kata sandi, tanpa pendaftaran umum |
| A-04 | Akun | Dibuat oleh admin. Lupa kata sandi juga lewat admin. Dinonaktifkan saat kepengurusan berganti |
| A-05 | Fitur pertama | Saklar section dan kelola berita, lalu kegiatan, program kerja, dan foto |
| A-06 | Aspirasi, bank materi, surat, info peluang | Setelah fitur admin selesai |
| A-07 | Data yang disimpan | Nama, email, dan jabatan pemilik akun. Tanpa NIM |
| A-08 | Alamat halaman admin | `/admin` |

## 3. Fitur

Diisi dari rencana pemilik produk. Setiap fitur diberi kode, syarat selesai, dan siapa yang boleh memakainya.

## 4. Pengaman yang harus dilonggarkan

Daftarnya ada di `docs/SERAH-TERIMA.md` bagian 5. Belum ada yang disetujui. Setiap perubahan ditanyakan dulu, dibuat sesempit mungkin, dan landing page tetap seketat sekarang.
