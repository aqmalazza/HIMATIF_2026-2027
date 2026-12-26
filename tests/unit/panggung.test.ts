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
    expect(at(opened, 0.6)).toBe(1)
    expect(at(opened, 1.8)).toBe(1)
    expect(at(opened, 2.7)).toBe(0)
  })
})

describe('LP-02 tahan klik', () => {
  test('meledak setelah tenaga penuh, lalu pulih setelah dilepas', () => {
    const events: boolean[] = []
    const hold = createHold((blasting) => events.push(blasting))
    hold.press()
    run(HOLD.charge * 0.8, hold.step)
    expect(events).toEqual([])
    expect(hold.step(0).charge).toBeGreaterThan(0.7)

    run(HOLD.charge, hold.step)
    expect(events).toEqual([true])
    expect(hold.step(0).blast).toBeGreaterThan(0.9)

    hold.release()
    run(2, hold.step)
    expect(events).toEqual([true, false])
    // Tepat nol, karena rangka garisnya hanya berhenti digambar jika logonya benar-benar utuh.
    expect(hold.step(0)).toEqual({ charge: 0, blast: 0 })
  })

  test('klik sebentar tidak meledakkan logo', () => {
    const events: boolean[] = []
    const hold = createHold((blasting) => events.push(blasting))
    hold.press()
    run(0.2, hold.step)
    hold.release()
    run(3, hold.step)
    expect(events).toEqual([])
    expect(hold.step(0).charge).toBeLessThan(0.01)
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
