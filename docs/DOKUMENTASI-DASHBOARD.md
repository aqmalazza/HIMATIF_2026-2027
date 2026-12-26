# Dokumentasi teknis dashboard

Untuk pengembang yang mengerjakan halaman login dan dashboard, termasuk junior dan asisten AI. Setelah membacanya, kamu bisa menjalankan dashboard di komputer sendiri, tahu letak setiap hal, dan bisa menambah fitur tanpa membuka celah.

Ditulis 27 Desember 2026 untuk keadaan akhir Tahap 1. Jika isinya berbeda dengan kodenya, kodenya yang benar. Perbaiki dokumennya.

## 1. Gambaran singkat

| Pertanyaan | Jawaban |
| --- | --- |
| Apa yang sudah ada? | Login dengan kode dua langkah, penyiapan akun, Akun saya, kerangka dashboard, hak akses, dan jejak audit |
| Apa yang belum? | Semua fitur isi, dari peran sampai pengelolaan database. Tahapnya ada di PRD bagian 11 |
| Di mana datanya? | PostgreSQL 18. Landing page masih membaca `content/` sampai Tahap 3 |
| Apa aturannya? | `docs/PRD-ADMIN.md`. Kode seperti `MSK-06` di komentar merujuk ke sana |
| Bagaimana landing page? | `docs/DOKUMENTASI.md`. Teknologi, tema, dan aturan Git yang dipakai bersama ditulis di sana |

Pustaka tambahannya: Drizzle untuk database, Better Auth untuk login, dan `uqr` untuk kode QR. Alasannya ada di PRD bagian 8.

## 2. Menjalankan di komputer sendiri

Yang dibutuhkan selain untuk landing page: program PostgreSQL 18. Layanannya tidak perlu menyala, karena proyek ini memakai server sendiri. Jika letaknya bukan di `C:\Program Files\PostgreSQL\18\bin`, isi variabel `PG_BIN` dengan folder itu.

```sh
npm run db:start         # pertama kali: membuat database, akunnya, dan .env.local
npm run account:create   # sekali saja, langsung di terminal
npm run dev              # lalu buka http://localhost:3000/asup
```

| Perintah | Gunanya |
| --- | --- |
| `npm run db:start` | Menyalakan database percobaan di port 5433, lalu menjalankan perubahan tabel yang baru |
| `npm run db:stop` | Mematikannya |
| `npm run db:migrate` | Hanya menjalankan perubahan tabel yang baru |
| `npm run db:setup` | Menyiapkan server PostgreSQL yang sudah jalan, untuk GitHub dan server kampus |
| `npm run account:create` | Membuat akun Admin pertama |
| `npm run account:recover` | Mengganti kata sandi Admin, mencabut kode dua langkahnya, dan mengeluarkan semua perangkatnya |
| `npx vitest run --project unit` | Uji tanpa database, sekitar 10 detik |
| `npx vitest run --project database` | Uji dengan PostgreSQL, sekitar 1 menit |

Database percobaan disimpan di `.data/`, dan setelannya di `.env.local`. Keduanya tidak ikut ke repositori. Isinya tiga database:

| Nama | Dipakai |
| --- | --- |
| `himatif` | Pemakaian sehari-hari lewat `npm run dev` |
| `himatif_unit` | Uji Vitest. Dikosongkan setiap kali diuji |
| `himatif_e2e` | Uji Playwright. Dikosongkan setiap kali diuji |

`resetDatabase()` menolak mengosongkan database selain dua yang terakhir.

## 3. Dua alur yang perlu dihafal

### Membuka halaman

```mermaid
flowchart TD
  A["Peramban membuka /dashboard/..."] --> B{"src/proxy.ts<br/>ada cookie sesi?"}
  B -- tidak --> L["Ke /asup?ke=alamat-tadi"]
  B -- ya --> C["Halaman: requireSession(hak)"]
  C -- sesi habis --> L
  C -- akun belum siap --> M["Ke /dashboard/mulai"]
  C -- tidak berhak --> N["Halaman 404 dashboard"]
  C -- berhak --> D["queries.ts: requireSession() lagi,<br/>lalu membaca data"]
  D --> E["Komponen hanya menampilkan"]
```

