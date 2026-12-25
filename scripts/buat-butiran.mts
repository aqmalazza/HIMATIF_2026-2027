/*
 * Membuat ubin butiran untuk latar. Jalankan ulang hanya jika butirannya ingin diubah:
 * node scripts/buat-butiran.mts
 */
import sharp from 'sharp'

const SIZE = 256
// Tingkat kepekatan sengaja sedikit, supaya berkasnya kecil.
const LEVELS = [0, 14, 30, 52]
let seed = 26
const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647

const pixels = Buffer.alloc(SIZE * SIZE * 4)
for (let i = 0; i < pixels.length; i += 4) {
  pixels.fill(next() < 0.5 ? 0 : 255, i, i + 3)
  pixels[i + 3] = LEVELS[Math.floor(next() ** 1.6 * LEVELS.length)]!
}
const target = 'src/components/background/butiran.png'
const { size } = await sharp(pixels, { raw: { width: SIZE, height: SIZE, channels: 4 } })
  .png({ palette: true, colours: 8, compressionLevel: 9 })
  .toFile(target)
console.log(`${target}: ${size} byte`)
