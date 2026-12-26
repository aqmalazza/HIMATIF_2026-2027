import { describe, expect, it } from 'vitest'
import { seedOf } from '@/components/ui/cover'
import {
  arrival,
  facesUs,
  flightAt,
  openness,
  pathAt,
  sliceTransform,
  travelled,
  uprightOf,
  wrapped,
} from '@/features/landing/posts/ribbon'

const shape = { radius: 400, slope: 0.24, rise: 0.05 }
const eye = 850

describe('LP-10 pita berita', () => {
  it('cincinnya tertutup selama belum digulir, lalu separuh belakangnya terurai ke kanan atas', () => {
    expect([openness(0), travelled(0)]).toEqual([0, 0])
    const [start, end] = [pathAt(0, 0, shape), pathAt(Math.PI * 2, 0, shape)]
    end.forEach((part, axis) => expect(part).toBeCloseTo(start[axis]!))

    expect(openness(0.5)).toBe(1)
    const [x, y] = pathAt(Math.PI * 2.2, 1, shape)
    expect(x).toBeGreaterThan(shape.radius)
    expect(y).toBeLessThan(-shape.radius / 2)
  })

  it('pitanya tidak terputus di tempat berbelok dan di tempat lepas dari lingkaran', () => {
    for (const angle of [Math.PI, Math.PI * 1.56]) {
      const [before, after] = [pathAt(angle - 1e-5, 1, shape), pathAt(angle + 1e-5, 1, shape)]
      after.forEach((part, axis) => expect(part).toBeCloseTo(before[axis]!, 1))
    }
  })

  it('di depan menghadap pengunjung, di belakang tidak', () => {
    const at = (angle: number) => [pathAt(angle, 0, shape), pathAt(angle + 0.1, 0, shape)] as const
    expect(facesUs(...at(Math.PI / 2), eye)).toBe(true)
    expect(facesUs(...at(Math.PI * 1.5), eye)).toBe(false)
  })

  it('irisan yang bersebelahan selalu bertemu di sisi yang sama', () => {
    const points = [0, 1, 2].map((step) => pathAt(1.2 + step * 0.1, 0, shape))
    const up = uprightOf(points)
    const size = { width: 40, height: 160, eye, up }
    const [first, second] = [0, 1].map((at) =>
      sliceTransform(points[at]!, points[at + 1]!, size)
        .match(/matrix3d\((.*)\)/)![1]!
        .split(',')
        .map(Number),
    ) as [number[], number[]]
    // Sudut kanan atas irisan pertama adalah sudut kiri atas irisan kedua.
    for (const axis of [0, 1, 2])
      expect(first[axis]! * size.width + first[12 + axis]!).toBeCloseTo(second[12 + axis]!, 1)
  })

  it('putaran penuh dibuang supaya pitanya bisa berputar selamanya', () => {
    for (const angle of [0, 2, 9, -14, 100]) {
      expect(wrapped(angle)).toBeGreaterThanOrEqual(0)
      expect(wrapped(angle)).toBeLessThan(Math.PI * 2)
    }
  })

  it('kartu datang bergiliran, dan semuanya sudah tiba sebelum panggungnya selesai', () => {
    expect(arrival(0.2, 0)).toBe(0)
    expect(arrival(0.4, 0)).toBeGreaterThan(arrival(0.4, 1))
    expect(arrival(0.95, 5)).toBe(1)
  })

  it('kartu yang tiba tepat menempati petaknya, tanpa lengkungan', () => {
    const flight = { x: 300, y: -90, width: 340, height: 240, side: 1, from: -1 }
    const { points, up } = flightAt({ ...flight, stage: { width: 1366, height: 768 } }, 1, 4)
    const edges = [points[0]!, points[4]!].map((point) => point.map((part) => Math.round(part) + 0))
    expect(edges).toEqual([
      [130, -90, 0],
      [470, -90, 0],
    ])
    expect(up[1]).toBe(-1)
  })
})

it('sampul untuk judul yang sama selalu sama, dan judul lain berbeda', () => {
  expect(seedOf('Malam Keakraban')).toBe(seedOf('Malam Keakraban'))
  expect(seedOf('Malam Keakraban')).not.toBe(seedOf('Bakti Sosial'))
})
