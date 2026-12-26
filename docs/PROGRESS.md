# Kemajuan

Tahap aktif: 3

| Tahap | Status | Dikonfirmasi pemilik produk |
| --- | --- | --- |
| 1. Fondasi dan kerangka | Selesai | Ya, 25 Desember 2026 |
| 2. Isi, desain, dan animasi | Selesai, sebagian isi masih contoh | Belum. Pemilik produk meminta langsung lanjut ke Tahap 3 pada 25 Desember 2026 |
| 3. Keamanan, mutu, dan rilis | Kode selesai. Rilis menunggu data asli dan server | Belum |

## Sesi kerja lain

Pada 26 Desember 2026 pemilik produk memutuskan membuka sesi kerja terpisah untuk halaman login sampai fitur-fitur admin. Sebelum menyentuh login, admin, atau database, baca `docs/SERAH-TERIMA.md`. Sesi landing page tetap di branch `landing-page`. Dokumentasi teknis untuk pengembang baru ada di `docs/DOKUMENTASI.md`.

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
- Pustaka pengolah gambar tertinggal dari hasil build, sehingga foto asli dikirim tanpa diperkecil. Sekarang disertakan dan ukurannya diuji.
- Foto hero di HP memakai versi lebih kecil dan dimuat lebih dulu.
- GSAP dimuat setelah halaman tampil, jadi tidak menunda isi utama. Gerakannya tidak berubah.
- Kata panjang dan alamat email dipatahkan. Judul 120 karakter diuji di lebar 360, 768, 1024, dan 1440 px.
- Kotak "Belum ada kegiatan terjadwal" terlihat di semua latar.
- Halaman 404 di bawah `/images/` kini membawa CSP. Aturannya lebih ketat dari contoh di PRD.
- Ikon situs untuk browser, Android, dan iPhone, dibuat dari logo himpunan.
- Gambar bagikan 1200 x 630 untuk WhatsApp dan media sosial. Alamat situs dibaca dari `APP_URL` (K-05).
- `sitemap.xml`, `robots.txt`, dan alamat kanonik mengikuti `APP_URL` tanpa build ulang.
- `/.well-known/security.txt` berisi email himpunan untuk melaporkan celah.
- Dockerfile: pengguna biasa, tanpa npm di image akhir, dan hanya berkas yang dibutuhkan yang masuk.
- Docker Compose sesuai PRD bagian 6. `APP_URL` wajib diisi di `deploy/.env`.
- Contoh Nginx sesuai PRD bagian 6, ditambah HTTP/2. HSTS dimulai dari 300 detik.
- GitHub Actions menjalankan kontainer di belakang Nginx dengan HTTPS, lalu mengujinya di Chromium dan WebKit.
- Trivy memindai image di setiap push. Celah High atau Critical yang sudah punya perbaikan menggagalkan pemeriksaan.
- OWASP ZAP baseline memindai situs di setiap push. Temuan High atau Medium menggagalkan pemeriksaan.
- Uji ukuran gambar kini gagal jika tidak menemukan gambar sama sekali.
- `npm run check:release` mendaftar data contoh dan kolom kosong sebelum rilis.
- Image untuk Trivy diambil dengan namanya, karena nomor dari Compose tidak dikenali Docker di GitHub.
- `/api/health` gagal jika `APP_URL` salah tulis, jadi ketahuan saat dipasang di server.
- Komentar aturan CSP untuk `/images/` diperjelas.
- Temuan Trivy ditulis satu baris per celah, supaya terbaca di ringkasan GitHub.
- Tiga celah High di paket Alpine ditutup dengan memasang pembaruannya saat image dibangun.
- Ringkasan ZAP memuat penjelasan tiap temuan, supaya penyebabnya langsung terbaca.
- CSP melarang worker. Tanpa aturan ini, skrip yang dipercaya boleh menjalankan worker dari alamat mana pun (temuan ZAP).
- Panduan rilis, pemantauan, dan pemulihan server di `deploy/README.md`. Perintahnya dijalankan manusia.
- Nginx uji di GitHub dijalankan tepat sebelum pengujian dan ditunggu sampai menjawab, karena pernah tidak berjalan. Catatannya ditampilkan jika gagal.
- Nginx uji memakai jaringan kontainer situs, karena port 443 di mesin GitHub kadang sudah terpakai program lain.
- Panduan server meminta memastikan port 80 dan 443 belum dipakai program lain.
- Revisi UI: tepi halaman 16 px di HP, 31 px di tablet, 55 px di laptop, dan 96 px di layar 1920 px. Diatur di satu tempat, `src/styles/tokens.css`.
- Revisi UI: header berisi logo HIMATIF, garis tipis, logo kabinet, dan nama dua baris. Di HP logo kabinet disembunyikan dan tombol menu berupa ikon. Menu lengkap tampil mulai lebar 1280 px. Kolom baru: `headerName` di `site.json` dan `cabinetLogo` di `profile.json`.
- Revisi UI: hero berisi logo HIMATIF di kiri, logo kabinet di kanan, dan teks di bawahnya. Pembukaannya sekitar 3 detik memakai CSS (`src/styles/hero.css`), jadi berjalan di HP tanpa menunggu JavaScript dan mati saat pengguna memilih gerakan minimal. Foto gedung dilepas dari hero (`heroImage` kosong); berkasnya masih ada di riwayat Git.
- Revisi UI: hurufnya tetap Plus Jakarta Sans, keluarga huruf yang membulat seperti logo kabinet. Kerapatan dan jarak baris semua judul kini satu aturan di `src/app/globals.css`.
- Revisi UI: seluruh halaman memakai tema gelap: biru tengah malam turunan navy HIMATIF, teks platinum, garis tipis tanpa kotak kartu, sudut tegas, dan ketebalan huruf sedang. Warna logo hanya untuk penanda kecil. Saat dicetak, warnanya berbalik terang. Foto contoh dibuat ulang mengikuti tema.
- Tema cerah dan malam dengan tombol di header, atas keputusan pemilik produk. Bawaannya malam. Pilihan disimpan di peramban tanpa cookie, dan dipasang sebelum halaman tampil supaya tidak berkedip.
- Hero, Tentang, dan teks berjalan "HIMATIF GLORY" mengikuti referensi trionn.com. Ini keputusan pemilik produk di luar PRD: kalimat dan tombol hero serta foto pengurus di Tentang dihapus, dan uji LP-02 disesuaikan. Kepingan dibuat dari berkas SVG logo oleh `scripts/pecah-logo.mts`, tanpa pustaka baru. Animasi mulai setelah halaman selesai dimuat, menurunkan ketajaman di perangkat lambat, dan berhenti setelah dilewati. Lighthouse seluler di komputer yang sedang dipakai: Performance 82, 97, dan 99; Accessibility 100.
- Huruf hero sedikit diperkecil. Di Linux, baris kedua terlipat pada lebar 1920 px karena sisa ruangnya hanya 4 px. Uji LP-02 kini juga mencakup lebar 320 px.
- Hero digambar kartu grafis lewat WebGL: 44 kepingan tebal dari SVG logo, bahan enamel dan logam yang memantulkan cahaya, putaran pelan, dan rangka garis di belakangnya. Judul hero diperkecil dan pindah ke bawah logo, dengan animasi huruf seperti kode yang diuraikan. Terminal semu di hero mengikuti kepingan yang bergerak. Latar menjadi gradasi berbutir: onyx dan safir untuk malam, mutiara dan sampanye untuk cerah. Perangkat tanpa kartu grafis mendapat logo yang berayun dengan CSS. Semua ini keputusan pemilik produk di luar PRD, termasuk izin memakai pustaka. `earcut` hanya dipakai skrip pemecah logo, tidak ikut ke situs. Lighthouse seluler tanpa kartu grafis: Performance 90, Accessibility 100.
- Atas keputusan pemilik produk, header di hero sampai teks berjalan hanya menampilkan kedua logo, nama, dan tombol tema, tanpa garis. Menu tetap muncul bagi pengguna keyboard dan tanpa JavaScript. Memfokuskan menu tidak lagi menggeser halaman.
- Panggung logo hidup lagi di Safari setelah kartu grafis diambil sistem. Ekstensi WebGL diminta ulang.
- Pengujian menu menunggu menunya tampil penuh. Sebelumnya alat uji kadang menggulir halaman sendiri.
- Atribut yang ditambahkan ekstensi peramban di `<body>` tidak lagi dilaporkan sebagai galat saat pengembangan.
- Terminal semu di hero diganti log berjalan yang samar di kiri dan kanan, di belakang logo, dan memudar di keempat ujungnya. Isinya hiasan, bukan catatan sungguhan. Gerak logo kini berulang tanpa sambungan tiap 18 detik, dan kilaunya menyapu seluruh logo saat utuh.
- Teks hero menjadi dua baris atas keputusan pemilik produk: nama himpunan, lalu nama kampus yang lebih kecil. Nama kabinet tetap ada di header.
- Perangkat tanpa kartu grafis kini memutar rekaman animasi 3D yang sama, bukan logo yang hanya berayun. Rekamannya dibuat `scripts/rekam-logo.mts` dari mesin aslinya, 1,1 MB per tema, dan hanya diunduh perangkat tersebut setelah halaman tampil. Total halaman di sana 1,43 MB, dengan kartu grafis 0,34 MB. Lighthouse seluler tanpa kartu grafis: 91 tanpa rekaman, 73 sampai 79 dengan rekaman, karena Chrome menghitung rekaman yang menyusul sebagai isi utama. Nilai dengan kartu grafis perlu diukur ulang saat komputer tidak sibuk.
- Menu header tidak muncul jika halaman digulir tepat saat baru dibuka, karena header membaca laporan posisi yang pertama. Sekarang selalu yang terakhir, dan urutan itu diuji.
- Baris nama himpunan terlipat di Linux pada lebar 320 px setelah hurufnya ditebalkan. Ukurannya diperkecil sedikit.
- Log berjalan baru disusun sesaat setelah hero tampil, jadi tidak menunda pembukaan halaman.
- Struktur berkas dirapikan: komponen, gaya, dan animasi tiap bagian halaman berada di satu folder. Header dan urutan animasi dipecah menjadi berkas kecil. ESLint menolak komponen bersama yang bergantung pada halaman.
- Warna latar dan aksen tidak lagi kuning atau sampanye, atas keputusan pemilik produk. Kedua tema kini diturunkan dari tiga biru logo kabinet, dan cukup diubah di `src/styles/tokens.css`.
- Gulir roda mouse dan touchpad dihaluskan dengan pustaka Lenis 1.3.32 (MIT), atas izin pemilik produk. Durasi dan jaraknya sama dengan trionn.com. Layar sentuh tetap memakai gulir bawaan, dan gerakan minimal mematikannya.
- Teks "HIMATIF GLORY" berjalan tetap sekitar 40 piksel per detik seperti trionn.com, tidak lagi dipercepat gulir.
- Butiran latar dibuat kode di perangkat pengunjung, satu titik tepat satu piksel layar, dan berada di belakang isi. Berkas gambarnya dan skrip pembuatnya dihapus.
- Log di latar hero kini berbentuk log debug: detik, tingkat, modul, dan pesan bahasa Inggris. Isinya hiasan dan diatur di `src/features/landing/hero/log-entries.ts`.
- Panggung logo ditulis ulang atas keputusan pemilik produk. Logo terbongkar menjadi 1.565 keping kecil dan ribuan butir debu, bahannya doff, dan kecepatannya mengikuti trionn.com. Menahan klik selama 1,3 detik meledakkannya, dan melepasnya memasangnya lagi. Rekaman AVIF dihapus: jika kartu grafis belum bisa dipakai, hero tertahan di status memuat dan dicoba lagi tiap 4 detik, sementara isi lain tetap bisa dibaca. Putaran bongkar pasang otomatis diganti: logo terpasang saat dibuka, terbongkar saat digulir, dan terpasang lagi di teks berjalan. Logo dipecah lebih dulu oleh `scripts/pecah-logo.mts`, jadi perangkat pengunjung hanya menyusunnya.
- Panduan struktur proyek dan daftar "ingin mengubah apa, buka berkas mana" ada di `docs/STRUKTUR.md`.
- Logo kini terurai menjadi elemennya sendiri, atas keputusan pemilik produk: huruf, jalur sirkuit, chip dan kakinya, bohlam, cincin, dan ruas bilah logo kabinet. Jumlahnya 158 bagian, sebelumnya 1.565 keping. Debunya dihapus. Logonya sedikit lebih tebal dan lebih miring supaya terasa 3D.
- Status memuat di hero diganti tirai satu layar penuh: kedua logo terisi dari bawah, bingkainya tergambar, lalu bingkai itu melebar menjadi halaman. Tirai terbuka setelah animasinya siap, paling cepat 2 detik. Tombol "Lanjut tanpa animasi" muncul setelah 2 detik jika kartu grafis tidak bisa dipakai, atau 10 detik jika persiapannya lama. Tirai tidak tampil tanpa JavaScript dan pada gerakan minimal.
- Menahan klik kini mengguncang dan meredupkan seluruh layar, lalu melempar logo, huruf judul, log, dan isi header. Semuanya kembali saat klik dilepas.
- Section galeri foto ditambahkan setelah teks berjalan, atas keputusan pemilik produk di luar PRD. Satu foto selebar layar mengecil dan membuka enam foto lain, lalu memudar ke Program kerja. Isinya di `content/gallery.json`: tepat tujuh foto, atau kosong supaya section-nya tidak tampil. Header ringkas sampai Program kerja.
- Bongkar pasang logo disetel ulang atas keputusan pemilik produk. Elemennya pergi paling jauh setengah lebar logo dan baru terbongkar penuh setelah digulir satu layar lebih, sebelumnya tersebar ke seluruh layar di setengah layar pertama. Elemen yang lepas menipis menjadi lembaran.
- Rangka garis yang tertinggal kini lengkap: cincin, tulisan, jalur sirkuit, bohlam, chip, dan logo kabinet dengan warnanya sendiri.
- Logo dibuat mengilap: lapisan bening yang memantulkan lampu studio, tepi yang membulat, dan dinding yang menggelap ke belakang. Kanvas digambar lebih rapat daripada layar supaya tepinya halus, paling banyak 2,6 juta piksel.
- Kanvas logo tidak lagi berkedip kosong saat ketajamannya disetel ulang.
- Memuat ulang halaman selalu mulai dari atas bersama animasi pembukanya. Tautan langsung ke satu section tetap menuju section itu.
- Di HP, logo kabinet tetap tampil di header bersama tombol menu. Nama himpunan dilipat dua baris supaya tidak terpotong. Kotak di sekeliling tombol tema dihapus.
- Section Pengurus pindah ke setelah galeri dan memuat ke-25 pengurus, atas keputusan pemilik produk di luar PRD (LP-08 membatasi 4 orang). Nama, jabatan, dan divisinya dari PDF susunan pengurus, tanpa NIM. Datanya di `content/departments.json`, dan pengujian menolak NIM atau nomor telepon di `content/`.
- Di Safari, halaman tidak lagi melompat mundur sendiri setelah digulir. Browser mengoreksi posisi gulir saat isinya bergerak, dan koreksi itu kini dimatikan. Pengujian roda mouse memeriksa posisinya sekali lagi setelah gulir berhenti.
- Seluruh halaman dikecilkan atas keputusan pemilik produk: 92,5% di laptop dan 95% di HP. Diatur satu angka di `src/styles/tokens.css`.
- Menu header muncul lagi mulai section Pengurus, tanpa garis, dengan jarak antarmenu yang lebih longgar.
- Teks "HIMATIF GLORY" muat satu layar dan terus melaju, juga saat halaman diam, atas keputusan pemilik produk. Digulir, lajunya bertambah, dan arahnya mengikuti gulir terakhir. Pada gerakan minimal teksnya diam. Pecahan logo yang lewat di depannya membiaskan hurufnya seperti kaca.
- Section Pengurus menjadi pohon: tiga pengurus harian terpusat ke Ketua Umum, dan staf tiap divisi terpusat ke kepala departementnya. Setiap orang punya tempat foto. Kolom baru `photo` di `content/departments.json`.
- Section Visi Misi ditambahkan setelah Pengurus, atas keputusan pemilik produk di luar PRD. Benda 3D di sampingnya pecah menjadi petak lalu berganti di setiap langkah. Teksnya dari Pasal 14 dan 15 draf Mubes yang sudah disahkan. Judul satu kata tiap misi diambil dari kalimatnya sendiri.
- Program kerja menjadi jalur mendatar dan menampilkan semua program, sebelumnya paling banyak tiga (LP-05).
- Kegiatan terdekat punya kalender yang hari, minggu, dan bulannya berganti sendiri mengikuti WIB. Semua kegiatan terlihat di tanggalnya, dan memilih tanggal menampilkan rinciannya (LP-06).
- Karya menjadi lembaran besar yang saling menumpuk (LP-07).
- Berita menampilkan enam yang terbaru sebagai cincin 3D yang menjadi kisi. Berita yang lebih lama pindah ke daftar di bawahnya, sebelumnya paling banyak tiga berita (LP-10).
- Layanan menjadi baris-baris besar, dan footer ditutup nama HIMATIF dari garis mendatar yang tersibak oleh kursor (LP-11, LP-12).
- Isi tanpa foto kini memakai sampul abstrak biru yang dibuat CSS, dengan ukuran kotak yang sama (LP-R6).
- Pembukaan halaman diringankan setelah section baru membuatnya lebih berat. Bingkai tirai tidak lagi menggeser tata letak, section di bawah layar disusun satu per satu di balik tirai, log di latar hero baru berjalan saat tirai terbuka, dan gerak Pengurus, Program kerja, serta kalender memakai jauh lebih sedikit pemicu gulir. Tampilannya tidak berubah.
- Pemeriksaan rilis di GitHub menjalankan pengujian satu per satu, karena mesinnya tidak punya kartu grafis dan dua browser sekaligus saling memperlambat.
- Tema bawaan selalu gelap, apa pun setelan perangkatnya. Pilihan tema yang tersimpan sebelum perubahan ini tidak dipakai lagi, jadi semua pengunjung mulai dari gelap.
- Judul Badan Pengurus Harian memakai gaya yang sama dengan departement, dan letaknya selang-seling: BPH kanan, PELITBANG kiri, PSDM kanan, MEDKOMINFO kiri. Jumlah orang di tiap judul dihapus.
- Isi Visi Misi diganti dengan visi dan misi pengurus sekarang dari `bahan/02-profil/VisiMisi.md`. Sebelumnya memakai visi dan misi AD/ART, yang ternyata bukan yang dimaksud pemilik produk.
- Di Visi Misi, benda 3D pindah ke kiri dan teksnya ke kanan. Bendanya mengikuti isi tiap kalimat, dan pergantiannya selesai sebelum teks berikutnya terbaca.
- Di ujung Program kerja, kartu penutup berhenti di kiri lalu Kegiatan terdekat masuk dari kanan menutupinya sambil berganti dari terang ke gelap, mengikuti trionn.com (LP-05).
- Kegiatan terdekat dikecilkan sehingga judul, hitung mundur, kalender, dan rinciannya muat di satu layar laptop (LP-06).
- Karya mahasiswa disembunyikan sampai ada karya asli. Kodenya tetap ada. Saklarnya kolom `hiddenSections` di `content/landing.json`, dan nanti bisa diatur dari halaman admin (LP-07).
- Berita menjadi pita melengkung yang berputar terus, lalu terurai menjadi kisi, mengikuti trionn.com. Berkas cincinnya dihapus (LP-10).
- Layanan menjadi empat kartu dengan peragaan kecil: aspirasi yang dibalas, rak materi, surat yang disetujui, dan daftar peluang. Peragaannya dibuat CSS dan hanya berjalan saat terlihat (LP-11).
- Bagian atas footer disusun ulang menjadi ajakan, tombol, dan lima kelompok informasi yang sejajar. Tombol WhatsApp membuka percakapan dengan admin HIMATIF (LP-12).
- Kolom baru `contact.whatsapp` di `site.json` berisi nomor resmi admin dari pemilik produk. Pengujian BHN-05 tetap menolak nomor telepon di `content/`, dengan satu pengecualian: nomor itu, di kolom itu.
- Tombol di Kegiatan terdekat yang dipilih dengan keyboard kini selalu terlihat. Sebelumnya bisa tertinggal di luar layar saat section-nya masih bergeser masuk.
- Benda di Visi Misi berganti bersama naiknya teks berikutnya. Secepat apa pun digulir, pergantiannya berjalan paling sedikit sekitar satu setengah detik supaya petaknya terlihat, jadi pada gulir cepat bendanya selesai sesaat setelah teksnya tiba. Label di atasnya berpindah bersama bendanya.
- Benda di Visi Misi menjadi komponen mesin, atas keputusan pemilik produk: diafragma lensa (visi), bantalan peluru (kekeluargaan), corong pengeras suara (aspirasi), silinder hidrolik (potensi), roda gigi (kolaborasi), dan giroskop (kebermaknaan). Lambang garisnya ikut diganti.
- Kegiatan terdekat masuk dengan tema yang sama dengan halamannya. Pergantian terang ke gelapnya dihapus (LP-05).
- Kalimat keterangan di bawah kisi berita dihapus, dan berita sebelumnya digulir biasa tanpa transisi (LP-10).
- Baris hak cipta di footer ditebalkan dan sedikit dibesarkan (LP-12).
- Tema berganti lewat efek glitch: baris tipis, sedang, dan tebal (2 sampai 42 piksel) menyapu layar, ditemani garis yang menggeser isi di belakangnya dan serpih cyan serta biru. Tema aslinya diganti di tengah sapuan. Pada gerakan minimal, temanya langsung berganti.
- Pergantian tema tidak lagi memakai View Transitions, karena fitur itu menghentikan layar 107–178 ms. Bagian yang di luar layar juga diistirahatkan selama temanya dihitung. Jeda terpanjang sekarang biasanya 17–40 ms. Pergantian pertama di Berita, section terberat, 55–73 ms (laptop i3, 1366×768).
- Efek glitch belum dilihat di Safari asli. WebKit untuk Windows tidak menggambar `backdrop-filter`, jadi di sana hanya serpih warnanya yang tampak, dan temanya tetap berganti dengan benar.

