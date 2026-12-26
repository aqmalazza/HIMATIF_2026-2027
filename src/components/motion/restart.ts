/**
 * Dijalankan sebelum halaman digambar. Saat halaman dimuat ulang, browser biasanya kembali ke posisi
 * gulir terakhir, sehingga pembukaannya terlewat. Di sini halamannya selalu mulai lagi dari atas.
 * Tautan langsung ke satu section, gerakan minimal, dan halaman lain tidak terpengaruh (AMN-09).
 * Isinya tanpa tanda kutip, tanda kurung sudut, dan tanda "dan", dengan alasan yang sama seperti di
 * theme.ts.
 */
export const restartOnReload =
  'try{if(location.pathname===`/`)if(performance.getEntriesByType(`navigation`)[0].type===`reload`)if(!matchMedia(`(prefers-reduced-motion: reduce)`).matches){history.scrollRestoration=`manual`;if(location.hash)history.replaceState(null,``,location.pathname+location.search)}}catch{}'
