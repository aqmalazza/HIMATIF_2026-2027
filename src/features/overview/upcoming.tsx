import css from './upcoming.module.css'

// Fitur yang belum jadi, menurut tahap di docs/PRD-ADMIN.md. Barisnya dihapus saat fiturnya selesai.
const features = [
  {
    name: 'Peran dan akun pengurus',
    note: 'Membuat peran, membagi hak, dan membuat akun',
    phase: 2,
  },
  { name: 'Jejak audit', note: 'Siapa mengubah apa, dan kapan', phase: 2 },
  { name: 'Berita', note: 'Menulis, meninjau, menjadwalkan, dan menerbitkan', phase: 3 },
  { name: 'Program kerja', note: 'Langkah, penanggung jawab, dan kemajuannya', phase: 3 },
  { name: 'Kalender kegiatan', note: 'Kegiatan yang tampil di halaman utama', phase: 3 },
  { name: 'Anggota', note: 'Data anggota dan kepengurusan', phase: 4 },
  { name: 'Notulensi rapat', note: 'Kehadiran, catatan, keputusan, dan tugas', phase: 4 },
  { name: 'Inventaris barang', note: 'Barang, peminjaman, dan pengembalian', phase: 4 },
  { name: 'Database', note: 'Keadaan, cadangan, dan pemulihan', phase: 5 },
]

export const Upcoming = () => (
  <ul className={css.berikutnya}>
    {features.map(({ name, note, phase }) => (
      <li key={name}>
        <h3>{name}</h3>
        <p>{note}</p>
        <span>Tahap {phase}</span>
      </li>
    ))}
  </ul>
)