## Hasil pemeriksaan akhir

Diukur 25 Desember 2026 pada hasil build produksi di belakang Nginx dengan konfigurasi rilis. Lima baris pertama dan axe diukur ulang 26 Desember 2026 setelah dua belas perbaikan terakhir, pada hasil build produksi tanpa Nginx.

| Pemeriksaan | Syarat | Hasil |
| --- | --- | --- |
| Lighthouse HP, Performance | Minimal 85 | 89 tanpa kartu grafis. 79 dengan kartu grafis, di bawah syarat, lihat catatan |
| Lighthouse HP, Accessibility dan SEO | Minimal 95 | 100 dan 100 |
| LCP di HP | Maksimal 2,5 detik | 2,8 detik tanpa kartu grafis dan 3,6 detik dengan kartu grafis menurut perkiraan Lighthouse, di atas syarat. Ronde sebelumnya 2,2 detik dengan jaringan yang benar-benar dilambatkan. Yang dihitung adalah logo di balik tirai, lihat catatan |
| CLS | Maksimal 0,1 | 0 |
| Berat halaman di HP | Maksimal 1,5 MB | 563 KB, sudah termasuk digulir sampai bawah |
| Pengujian otomatis di Chromium dan WebKit | Lulus | Lulus, termasuk lewat kontainer dan Nginx |
| Keyboard | Semua bisa dipakai, fokus terlihat | Lulus di 360 dan 1366 px |
| axe | Tanpa pelanggaran | 0 di 390 dan 1366 px, tema gelap dan cerah. Lebar 360 dan 768 px, tirai, dan halaman 404 diperiksa di ronde sebelumnya |
| Mozilla HTTP Observatory | A | A+ di komputer pengembang |
| OWASP ZAP baseline | Tanpa High atau Medium | Tidak ada. Satu temuan Medium tentang worker sudah ditutup |
| Trivy dan `npm audit` | Tanpa High atau Critical | Tidak ada. Tiga celah High di paket bawaan Alpine sudah ditutup |
| POST ke `/` | 405 | 405 |
| Gambar dari situs lain | 400 | 400 |
| Konsol browser | Tanpa pelanggaran CSP | Lulus |

