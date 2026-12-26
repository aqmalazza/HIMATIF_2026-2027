import { allPermissions, featureOf, type Permission } from '@/server/auth/permissions'

type Template = { name: string; description: string; permissions: Permission[] }

const allOf = (feature: string) => allPermissions.filter((name) => featureOf(name) === feature)

/** Contoh peran yang sering dibutuhkan (PRN-05). Isinya masih bisa diubah sebelum disimpan. */
export const templates: Template[] = [
  {
    name: 'Penulis berita',
    description: 'Menulis berita, lalu mengajukannya untuk ditinjau.',
    permissions: ['posts.view', 'posts.write'],
  },
  {
    name: 'Notulis',
    description: 'Menulis dan memfinalkan notulensi rapat.',
    // Peserta rapat dipilih dari daftar anggota.
    permissions: ['meetings.view', 'meetings.write', 'meetings.publish', 'members.view'],
  },
  {
    name: 'Pengelola anggota',
    description: 'Mengurus data anggota, termasuk NIM dan kontaknya.',
    permissions: allOf('members'),
  },
  {
    name: 'Pengelola inventaris',
    description: 'Mengurus barang dan peminjamannya.',
    permissions: [...allOf('inventory'), 'members.view'],
  },
  {
    name: 'Hanya melihat',
    description: 'Membuka semua fitur tanpa bisa mengubah isinya.',
    // Jejak audit memuat alamat dan perangkat orang lain, jadi tidak ikut dicentang.
    permissions: allPermissions.filter((name) => /^(?!audit).+\.view$/.test(name)),
  },
]
