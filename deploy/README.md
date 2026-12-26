# Panduan rilis di server

Untuk orang yang mengelola server situs himpunan. Perintahnya ditulis untuk Ubuntu atau Debian, dan dijalankan sendiri olehmu di server. Ganti `ALAMAT` dengan alamat situs tanpa `https://`, misalnya `himpunan.kampus.ac.id`.

Kontainer dan konfigurasi Nginx di folder ini diuji otomatis di GitHub Actions pada setiap push. Langkah pengamanan server, sertifikat, dan pemantauan belum pernah dicoba di server asli, jadi jalankan satu per satu dan baca hasilnya sebelum lanjut.

## 1. Siapkan

| Yang dibutuhkan                                                   | Cara memastikannya                                                                |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| SSH, `sudo`, dan izin memasang Docker                             | Jika server hanya menyediakan cPanel, berhenti di sini dan hubungi pemilik produk |
| RAM 2 GB atau lebih, ruang kosong 5 GB                            | `free -h` dan `df -h /`                                                           |
| `ALAMAT` sudah mengarah ke server                                 | `getent hosts ALAMAT` menampilkan IP server                                       |
| Port 80 dan 443 dibuka di jaringan kampus                         | Tanyakan ke pengelola jaringan                                                    |
| Port 80 dan 443 belum dipakai program lain, misalnya Apache       | `sudo ss -ltnp '( sport = :80 or sport = :443 )'` hanya menampilkan baris judul   |
| Akses keluar ke GitHub, Docker Hub, npm, Alpine, dan Google Fonts | Tanyakan ke pengelola jaringan. Situs mengunduh dari sana hanya saat dibangun     |
| Dua orang yang bisa dihubungi jika situs mati                     | Catat nama dan nomornya di luar repositori                                        |

Tag rilis dibuat di komputer pengembang, dari `main` yang semua pemeriksaannya hijau di GitHub. Ganti `personal` jika nama remote-mu berbeda (lihat dengan `git remote`):

```sh
git switch main && git pull
npm run check:release      # harus menjawab "Tidak ada data contoh"
git tag -a v1.0.0 -m "Rilis pertama"
git push personal v1.0.0
```

## 2. Amankan server

Buka dua jendela SSH sebelum mulai. Jika salah satunya terkunci, jendela lain masih bisa membatalkan perubahan.

**Login hanya dengan kunci SSH (SEC-10).** Pastikan dulu kamu sudah bisa masuk dengan kunci, bukan kata sandi.

```sh
sudo tee /etc/ssh/sshd_config.d/00-situs.conf <<'EOF'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
EOF
sudo sshd -t && sudo systemctl reload ssh
sudo sshd -T | grep -E '^(passwordauthentication|permitrootlogin) '
```

Kedua baris terakhir harus berisi `no`. Coba masuk dari jendela ketiga sebelum menutup yang lama.

**Firewall (SEC-09).** Ganti `JARINGAN` dengan rentang IP kampus atau VPN, misalnya `10.0.0.0/8`. Jika rentangnya salah, kamu tidak bisa masuk lagi.

```sh
sudo apt install ufw
sudo ufw default deny incoming
sudo ufw allow from JARINGAN to any port 22 proto tcp
sudo ufw allow 80,443/tcp
sudo ufw enable
```

**Pembaruan keamanan otomatis (SEC-13).**

```sh
sudo apt install unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

## 3. Jalankan situs

Pasang Docker dengan [panduan resminya](https://docs.docker.com/engine/install/), lalu:

```sh
sudo git clone https://github.com/aqmalazza/HIMATIF_2026-2027.git /srv/himatif
cd /srv/himatif
sudo git checkout v1.0.0
sudo cp deploy/.env.example deploy/.env
sudo nano deploy/.env      # isi APP_URL=https://ALAMAT
sudo docker compose -f deploy/docker-compose.yml up --build --detach --wait
curl http://127.0.0.1:3000/api/health
```

Perintah terakhir harus menjawab `{"status":"ok"}`. Jika kontainer dinyatakan `unhealthy`, periksa dulu `deploy/.env`: alamatnya harus diawali `https://`. Penyebab lain tertulis di log (bagian 7).

Situs belum bisa dibuka dari luar sampai Nginx siap.

## 4. Pasang HTTPS

Nginx membaca sertifikat dari `/etc/ssl/situs/`. Pilih salah satu.

**A. Sertifikat dari kampus.** Simpan sebagai `/etc/ssl/situs/fullchain.pem` dan `/etc/ssl/situs/privkey.pem`, lalu tanyakan siapa yang memperpanjangnya.

**B. Let's Encrypt, diperpanjang otomatis (SEC-11).** Jalankan sebelum memasang konfigurasi situs:

```sh
sudo apt install nginx certbot python3-certbot-nginx
sudo certbot certonly --nginx -d ALAMAT --deploy-hook "systemctl reload nginx"
sudo mkdir -p /etc/ssl/situs
sudo ln -s /etc/letsencrypt/live/ALAMAT/fullchain.pem /etc/ssl/situs/fullchain.pem
sudo ln -s /etc/letsencrypt/live/ALAMAT/privkey.pem /etc/ssl/situs/privkey.pem
sudo certbot renew --dry-run
```