Pemeriksaan di `proxy.ts` hanya jalan pintas supaya orang tanpa sesi tidak menyentuh database. Penjaga yang sebenarnya adalah `requireSession`, dan dipanggil di setiap halaman dan setiap pembacaan data. Memanggilnya berkali-kali tidak berat, karena hasilnya diingat selama satu permintaan.

### Mengubah data

```mermaid
flowchart TD
  F["Form: useAction dan ActionForm"] --> G["Tindakan buatan defineAction()"]
  G --> H["Sesinya masih berlaku?"]
  H --> I["Akunnya sudah siap?"]
  I --> J["Perannya berhak?"]
  J --> K["Isinya benar menurut Zod?"]
  K --> O["Kata sandinya benar?<br/>Hanya jika tindakannya meminta"]
  O --> P["Satu transaksi: run() dan audit()"]
  P -- gagal, atau lupa audit --> Q["Semua dibatalkan"]
  P -- berhasil --> R["Halaman digambar ulang,<br/>atau pindah ke alamat lain"]
```

`defineAction` di `src/server/action/index.ts` adalah satu-satunya pintu untuk mengubah data (`AMN-11`):

```ts
export const endSession = defineAction({
  access: 'signed-in', // atau 'admin', atau hak seperti 'posts.write'
  input: sessionInput, // skema Zod
  async run({ id }, { session, audit }) {
    // ...ubah datanya lewat `db`, dan kembalikan fail('pesan') jika tidak bisa
    await audit({ action: 'account.session-end', entity: 'account', entityName: '...' })
    return done(undefined, 'Pesan untuk pengguna.')
  },
})
```

| Pilihan | Gunanya |
| --- | --- |
| `confirm: 'password'` | Isian itu harus berisi kata sandi pengguna yang benar (`MSK-09`) |
| `duringSetup: true` | Boleh dijalankan sebelum akunnya selesai disiapkan |
| `keepPage: true` | Halamannya tidak digambar ulang, untuk tindakan yang masih punya langkah berikutnya |
| `return doneAt('/alamat')` | Pindah halaman setelah semuanya tersimpan |

Tindakan sebelum masuk, yaitu login, memakai `definePublicAction`. Selain itu jangan dipakai.

## 4. Peta folder

```text
src/app/
  (auth)/asup/                 halaman login
  (dashboard)/dashboard/
    menu.ts                    daftar halaman di menu beserta haknya
    error.tsx                  halaman gagal, misalnya karena database mati
    mulai/                     penyiapan akun, tanpa menu
    (utama)/                   halaman biasa: sisi kiri, isi, dan 404 dashboard
src/features/
  auth/                        login, penyiapan, dan Akun saya
    schema.ts                  aturan isian
    queries.ts                 membaca data
    actions.ts                 mengubah data
    sign-in/  bus-card/  setup/  my-account/  two-factor/
  overview/                    Ringkasan
src/components/panel/          komponen dashboard, lihat bagian 9
src/server/
  action/                      defineAction dan bentuk jawabannya
  audit/                       pencatat jejak dan penyamar rahasia
  auth/                        sesi, hak, kata sandi, batas percobaan
  db/                          sambungan, tabel, dan berkas SQL bernomor
  request/                     alamat dan perangkat pengirim
  log.ts                       keterangan galat yang aman dicatat
scripts/database.mts           perintah db:*
scripts/akun.mts               perintah account:*
```

Yang ditolak ESLint:

1. Fitur mengimpor fitur lain. Halaman yang membutuhkan dua fitur menggabungkannya di `src/app/`, seperti Ringkasan.
2. Tampilan (`*.tsx`) mengimpor `@/server/db`. Data dibaca lewat `queries.ts`.
3. `src/components/` mengimpor dari `src/features/` atau `src/app/`.

## 5. Login dan sesi

Better Auth dipakai hanya sebagai pustaka di server. Alamat `/api/auth` tidak pernah dibuka (`AMN-17`), dan memanggilnya selalu lewat `callAuth()` di `src/server/auth/call.ts`. Fungsi itu memasang cookie balasannya setelah transaksinya tersimpan, jadi tidak pernah ada cookie untuk sesi yang batal dibuat.

Urutan masuk ada di `src/server/auth/sign-in.ts` dan `sign-in-code.ts`:

