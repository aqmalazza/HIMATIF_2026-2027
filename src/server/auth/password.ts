import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

export const PASSWORD_MIN = 15
export const PASSWORD_MAX = 128

/** Setelan scrypt yang setara saran OWASP. Satu kali hitung memakai sekitar 32 MB memori. */
const COST = { power: 15, r: 8, p: 3 }
const KEY_LENGTH = 32

function derive(password: string, salt: Buffer, { power, r, p }: typeof COST) {
  const N = 2 ** power
  return new Promise<Buffer>((resolve, reject) => {
    // Huruf yang sama bisa ditulis dengan dua cara di perangkat berbeda, jadi disamakan dulu.
    const text = password.normalize('NFKC')
    scrypt(text, salt, KEY_LENGTH, { N, r, p, maxmem: 256 * N * r }, (error, key) =>
      error ? reject(error) : resolve(key),
    )
  })
}

/** Setelannya ikut disimpan, jadi kata sandi lama tetap terbaca setelah setelannya dinaikkan. */
export async function hashPassword(password: string) {
  const salt = randomBytes(16)
  const key = await derive(password, salt, COST)
  const parts = [COST.power, COST.r, COST.p, salt.toString('base64url'), key.toString('base64url')]
  return `scrypt$${parts.join('$')}`
}

export async function verifyPassword(password: string, hash: string) {
  const [kind, power, r, p, salt = '', key = ''] = hash.split('$')
  if (kind !== 'scrypt') return false
  const expected = Buffer.from(key, 'base64url')
  const actual = await derive(password, Buffer.from(salt, 'base64url'), {
    power: Number(power),
    r: Number(r),
    p: Number(p),
  })
  return expected.length === actual.length && timingSafeEqual(expected, actual)
}

/** Kata yang paling dulu dicoba orang untuk situs ini. */
const COMMON_WORDS = [
  ...['password', 'passw0rd', 'katasandi', 'sandi', 'rahasia', 'admin', 'administrator', 'login'],
  ...['himatif', 'uninus', 'himpunan', 'mahasiswa', 'teknik', 'informatika', 'kabinet', 'staging'],
  ...['ketua', 'pengurus', 'dashboard', 'kampus', 'universitas', 'nusantara', 'bandung'],
  ...['indonesia', 'merdeka', 'bismillah', 'sayang', 'cinta', 'iloveyou', 'welcome', 'letmein'],
]
const SEQUENCES = [
  ...['abcdefghijklmnopqrstuvwxyz', '01234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'],
  ...['1qaz2wsx3edc4rfv5tgb', 'qazwsxedcrfvtgb'],
].flatMap((sequence) => [sequence, [...sequence].reverse().join('')])
/** Sisa huruf paling sedikit setelah semua yang mudah ditebak dibuang. */
const MIN_UNEXPECTED = 8

/** Membuang potongan urutan papan ketik atau angka yang panjangnya empat huruf atau lebih. */
function withoutSequences(text: string) {
  let rest = ''
  for (let start = 0; start < text.length;) {
    let end = start + 1
    while (
      end < text.length &&
      SEQUENCES.some((sequence) => sequence.includes(text.slice(start, end + 1)))
    ) {
      end++
    }
    if (end - start < 4) rest += text.slice(start, end)
    start = end
  }
  return rest
}

function isEasyToGuess(password: string, known: string[]) {
  const plain = (text: string) => text.toLowerCase().replaceAll(/[^\p{L}\p{N}]/gu, '')
  const words = [...COMMON_WORDS, ...known.flatMap((text) => text.split(/[^\p{L}\p{N}]+/u))]
    .map(plain)
    .filter((word) => word.length > 2)
    .sort((a, b) => b.length - a.length)
  let rest = plain(password)
  for (const word of words) rest = rest.replaceAll(word, '')
  // Potongan yang diulang, misalnya "kudakudakudakuda", dihitung satu kali.
  rest = withoutSequences(rest).replaceAll(/(.+?)\1+/gu, '$1')
  return rest.length < MIN_UNEXPECTED
}

/**
 * Alasan sebuah kata sandi baru ditolak, atau null jika boleh dipakai (MSK-04). `known` berisi nama
 * dan email pemiliknya.
 */
export function passwordProblem(password: string, known: string[] = []) {
  const length = [...password].length
  if (length < PASSWORD_MIN) {
    return `Kata sandi paling sedikit ${PASSWORD_MIN} karakter. Kalimat pendek lebih mudah diingat.`
  }
  if (length > PASSWORD_MAX) return `Kata sandi paling banyak ${PASSWORD_MAX} karakter.`
  if (isEasyToGuess(password, known)) {
    return 'Kata sandi ini mudah ditebak. Gabungkan beberapa kata yang tidak berhubungan.'
  }
  return null
}
