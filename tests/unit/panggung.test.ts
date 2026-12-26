import { describe, expect, test } from 'vitest'
import { HOLD, OPENING } from '@/features/landing/logo-stage/config'
import { createHold } from '@/features/landing/logo-stage/hold'
import { buildMesh } from '@/features/landing/logo-stage/mesh/build-mesh'
import { createQuality } from '@/features/landing/logo-stage/quality'
import { spreadTarget } from '@/features/landing/logo-stage/timeline'

const opened = OPENING.float + OPENING.assemble
/** Menjalankan `step` selama `seconds` dengan laju 60 frame per detik. */
const run = (seconds: number, step: (seconds: number) => unknown) => {
  for (let i = 0; i < seconds * 60; i++) step(1 / 60)
}

describe('LP-02 waktu bongkar pasang logo', () => {
  test('melayang dulu, terpasang, terbongkar saat digulir, lalu terpasang di teks berjalan', () => {
    const at = (seconds: number, page: number) => spreadTarget({ seconds, page, end: 3 })
    expect(at(0, 0)).toBe(1)
    expect(at(opened, 0)).toBe(0)
    expect(at(opened, 0.3)).toBeGreaterThan(0)
    // Terbongkarnya pelan: di setengah layar pertama belum sampai separuh jalan.
    expect(at(opened, 0.5)).toBeLessThan(0.5)
    expect(at(opened, 1.2)).toBe(1)
    expect(at(opened, 1.8)).toBe(1)
    // Pecahannya masih beterbangan saat teksnya masuk layar, dan utuh saat teksnya di tengah.
    expect(at(opened, 2.5)).toBeGreaterThan(0.5)
    expect(at(opened, 3.1)).toBe(0)
  })
})

describe('LP-02 tahan klik', () => {
  test('meledak setelah tenaga penuh, terus melayang, lalu pulih setelah dilepas', () => {
    const hold = createHold()
    hold.press()
    run(HOLD.charge * 0.8, hold.step)
    expect(hold.step(0)).toMatchObject({ blasting: false, drift: 0 })
    expect(hold.step(0).charge).toBeGreaterThan(0.7)

    run(HOLD.charge, hold.step)
    expect(hold.step(0).blasting).toBe(true)
    expect(hold.step(0).blast).toBeGreaterThan(0.9)
    expect(hold.step(0).drift).toBeGreaterThan(0.5)

    hold.release()
    run(3, hold.step)
    // Tepat nol, karena rangka garisnya hanya berhenti digambar jika logonya benar-benar utuh.
    expect(hold.step(0)).toEqual({ blasting: false, charge: 0, blast: 0, drift: 0 })
  })

  test('klik sebentar tidak meledakkan logo', () => {
    const hold = createHold()
    hold.press()
    run(0.2, hold.step)
    hold.release()
    run(3, hold.step)
    expect(hold.step(0)).toEqual({ blasting: false, charge: 0, blast: 0, drift: 0 })
  })
})

describe('LP-02 elemen logo', () => {
  const steps = buildMesh()
  let step = steps.next()
  while (!step.done) step = steps.next()
  const mesh = step.value

  test('semua titik sah dan setiap segitiga menunjuk titik yang ada', () => {
    const count = mesh.positions.length / 3
    expect(mesh.positions.every(Number.isFinite)).toBe(true)
    expect(mesh.table.every(Number.isFinite)).toBe(true)
    expect(mesh.owners).toHaveLength(count)
    expect(mesh.triangles.every((corner) => corner < count)).toBe(true)
    expect(mesh.owners.every((owner) => owner < mesh.shardCount)).toBe(true)
  })

  test('logo terurai menurut elemennya, bukan menjadi ribuan serpihan', () => {
    expect(mesh.shardCount).toBeGreaterThan(100)
    expect(mesh.shardCount).toBeLessThan(250)
    // Titik tiap kepingan dihitung dari tengahnya, jadi yang terjauh adalah setengah ukurannya.
    const sizes = new Array<number>(mesh.shardCount).fill(0)
    mesh.owners.forEach((owner, i) => {
      const [x, y] = [mesh.positions[i * 3]!, mesh.positions[i * 3 + 1]!]
      sizes[owner] = Math.max(sizes[owner]!, Math.abs(x) * 2, Math.abs(y) * 2)
    })
    // Pin cip tetap menjadi elemen kecil, dan bohlamnya tetap satu elemen utuh. Lebar logonya 1.140.
    expect(sizes.filter((size) => size < 20).length).toBeGreaterThan(15)
    expect(Math.max(...sizes)).toBeGreaterThan(400)
  })
})

describe('LP-02 logo yang terbongkar', () => {
  const steps = buildMesh()
  let step = steps.next()
  while (!step.done) step = steps.next()
  const { table, frame, frameTints, shardCount } = step.value

  test('elemennya tidak pergi lebih jauh dari setengah lebar logo', () => {
    const away = Array.from({ length: shardCount }, (_, i) =>
      Math.hypot(table[i * 16 + 4]!, table[i * 16 + 5]!),
    )
    expect(Math.max(...away)).toBeLessThan(1140 / 2)
    expect(Math.min(...away)).toBeGreaterThan(50)
  })

  test('kerangkanya lengkap: cincin, tulisan, jalur, bohlam, chip, dan logo kabinet', () => {
    const points = Array.from({ length: frame.length / 4 }, (_, i) => {
      const [x, y, z, logo] = frame.slice(i * 4, i * 4 + 4) as unknown as number[]
      return { away: Math.hypot(x!, y!), y: y!, z: z!, logo: logo! }
    })
    expect(frameTints).toHaveLength(frame.length)
    const himatif = points.filter(({ logo }) => logo === 0)
    const count = (matches: (point: (typeof points)[0]) => boolean) =>
      himatif.filter(matches).length
    expect(count(({ away }) => away > 560)).toBeGreaterThan(90)
    // Tulisan melingkar berada di antara cincin dan piringan tengah.
    expect(count(({ away }) => away > 350 && away < 530)).toBeGreaterThan(1000)
    expect(count(({ away, z }) => away < 340 && z < 25)).toBeGreaterThan(100)
    expect(count(({ z }) => z > 60 && z < 80)).toBeGreaterThan(100)
    expect(count(({ z }) => z > 85)).toBeGreaterThan(100)
    expect(points.length - himatif.length).toBeGreaterThan(100)
  })
})

describe('kelancaran di perangkat lambat', () => {
  test('ketajaman turun bertahap, lalu lajunya dibagi dua', () => {
    const quality = createQuality(() => {})
    for (let i = 0; i < 16; i++) quality.record(40)
    expect(quality.scale).toBe(0.75)
    for (let i = 0; i < 48; i++) quality.record(40)
    expect(quality.halfRate).toBe(true)
    expect([quality.skips(), quality.skips()]).toEqual([true, false])
  })

  test('ketajaman kembali jika lambatnya hanya sebentar', () => {
    const quality = createQuality(() => {})
    for (let i = 0; i < 16; i++) quality.record(40)
    for (let i = 0; i < 16 * 12; i++) quality.record(16)
    expect(quality.scale).toBe(1)
    expect(quality.halfRate).toBe(false)
  })
})