1. Percobaannya dihitung dulu, sebelum kata sandinya diperiksa. Ratusan percobaan yang dikirim bersamaan tetap terhitung semua.
2. Kata sandi diperiksa. Email tidak terdaftar, kata sandi salah, dan akun nonaktif mendapat pesan yang sama.
3. Jika kode dua langkahnya menyala, sesi belum dibuat. Yang dipasang hanya cookie penanda tahap.
4. Setelah kodenya benar, sesi dibuat, jejaknya dicatat, dan hitungan salahnya kembali nol.

### Cookie

| Nama | Isinya | Umur |
| --- | --- | --- |
| `__Host-himatif.session_token` | Tanda sesi yang ditandatangani dengan `AUTH_SECRET` | 12 jam |
| `__Host-himatif.two_factor` | Penanda bahwa kata sandinya sudah benar dan tinggal kodenya | 10 menit |
| `__Secure-himatif.device` | Sidik perangkat yang pernah berhasil masuk. Hanya dikirim ke `/asup` | 180 hari |

Ketiganya `HttpOnly` dan `Secure`, dan tidak pernah dipasang untuk pengunjung landing page. Isi database yang bocor tidak cukup untuk masuk, karena tanda tangannya tidak ada di sana.

### Hitungan salah masuk (`MSK-06`)

| Percobaan dari | Dihitung per | Batas |
| --- | --- | --- |
| Perangkat yang pernah berhasil masuk | Akun dan jaringan, terpisah dari orang lain | 5 |
| Perangkat lain | Akun dan jaringan | 5 |
| | Jaringan | 20 |
| | Akun, dari semua jaringan | 50 |

Setelah batasnya tercapai ada jeda 1, 2, 4, 8, lalu paling lama 15 menit. Hitungannya kembali nol setelah berhasil masuk, atau setelah satu hari. Perangkat yang dikenal dihitung terpisah supaya orang yang sengaja salah terus, juga dari Wi-Fi yang sama, tidak bisa membuat Ketua ikut tertahan.

### Sesi

`currentSession()` di `src/server/auth/session.ts` membaca sesi, peran, dan hak dari database di setiap permintaan. Karena itu perubahan hak dan akun yang dinonaktifkan langsung berlaku (`PRN-07`).

- Batas tanpa kegiatan satu jam dihitung dari `last_seen_at`, dan batas paling lama 12 jam dari `expires_at`.
- `setup` berisi langkah yang belum selesai: `password` (kata sandi sementara) dan `two-factor` (wajib untuk Admin). Selama belum kosong, semua halaman diarahkan ke `/dashboard/mulai` dan semua tindakan ditolak, kecuali yang memakai `duringSetup`.

## 6. Hak akses

`src/server/auth/permissions.ts` memuat fitur yang haknya bisa dibagikan. Bentuk haknya `fitur.hak`, misalnya `posts.publish`.

| Syarat | Artinya |
| --- | --- |
| `'signed-in'` | Siapa pun yang sudah masuk |
| `'admin'` | Hanya Admin. Untuk peran, pengguna, pengaturan, dan database |
| `'posts.write'` | Peran yang diberi hak itu. Admin selalu boleh |

Hak diperiksa di tiga tempat, dan ketiganya wajib: halaman (`requireSession('posts.view')`), pembacaan data di `queries.ts`, dan tindakan (`access`). Menu hanya menyembunyikan yang tidak boleh dibuka, dan tidak melindungi apa pun.

`tests/database/pintu-tindakan.test.ts` membaca semua `actions.ts` dan memastikan setiap tindakan dibuat lewat pintu itu.

## 7. Database

Ada dua akun PostgreSQL (`AMN-12`):

| Akun | Dipakai | Haknya |
| --- | --- | --- |
| `himatif_app` | Situs | Membaca dan mengubah isi sesuai izin per tabel. Tidak bisa mengubah tabel atau jejak audit |
| `himatif_owner` | `db:setup` dan `db:migrate` | Pemilik tabel. Alamatnya tidak pernah diberikan ke situs |