## 5. Pasang Nginx

```sh
sudo apt install nginx
sudo cp /srv/himatif/deploy/nginx.conf /etc/nginx/conf.d/situs.conf
sudo sed -i 's/contoh.kampus.ac.id/ALAMAT/' /etc/nginx/conf.d/situs.conf
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

Simpan log selama 30 hari. Baris yang tampil harus berisi `rotate 30`:

```sh
sudo sed -i -E 's/rotate [0-9]+/rotate 30/' /etc/logrotate.d/nginx
grep rotate /etc/logrotate.d/nginx
```

## 6. Periksa hasilnya

| Pemeriksaan            | Cara                                                                                                                     | Hasil yang harus dicapai                      |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------- |
| Situs terbuka          | Buka `https://ALAMAT` di Chrome Android dan Safari iPhone                                                                | Rapi, tanpa peringatan keamanan               |
| Hanya menerima GET     | `curl -s -o /dev/null -w '%{http_code}\n' -X POST https://ALAMAT/`                                                       | `405`                                         |
| Gambar dari situs lain | `curl -s -o /dev/null -w '%{http_code}\n' 'https://ALAMAT/_next/image?url=https%3A%2F%2Fexample.com%2Fa.png&w=640&q=75'` | `400`                                         |
| HTTPS                  | [SSL Labs](https://www.ssllabs.com/ssltest/)                                                                             | A atau lebih baik                             |
| Header keamanan        | [Mozilla HTTP Observatory](https://developer.mozilla.org/en-US/observatory)                                              | A atau lebih baik                             |
| Port terbuka           | `nmap -Pn ALAMAT` dari jaringan di luar kampus                                                                           | Hanya 80 dan 443                              |
| Konsol browser         | Tekan F12, buka tab Console, lalu muat ulang                                                                             | Tidak ada pelanggaran Content Security Policy |
| Alamat situs           | Buka `https://ALAMAT/sitemap.xml`                                                                                        | Berisi `ALAMAT`, bukan `localhost`            |

Sehari kemudian, jika HTTPS tetap stabil, naikkan HSTS dari 300 detik menjadi satu tahun:

```sh
sudo sed -i 's/max-age=300/max-age=31536000/' /etc/nginx/conf.d/situs.conf
sudo nginx -t && sudo systemctl reload nginx
```

## 7. Pantau

- Pasang pemantau di luar server ini, misalnya UptimeRobot, untuk membuka `https://ALAMAT/api/health` setiap 5 menit. Pemberitahuannya dikirim ke dua orang.
- Lihat log situs dengan `sudo docker compose -f /srv/himatif/deploy/docker-compose.yml logs --tail 50`.
- Sebulan sekali, perbarui Next.js dan image dasar di komputer pengembang, lalu rilis tag baru (VER-03). Image dasar diperbarui dengan mengganti digest di `Dockerfile` dengan yang tertulis di halaman [`node:26-alpine`](https://hub.docker.com/_/node/tags?name=26-alpine) di Docker Hub.
- Simpan salinan folder `bahan/` di tempat lain, misalnya Google Drive himpunan. Isinya tidak ikut ke repositori, jadi hanya ada di komputer pengembang.

## 8. Perbarui atau kembali ke versi lama

Keduanya memakai perintah yang sama, cukup ganti tag-nya. Situs mati beberapa detik saat kontainer diganti.

```sh
cd /srv/himatif
sudo git fetch --tags
sudo git checkout v1.0.1
sudo docker compose -f deploy/docker-compose.yml up --build --detach --wait
```

## 9. Jika situs diduga dibobol

Simpan log dulu, lalu matikan situs. Urutannya penting, karena `down` ikut menghapus log kontainer.

```sh
mkdir ~/log-kejadian
sudo cp -a /var/log/nginx ~/log-kejadian/
sudo journalctl --since '30 days ago' >~/log-kejadian/sistem.txt
sudo docker compose -f /srv/himatif/deploy/docker-compose.yml logs --timestamps >~/log-kejadian/situs.txt
sudo docker compose -f /srv/himatif/deploy/docker-compose.yml down
```

Setelah itu:

1. Hubungi pengelola server kampus.
2. Ganti semua kata sandi, kunci SSH, dan token.
3. Bangun ulang dari tag Git yang dipercaya, di server yang bersih.
4. Cari dan tutup penyebabnya, lalu buka kembali situsnya.

## 10. Dashboard

Halaman `/asup` dan `/dashboard` sudah ada di dalam kode, tetapi belum bisa dipakai di server: Nginx masih menolak pengiriman form, dan layanan databasenya belum ada. Keduanya ditambahkan di Tahap 5, beserta panduan cadangan dan pemulihannya (`docs/PRD-ADMIN.md` bagian 11).

Sampai saat itu, jangan melonggarkan `nginx.conf` sendiri. Halaman loginnya bisa dibuka, tetapi tidak ada yang bisa masuk.

**Database di server dimulai kosong.** Pemilik produk meminta semua data percobaan dihapus sebelum rilis (`ADM-14`), jadi jangan menyalin folder `.data/` atau isi database dari komputer pengembang.
