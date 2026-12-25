import type { CSSProperties } from 'react'

/*
 * Log semu di kiri dan kanan hero, di belakang kedua logo. Isinya hiasan, bukan catatan sungguhan,
 * jadi tidak dibacakan pembaca layar. Geraknya hanya CSS (src/styles/log.css).
 */
const streams = {
  kiri: `$ ssh tamu@himatif
[ OK ] sambungan aman
$ cd ~/himatif && ls
bahan  isi  logo  src
$ cat logo/himatif.svg | pecah
[ OK ] bohlam: 3 irisan
[ OK ] sirkuit: 4 jalur
[ OK ] cincin: 8 busur
$ ./rakit --bahan=enamel
rakit: mengukur tepi miring
rakit: memoles permukaan
rakit: memasang cahaya studio
[ OK ] himatif.svg menjadi 3D
$ ps aux | grep semangat
himatif  1  99.9  semangat --tanpa-henti
$ uptime
beban rata-rata: ringan
$ ping kampus
balasan dari kampus: seq=1
balasan dari kampus: seq=2
$ git status
di cabang himatif, pohon kerja bersih
$ make bangga
[ OK ] selesai tanpa peringatan`,
  kanan: `kernel: memuat modul kabinet
kernel: cahaya0 menyala
[ OK ] Started kabinet.service
[ OK ] Reached target Karya
$ sudo systemctl status kabinet
kabinet.service: active (running)
$ ./rakit logo/kabinet.svg
rakit: bilah 1, cyan ke biru
rakit: bilah 2, biru ke royal
rakit: bilah 3, cyan ke langit
[ OK ] tiga lapis inti terpasang
$ tail -f /var/log/kolaborasi
kolaborasi: menunggu ide baru
kolaborasi: ide diterima
kolaborasi: diskusi dimulai
$ npm run bangun
menyusun halaman ...
mengemas gaya ...
[ OK ] siap dibuka
$ curl -I https://himatif
HTTP/2 200
$ echo "halo, dunia"
halo, dunia
$ _`,
}

/** Penanda di awal baris diberi warna aksen. */
function Lines({ text }: { text: string }) {
  return text.split('\n').map((line, index) => {
    const [, mark, rest] = line.match(/^(\[ OK \]|\$|\w+:)?(.*)$/)!
    return (
      <p key={index}>
        {mark && <b>{mark}</b>}
        {rest}
      </p>
    )
  })
}

export function LogStream() {
  return Object.entries(streams).map(([side, text]) => (
    <div key={side} aria-hidden="true" className={`log log-${side}`}>
      <div className="log-isi" style={{ '--baris': text.split('\n').length } as CSSProperties}>
        {/* Tiga salinan yang sama, supaya putarannya tidak terlihat bersambung. */}
        {[0, 1, 2].map((copy) => (
          <div key={copy}>
            <Lines text={text} />
          </div>
        ))}
      </div>
    </div>
  ))
}