| Tabel | Isinya |
| --- | --- |
| `users`, `accounts` | Akun, dan sidik kata sandinya |
| `roles`, `role_permissions` | Peran dan haknya. Admin tidak punya baris hak, karena haknya selalu semua |
| `sessions`, `verifications`, `two_factors` | Sesi, tahap login, dan kunci kode dua langkah yang tersimpan terkunci |
| `login_attempts` | Hitungan salah masuk. Kuncinya sidik, bukan email atau alamat asli |
| `audit_log` | Jejak audit |
| `schema_migrations` | Berkas SQL yang sudah dijalankan |

Beberapa aturan dijaga database sendiri, jadi tetap berlaku walaupun kodenya salah: hanya satu akun Admin yang aktif, peran Admin tidak bisa diubah, dan jejak audit tidak bisa diubah atau dihapus selama dua tahun.

`db` di `src/server/db/index.ts` baru tersambung saat pertama dipakai. Landing page tidak memakainya, jadi tetap hidup jika database mati. Di dalam `inTransaction()`, semua perintah lewat `db` otomatis ikut transaksi itu, termasuk perintah dari Better Auth. Yang tidak boleh terjadi sebelum tersimpan, seperti memasang cookie, dibungkus `afterCommit()`.

### Mengubah tabel

1. Tambah satu berkas di `src/server/db/migrations/` dengan nomor berikutnya. Berkas yang sudah pernah dijalankan tidak boleh diubah, dan `migrate()` menolaknya.
2. Tulis `GRANT` untuk `himatif_app` di berkas yang sama. Tanpa itu, situs tidak bisa membaca tabel barunya.
3. Tulis tabel yang sama di `src/server/db/schema/`. `tests/database/susunan-tabel.test.ts` memastikan keduanya cocok.
4. Jalankan `npm run db:start`.

## 8. Jejak audit dan catatan server

Jejak audit untuk pengurus, catatan server untuk pengembang. Keduanya tidak pernah memuat rahasia.

- Setiap tindakan memanggil `audit()`. Jika lupa, seluruh perubahannya dibatalkan.
- Nama tindakan baru ditambahkan di `src/server/audit/actions.ts` beserta tulisannya di layar.
- `redact()` membuang kata sandi, token, dan kunci, lalu menyamarkan email, NIM, dan nomor WhatsApp. Kolom rahasia yang baru harus cocok dengan pola di `redact.ts`.
- Galat Drizzle memuat nilai yang dikirim ke database, termasuk token sesi. Saat dicetak, galatnya menulis perintah dan penyebabnya saja (`AMN-18`). Untuk mencatat galat sendiri, pakai `describeError()`.

## 9. Tampilan

Aturannya ada di PRD bagian 6. Warna dan hurufnya sama dengan landing page, dan token tambahannya di `src/components/panel/panel.css`. Setiap komponen punya CSS Module sendiri, jadi nama kelasnya tidak bertabrakan dengan landing page.

Login dan dashboard memakai komponen yang sama dengan ukuran berbeda. Tinggi tombol dan isian (`--kendali`) serta lengkung sudutnya (`--lengkung`) diatur di `panel.css` untuk login, lalu dikecilkan di `src/app/(dashboard)/layout.module.css`. Butirannya juga lebih tipis daripada landing page, lewat `startFaintGrain` di `src/components/background/grain.ts`.

| Komponen | Untuk |
| --- | --- |
| `Shell`, `PlainShell` | Kerangka halaman: sisi kiri dan isinya, atau bilah atas saja untuk penyiapan akun |
| `Icon`, `IconButton` | Ikon buatan sendiri, dan tombol yang hanya berisi ikon |
| `PageTitle` | Judul di awal halaman, dengan keterangan atau tombol di kanannya |
| `Facts` | Angka utama dalam satu panel |
| `Section` | Satu bagian pengaturan: judul di kiri, isi dalam panel di kanan |
| `Rows`, `Row` | Daftar dengan garis rambut |
| `Button`, `ButtonLink` | `look`: `utama`, `garis`, atau `teks`. Satu tombol `utama` per form |
| `Field`, `PasswordField` | Isian dengan label, petunjuk, dan keterangan salah |
| `ActionForm`, `useAction`, `errorOf` | Form lengkap untuk satu tindakan |
| `Dialog` | Dialog. Dipasang saat dibuka, dilepas saat ditutup |
| `Notice`, `ErrorNotice` | Halaman kosong dan halaman gagal |
| `StatusLine`, `ActionStatus` | Kabar yang dibacakan pembaca layar |
| `formatDay`, `formatMoment`, `greeting` | Waktu dalam WIB |

