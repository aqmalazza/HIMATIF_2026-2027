/** Jeda sebelum mencoba membuka kartu grafis lagi, dalam milidetik. */
const RETRY = 4000

/**
 * Membuka WebGL. Tanpa kartu grafis yang layak, WebGL dikerjakan prosesor dan seluruh halaman ikut
 * tersendat, jadi dianggap belum siap.
 */
function openContext(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', {
    failIfMajorPerformanceCaveat: true,
    powerPreference: 'high-performance',
  })
  if (!gl || gl.isContextLost()) return
  // Sebagian peramban tetap memberi WebGL buatan prosesor, jadi nama kartunya diperiksa juga.
  const names = gl.getExtension('WEBGL_debug_renderer_info')
  const card = String(gl.getParameter(names?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER))
  if (!/swiftshader|llvmpipe|softpipe|software|basic render/i.test(card)) return gl
  gl.getExtension('WEBGL_lose_context')?.loseContext()
}

/**
 * Menunggu sampai kartu grafis bisa dipakai. Dicoba lagi berkala, dan setiap kali pengunjung
 * kembali ke tab ini. `onWait` dipanggil setiap kali percobaannya gagal.
 */
export async function waitForContext(
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
  onWait: () => void,
) {
  while (!signal.aborted) {
    const gl = openContext(canvas)
    if (gl) return gl
    onWait()
    await new Promise((done) => {
      setTimeout(done, RETRY)
      document.addEventListener('visibilitychange', done, { once: true, signal })
    })
  }
}