## Yang menunggu manusia

- Ganti semua data contoh, lalu jalankan `npm run check:release` sampai lulus.
- Pastikan alamat situs (K-05) dan jenis akses server (K-04), lalu ikuti `deploy/README.md`.
- Setelah tayang: SSL Labs, Mozilla HTTP Observatory, pemindaian port dari luar, serta coba di Chrome Android dan Safari iPhone.
- Lindungi branch `main` (SEC-16), aktifkan pemindaian rahasia dan peringatan pustaka di GitHub (SEC-17), dan pakai verifikasi dua langkah (SEC-15).
- Simpan salinan `bahan/` di tempat lain, karena isinya tidak ikut ke repositori.

## Data yang masih memakai contoh

Atas izin pemilik produk, isi yang belum ada memakai data contoh. Semuanya harus diganti sebelum rilis.

- `site.json`: jam sekretariat dan lima media sosial (`https://example.com/`). Media sosial yang tidak dimiliki himpunan diganti `null`.
- `profile.json`: foto bersama masih gambar contoh.
- `gallery.json`: ketujuh foto dan keterangannya. Gambarnya siluet buatan, `contoh-galeri-1.webp` sampai `contoh-galeri-7.webp`. Dua kalimat di atasnya diambil dari dokumen filosofi logo kabinet.
- `programs.json`: kedelapan programnya, termasuk status, divisi, dan tanggal mulai.
- `events.json`: keenam kegiatannya. Kegiatan contoh terakhir selesai 21 Maret 2027, setelah itu section menampilkan teks "Belum ada kegiatan terjadwal".
- `projects.json`: seluruh isinya, termasuk tahun, teknologi, dan tautan. Section-nya sedang disembunyikan.
- `officers.json`: kutipan, Instagram, dan LinkedIn. Nama dan jabatannya asli.
- `posts.json`: kesembilan beritanya, termasuk kategori, tanggal, dan tautan.

