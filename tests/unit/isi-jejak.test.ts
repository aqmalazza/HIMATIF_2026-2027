import { describe, expect, it } from 'vitest'
import { describeChanges } from '@/features/audit/changes'
import { actionLabel } from '@/server/audit/actions'

describe('AUD-02 isi catatan yang bisa dibaca orang', () => {
  it('menulis nilai lama dan barunya', () => {
    expect(
      describeChanges({ role: 'Notulis', endsOn: null }, { role: 'Penulis', endsOn: '2027-06-30' }),
    ).toEqual([
      { label: 'Peran', from: 'Notulis', to: 'Penulis' },
      { label: 'Bertugas sampai', from: 'kosong', to: '30 Juni 2027' },
    ])
  })

  it('hak yang berubah ditulis yang dicabut dan yang ditambah saja', () => {
    expect(
      describeChanges(
        { permissions: ['posts.view', 'posts.write', 'meetings.view'] },
        { permissions: ['posts.view', 'events.view', 'members.contact'] },
      ),
    ).toEqual([
      { label: 'Hak dicabut', to: 'Berita (Tulis), Notulensi (Lihat)' },
      { label: 'Hak ditambah', to: 'Kalender kegiatan (Lihat), Anggota (Lihat NIM dan kontak)' },
    ])
  })

  it('melewati isian yang kosong saat datanya baru dibuat atau dihapus', () => {
    const values = { name: 'Notulis', description: '', permissions: ['meetings.view'] }
    const expected = [
      { label: 'Nama', to: 'Notulis' },
      { label: 'Hak', to: 'Notulensi (Lihat)' },
    ]
    expect(describeChanges(null, values)).toEqual(expected)
    expect(describeChanges(values, null)).toEqual(expected)
    expect(describeChanges(null, { twoFactorRemoved: false })).toEqual([])
    expect(describeChanges(null, null)).toEqual([])
  })

  it('nama yang tidak dikenal lagi tetap tampil apa adanya', () => {
    expect(describeChanges(null, { kolomLama: 'x' })).toEqual([{ label: 'kolomLama', to: 'x' }])
    expect(actionLabel('role.create')).toBe('Menambah peran')
    expect(actionLabel('fitur.lama')).toBe('fitur.lama')
  })
})
