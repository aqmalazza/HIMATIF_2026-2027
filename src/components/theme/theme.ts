import { glitchTo } from './glitch'

/**
 * Dijalankan sebelum halaman digambar supaya tema cerah tidak berkedip gelap dulu. Pilihannya
 * disimpan di browser pengunjung, bukan di cookie (SEC-08). Isinya sengaja tanpa tanda kutip dan
 * tanda kurung sudut, karena React mengubah tanda itu menjadi kode HTML. Bawaannya selalu gelap, apa
 * pun setelan perangkatnya. Tema cerah hanya dipakai jika pengunjung memilihnya sendiri.
 */
export const restoreTheme =
  'try{if(localStorage.getItem(`tema-situs`)===`cerah`)document.documentElement.dataset.tema=`cerah`}catch{}'

/** Menyamakan bilah alamat browser HP dengan warna latar halaman. */
export function matchBrowserBar() {
  const background = getComputedStyle(document.documentElement).getPropertyValue('--color-latar')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', background.trim())
}

function apply(light: boolean) {
  const root = document.documentElement
  if (light) root.dataset.tema = 'cerah'
  else delete root.dataset.tema
  matchBrowserBar()
  document.dispatchEvent(new Event('tema'))
}

export function toggleTheme() {
  // Temanya sedang berganti.
  if (document.querySelector('.gangguan')) return
  const light = document.documentElement.dataset.tema !== 'cerah'
  try {
    localStorage.setItem('tema-situs', light ? 'cerah' : 'malam')
  } catch {
    // Penyimpanan browser dimatikan: tema tetap berganti, hanya tidak diingat.
  }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (calm || !document.startViewTransition) apply(light)
  else void glitchTo(() => apply(light))
}
