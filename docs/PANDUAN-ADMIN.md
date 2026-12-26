# Panduan memakai dashboard

Untuk Ketua dan pengurus. Tidak perlu tahu cara kerja kodenya. Setiap fitur ditambahkan ke sini saat fiturnya selesai.

| Yang sudah bisa dipakai | Bagian |
| --- | --- |
| Masuk dan keluar | 2 dan 3 |
| Ringkasan | 4 |
| Akun saya: perangkat, kode dua langkah, dan kata sandi | 5 |
| Jika ada masalah | 6 |

Fitur lainnya menyusul. Urutannya tampil di halaman Ringkasan.

## 1. Menyalakan dashboard di komputer sendiri

Sampai situsnya dirilis di server kampus, dashboard hanya bisa dibuka di komputer tempat proyek ini disimpan. Bagian ini dihapus setelah rilis.

Buka PowerShell di folder proyek, lalu jalankan satu per satu:

```powershell
npm run db:start
```

```powershell
npm run dev
```

Setelah itu buka `http://localhost:3000/asup` dengan Chrome atau Edge.

- `npm run db:start` perlu dijalankan lagi setiap kali komputer dinyalakan ulang.
- Jangan membukanya dari HP lewat alamat IP komputer. Cookie untuk masuk hanya diterima lewat HTTPS atau di komputer itu sendiri, jadi Anda akan terus kembali ke halaman login.

### Membuat akun Ketua

Cukup sekali. Jalankan di PowerShell, bukan di Git Bash:

```powershell
npm run account:create
```

Perintah itu menanyakan nama, email, dan apakah Anda sendiri pemilik akunnya, lalu meminta kata sandi dua kali. Kata sandinya tidak tampil saat diketik dan tidak ditulis di mana pun.

Kata sandi paling sedikit 15 karakter. Cara termudah adalah menggabungkan beberapa kata yang tidak berhubungan. Yang isinya hampir hanya nama, email, atau kata yang mudah ditebak seperti "himatif" akan ditolak.

## 2. Masuk pertama kali

1. Pasang aplikasi autentikator di HP, misalnya Google Authenticator atau Microsoft Authenticator.
2. Buka `/asup`, lalu masukkan email dan kata sandi.
3. Jika kata sandinya dibuatkan orang lain, Anda diminta menggantinya lebih dulu.
4. Masukkan kata sandi sekali lagi, lalu pindai kode QR yang tampil dengan aplikasi autentikator. Jika halaman ini dibuka di HP yang sama, tekan **Buka di aplikasi autentikator**.
5. Ketik enam angka yang tampil di aplikasi, lalu tekan **Nyalakan**.
6. Simpan sepuluh **kode pemulihan** yang muncul, lalu tekan **Buka dashboard**.

Kode dua langkah wajib untuk Ketua, karena akunnya bisa membuka semua fitur. Pengurus lain boleh memasangnya sendiri di Akun saya.

> Satu kode pemulihan menggantikan aplikasi autentikator untuk satu kali masuk. Simpan di luar HP, misalnya dicetak atau di pengelola kata sandi. Daftarnya hanya tampil sekali.

## 3. Masuk sehari-hari

1. Masukkan email dan kata sandi.
2. Ketik enam angka dari aplikasi autentikator. Kodenya terkirim sendiri setelah angka keenam.

Anda diminta masuk lagi setelah satu jam tanpa kegiatan, dan paling lama 12 jam sejak masuk. Jika itu terjadi saat sebuah form sedang diisi, tulisan Anda tidak hilang. Tekan **Masuk di tab baru**, masuk di sana, lalu kembali ke tab sebelumnya dan simpan sekali lagi.

Di komputer yang dipakai bersama, tekan **Keluar** setelah selesai. Tombolnya ada di menu akun, yaitu ikon orang di kanan atas. Di HP, tombolnya ada di **Menu**.

## 4. Ringkasan

Halaman pertama setelah masuk. Selama fitur lain belum ada, isinya keadaan akun Anda.

