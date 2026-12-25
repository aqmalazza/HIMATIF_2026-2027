/** `muat` sedang disiapkan, `tunggu` tertahan karena kartu grafis belum bisa dipakai. */
type StageState = 'muat' | 'tunggu' | 'hidup'

/** Menampilkan kemajuan persiapan. Gayanya di logo-stage.css, membaca data-panggung dan --muat. */
export function createLoading(stage: HTMLElement) {
  const { dataset } = document.documentElement
  const set = (state: StageState) => (dataset.panggung = state)
  return {
    progress(value: number) {
      set('muat')
      stage.style.setProperty('--muat', value.toFixed(2))
    },
    /** Tetap di status memuat sampai kartu grafisnya bisa dipakai. */
    hold: () => set('tunggu'),
    done: () => set('hidup'),
    clear() {
      delete dataset.panggung
      stage.style.removeProperty('--muat')
    },
  }
}
