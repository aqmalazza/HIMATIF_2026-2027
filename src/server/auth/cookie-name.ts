/** Awalan __Host- membuat peramban menolak cookie ini tanpa HTTPS atau dari subdomain lain. */
export const SESSION_COOKIE_PREFIX = '__Host-himatif'
export const SESSION_COOKIE = `${SESSION_COOKIE_PREFIX}.session_token`
/** Penanda bahwa kata sandinya sudah benar dan tinggal menunggu kode dua langkah. */
export const CHALLENGE_COOKIE = `${SESSION_COOKIE_PREFIX}.two_factor`
