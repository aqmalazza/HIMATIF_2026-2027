const number = new Intl.NumberFormat('id-ID')

/** Contoh: "1.240". */
export const formatNumber = (value: number) => number.format(value)
