/** Menggabungkan nama kelas, dan melewati yang kosong. */
export const classes = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(' ')