## Data yang belum lengkap

- Jumlah program kerja (`profile.json`). Angka tidak bisa diberi tanda contoh, jadi dibiarkan kosong dan tidak tampil.
- Foto ke-25 pengurus. Tanpa foto, yang tampil adalah inisial. Alamatnya ditulis di kolom `photo` pada `officers.json` dan `departments.json`.
- Gambar program kerja, karya, dan berita. Tanpa gambar, yang tampil adalah sampul abstrak.
- Alamat situs (K-05) dan jenis akses server (K-04). Kop surat menyebut `himatif.uninus.ac.id`, perlu dipastikan.
- Titik peta. Tautannya mencari alamat kampus di Google Maps, jadi titik gedungnya perlu diperiksa.

## Jawaban dan keputusan pemilik produk

- Email himpunan: `off.himatifuninus@gmail.com`.
- WhatsApp resmi admin HIMATIF ditampilkan di footer dan langsung membuka percakapan.
- Visi dan misi yang dipakai adalah milik pengurus sekarang, bukan dari AD/ART.
- Karya mahasiswa disembunyikan dulu. Nanti admin atau ketua himpunan bisa menyalakannya dari halaman admin.
- Sekretariat: Gedung Fakultas Teknik dan Pertanian.
- Draf sidang Mubes 2026 sudah disahkan, jadi isinya dipakai sebagai sumber fakta.
- Desain disusun dari dokumen filosofi logo kabinet dan disetujui (K-03).
- Dashboard nanti memakai PostgreSQL, sesuai PRD bagian 5. Belum dipasang, karena database di luar lingkup landing page.
- Login dan admin dikerjakan di sesi terpisah, diputuskan 26 Desember 2026. Syarat dan urutannya belum ditentukan, lihat pertanyaan `A-01` sampai `A-10` di `docs/SERAH-TERIMA.md`.