Kelas `melayang` di `surface.module.css` dipakai semua yang berada di atas halaman: menu, dialog, dan panel Menu di HP.

## 10. Pengujian

| Jenis | Letak | Isinya |
| --- | --- | --- |
| Unit | `tests/unit/` | Fungsi murni |
| Database | `tests/database/` | Tindakan dan pembacaan data dengan PostgreSQL sungguhan |
| Peramban | `tests/e2e/dashboard/` | Alur lengkap di situs hasil build, termasuk kontras di kedua tema dan layar 360 piksel |
| Tanpa database | `tests/e2e/login.spec.ts` | Berjalan juga di balik Nginx dan di Safari |

Alat bantunya:

- `addAccount(email, permissions?)` membuat akun contoh. Tanpa `permissions`, akunnya Admin.
- `open()`, `form()`, dan `Browser` di `tests/database/peramban.ts` menggantikan peramban, jadi tindakan bisa dipanggil langsung.
- `authenticatorCode(key)` menghitung kode seperti aplikasi autentikator. Sengaja tidak memakai pustaka login, supaya kuncinya terbukti cocok dengan aplikasi biasa.

Jika databasenya mati, uji yang membutuhkannya dilewati di komputer sendiri dan gagal di GitHub.

## 11. Resep

### Menambah fitur

1. Baca kode fiturnya di PRD bagian 4.
2. Tambah tabelnya (bagian 7), lalu nama tindakannya di `audit/actions.ts`.
3. Buat `src/features/<nama>/` berisi `schema.ts`, `queries.ts`, `actions.ts`, dan satu folder untuk setiap layarnya.
4. Buat halamannya di `src/app/(dashboard)/dashboard/(utama)/<nama>/page.tsx`. Isinya hanya memanggil `requireSession(hak)`, membaca data, dan menyusun komponen.
5. Tambah satu baris di `menu.ts`, dan ikonnya di `src/components/panel/icon.tsx`.
6. Tulis ujinya: yang boleh, yang harus ditolak, dan alurnya di peramban.
7. Tambah bagiannya di `docs/PANDUAN-ADMIN.md`.

### Menambah tindakan

1. Tulis aturan isiannya di `schema.ts`.
2. Buat tindakannya dengan `defineAction` di `actions.ts`. Pilih `access` yang paling sempit.
3. Pasang di form dengan `useAction` dan `ActionForm`, atau `Form` jika hanya satu tombol.

## 12. Yang mudah salah

- **`next-action` bukan bukti apa pun.** Judul itu bisa dikarang pengirimnya. `isActionAnswer()` hanya dipakai di `/asup` dan `/dashboard/mulai`, yang tidak menampilkan rahasia.
- **Baca cookie lewat `cookies()`, bukan `headers()`.** Setelah sebuah tindakan memasang cookie baru, `headers()` masih berisi yang lama.
- **Penolakan kode dua langkah tidak boleh dilempar ulang.** Transaksinya akan batal, dan hitungan salah kodenya ikut hilang.
- **`<Link>` memakai `prefetch={false}`.** Tanpa itu, sesi dihitung aktif walaupun penggunanya tidak berbuat apa-apa.
- **`npm run dev` memasang setiap komponen dua kali.** Efek yang membuka sesuatu harus aman diulang, dan kabar tertutupnya bisa datang terlambat, seperti di `Dialog`. Uji peramban memakai hasil build, jadi tidak menangkapnya. Coba layar baru di mode pengembangan juga.
- **Perintah akun menolak Git Bash.** Git Bash di Windows tidak terbaca sebagai terminal, jadi pakai PowerShell.
- **Jangan menjalankan dua build bersamaan**, dan paling banyak dua pemeriksaan berat sekaligus. Komputer pemilik produk hanya punya RAM 8 GB.

## 13. Yang belum terbukti

- Masuk lewat Safari. Tampilannya diuji di WebKit, tetapi masuknya baru bisa diuji setelah POST dibuka di Nginx (`AMN-03`, Tahap 5).
- Foto dari `/media/` lewat pengolah gambar Next.js (`AMN-06`). Dibuktikan di awal Tahap 3, saat fotonya mulai ada.
