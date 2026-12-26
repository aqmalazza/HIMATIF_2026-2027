/** Satu jalur chip dari logo HIMATIF, ditulis dari chip menuju ujungnya. */
export type Lane = {
  path: string
  node: 'circle' | 'square' | 'triangle'
  x: number
  y: number
  r: number
  /** Di dalam bola lampu, atau di luarnya. */
  inside: boolean
}

/** Lebar gambar logonya, dipakai untuk mencerminkan sisi kiri ke kanan. */
const WIDTH = 1140

const mirror = (path: string) =>
  path.replaceAll(/([MH])([\d.]+)/g, (_, command: string, x: string) => {
    return command + (WIDTH - Number(x)).toFixed(1)
  })

const lane = (path: string, x: number, y: number, r: number, inside: boolean): Lane => ({
  path,
  node: 'circle',
  x,
  y,
  r,
  inside,
})

const left = [
  lane('M555.3 608V516.8H527.6V425.9H485V366.2', 485, 357.8, 8.4, true),
  lane('M555.3 608V516.8H500.1V483.1H472.8', 464.4, 483.1, 8.4, true),
  lane('M540.6 608V550.4H486.2', 477.8, 550.4, 8.4, true),
  lane('M533.9 728.4V870.5H379.5', 369.2, 870.5, 10.3, false),
  lane('M533.9 728.4V870.5H458.9V809.4H330.1V672.2', 330.1, 661.9, 10.3, false),
  lane('M533.9 728.4V870.5H458.9V809.4H429.9V723.8H371.8', 361.5, 723.8, 10.3, false),
]

export const lanes: Lane[] = [
  { ...lane('M570 608V452', 570, 441, 9, true), node: 'triangle' },
  ...left.flatMap((item, index): Lane[] => [
    item,
    {
      ...item,
      path: mirror(item.path),
      x: WIDTH - item.x,
      // Satu-satunya ujung berbentuk kotak di logonya, di kanan atas.
      node: index === 0 ? 'square' : 'circle',
    },
  ]),
]

/** Garis luar bola lampunya. */
export const bulb =
  'M570 255.891C684.427 255.891 770.976 351.633 770.976 462.535C770.976 512.992 750.483 561.517 726.703 604.753C710.136 634.876 689.62 666.085 675.562 696.98C666.487 716.927 662.501 728.574 659.439 750.446C654.631 784.792 594.986 790.17 570 790.17C545.013 790.17 485.369 784.792 480.56 750.446C477.498 728.574 473.512 716.927 464.437 696.98C450.379 666.085 429.864 634.876 413.296 604.753C389.516 561.517 369.023 512.992 369.023 462.535C369.023 351.633 455.572 255.891 570 255.891Z'

/** Kaki-kaki kecil di dalam chip. */
export const chipLegs =
  'M554.3 633.1V650.5H566M585.7 633.1V650.5H574M534.9 656.5H551.3M534.9 670.9H551.3M534.9 685.3H551.3M605.1 656.5H588.7M605.1 670.9H588.7M605.1 685.3H588.7M562.6 703.3V689.6M577.4 703.3V689.6'

/** Tinggi satu ubin bus di latar. Ujung atas dan bawahnya bertemu, jadi ulangannya tidak terlihat. */
export const TILE = 1000

/** Satu berkas jalur sejajar yang berbelok 45 derajat bersama-sama. */
function bundle(x: number, count: number, bends: [y: number, shift: number][]) {
  const gap = 13
  return Array.from({ length: count }, (_, index) => {
    const turns = bends.map(([y, shift]) => {
      // Belokannya dimundurkan sedikit demi sedikit supaya jarak antarjalur tetap sama.
      const at = y - Math.sign(shift) * index * gap * Math.tan(Math.PI / 8)
      return `V${at.toFixed(1)}l${shift} ${Math.abs(shift)}`
    })
    return `M${x + index * gap} 0${turns.join('')}V${TILE}`
  }).join('')
}

/** Bus data di kejauhan yang terus mengalir di latar kartu. */
export const background = [
  bundle(28, 6, [
    [150, 96],
    [560, -96],
  ]),
  bundle(236, 4, [
    [330, -58],
    [800, 58],
  ]),
  bundle(372, 8, [
    [90, 74],
    [430, -148],
    [760, 74],
  ]),
  bundle(610, 5, [
    [240, -64],
    [640, 64],
  ]),
  bundle(716, 6, [
    [420, -84],
    [860, 84],
  ]),
].join('')

/** Lubang kecil di antara jalur latar. */
export const vias = [
  ...[
    [64, 90],
    [180, 470],
    [262, 640],
    [330, 210],
    [470, 330],
    [560, 720],
  ],
  ...[
    [640, 120],
    [700, 560],
    [760, 300],
    [120, 880],
    [420, 930],
    [590, 420],
  ],
] as [number, number][]