## Pertanyaan untuk pemilik produk

- Lihat "Data yang belum lengkap" di atas.
- Foto hero memuat spanduk bergambar tangan yang menggerakkan lima tokoh berjaket Senat dan himpunan seperti boneka tali. Tetap dipakai atau diganti?

## Catatan untuk tahap berikutnya

- Lighthouse di Chrome berkartu grafis bernilai 79 di laptop pengembang, sedangkan syaratnya 85. Ronde sebelumnya 72 sampai 85. Yang menahan nilainya adalah pembukaan 3D selama tirai terbuka. Ukur ulang dengan PageSpeed Insights dan HP sungguhan setelah situs tayang.
- Semua section baru berjalan 59 sampai 60 frame per detik di layar 1366 px. Di 1920 px umumnya 58 sampai 60, dan kadang satu section turun ke 40 sampai 48 saat laptopnya mengerjakan program lain.
- WebKit tanpa kartu grafis hanya mencapai 7 sampai 18 frame per detik, karena melukis dengan prosesor. Safari di perangkat sungguhan memakai kartu grafis, tetapi tetap perlu dicoba langsung.
- LCP dari Lighthouse tidak menghitung tirai. Isi halaman baru terlihat setelah tirai terbuka, sekitar 2,0 sampai 2,6 detik di laptop pengembang ditambah 1,2 detik gerak membukanya. Lama minimalnya diatur di `src/features/landing/opening/curtain.ts`.
- ESLint 9 sudah tidak didukung pembuatnya. Naikkan versinya setelah plugin `eslint-config-next` mendukung ESLint 10.
- Node.js di komputer pengembang masih versi 24. GitHub Actions sudah memakai versi 26 sesuai PRD.
- CSP produksi mengalihkan permintaan ke HTTPS, jadi hasil build perlu HTTPS jika dibuka dari HP.
- Lighthouse bisa menampilkan `NO_NAVSTART` karena header `Cross-Origin-Opener-Policy`. Header itu wajib menurut PRD, jadi tetap dipasang. Ukur lewat Nginx yang menyembunyikan header itu hanya untuk pengukuran.
- CSP lebih ketat dari contoh di PRD: worker dilarang (`worker-src 'none'`) dan `/images/` tidak dikecualikan.
- Nginx memakai HTTP/2, tambahan dari contoh di PRD, supaya halaman lebih cepat di jaringan seluler.
- Hapus `outputFileTracingIncludes` di `next.config.ts` setelah Next.js memperbaiki [masalah 97973](https://github.com/vercel/next.js/issues/97973). `tests/e2e/gambar.spec.ts` akan gagal jika dihapus terlalu cepat.