| Angka | Artinya | Kapan perlu ditindak |
| --- | --- | --- |
| Perangkat masuk | Banyaknya peramban yang sedang masuk ke akun Anda | Lebih banyak daripada yang Anda pakai |
| Kode pemulihan | Kode yang belum terpakai | Tinggal dua atau kurang |
| Gagal masuk | Kata sandi atau kode yang salah dalam tujuh hari terakhir | Angkanya bertambah, padahal bukan Anda |

Klik angkanya untuk membuka tempat mengaturnya. Di kanan atas tertulis kapan dan dari perangkat apa akun Anda terakhir masuk.

## 5. Akun saya

Buka dari menu akun, lalu **Akun saya**.

**Perangkat.** Semua peramban yang sedang masuk ke akun Anda. Tekan **Keluarkan** pada yang tidak Anda kenal, lalu ganti kata sandi.

**Kode dua langkah.**

- **Ganti aplikasi autentikator** dipakai saat berganti HP. Setelah kata sandinya dimasukkan, aplikasi yang lama langsung tidak berlaku, jadi selesaikan sampai akhir.
- **Buat kode pemulihan baru** dipakai saat kodenya tinggal sedikit atau daftarnya hilang. Kode yang lama langsung tidak berlaku.

**Kata sandi.** Setelah diganti, semua perangkat lain langsung dikeluarkan. Kata sandi tidak perlu diganti berkala. Ganti hanya jika ada tanda diketahui orang lain.

## 6. Jika ada masalah

| Yang tampil | Yang dilakukan |
| --- | --- |
| Email atau kata sandi salah | Periksa email dan ketik ulang kata sandinya. Pesannya sengaja sama untuk semua penyebab, supaya orang luar tidak bisa menebak email yang terdaftar |
| Terlalu banyak percobaan | Tunggu selama yang tertulis. Jedanya mulai satu menit, dan paling lama 15 menit |
| Kode ini salah | Pakai kode yang sedang tampil. Di pengaturan HP, atur jam supaya otomatis |
| Kode ini baru saja dipakai | Tunggu sampai aplikasinya menampilkan angka berikutnya |
| Kodenya terlalu sering salah | Tunggu 15 menit, lalu mulai lagi dari email dan kata sandi |
| Sesi Anda sudah berakhir | Tekan **Masuk di tab baru**, lihat bagian 3 |
| Situs tidak bisa dihubungi | Periksa internet, lalu coba lagi. Tulisan Anda masih ada |
| Halaman ini belum bisa dibuka | Ada gangguan di server. Di komputer sendiri, biasanya databasenya belum menyala: jalankan `npm run db:start` |
| Halaman ini tidak bisa dibuka | Alamatnya salah, atau peran Anda tidak punya hak untuk membukanya |

### Lupa kata sandi

- **Pengurus:** hubungi Ketua untuk mendapat kata sandi sementara. Tombolnya dibuat di Tahap 2.
- **Ketua:** pengelola server menjalankan `npm run account:recover`. Di komputer sendiri, Anda bisa menjalankannya sendiri di PowerShell. Kata sandinya diganti, kode dua langkahnya dicabut, dan semua perangkat dikeluarkan.

### HP hilang atau rusak

1. Masuk dengan email dan kata sandi seperti biasa.
2. Saat diminta kode, tekan **Pakai kode pemulihan** dan ketik salah satu kode yang Anda simpan.
3. Buka **Akun saya**, tekan **Ganti aplikasi autentikator**, lalu pasang di HP yang baru.
4. Keluarkan HP yang lama di daftar **Perangkat**, jika masih tercantum.

Jika kode pemulihannya juga hilang, ikuti cara lupa kata sandi.

## 7. Menjaga akun

- Satu akun untuk satu orang. Setiap perubahan dicatat atas nama pemilik akunnya.
- Jangan memberikan kode enam angka atau kode pemulihan kepada siapa pun, termasuk yang mengaku pengelola situs.
- Pastikan alamatnya benar sebelum mengetik kata sandi. Setelah rilis, alamatnya `https://himatif.uninus.ac.id/asup`.
