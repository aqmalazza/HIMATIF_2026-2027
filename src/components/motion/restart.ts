/**
 * Dijalankan sebelum halaman digambar. Saat halaman dimuat ulang, browser biasanya kembali ke posisi
 * gulir terakhir, sehingga pembukaannya terlewat. Di sini halamannya selalu mulai lagi dari atas.
 * Tautan langsung ke satu section dan gerakan minimal tidak terpengaruh. Isinya tanpa tanda kutip,
 * tanda kurung sudut, dan tanda "dan", dengan alasan yang sama seperti di theme.ts.
 */
export const restartOnReload =
  'try{if(performance.getEntriesByType(`navigation`)[0].type===`reload`)if(!matchMedia(`(prefers-reduced-motion: reduce)`).matches){history.scrollRestoration=`manual`;if(location.hash)history.replaceState(null,``,location.pathname+location.search)}}catch{}'
