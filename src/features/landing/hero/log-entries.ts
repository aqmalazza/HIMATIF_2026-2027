export type Level = 'DEBUG' | 'INFO' | 'WARN'
/** Tingkat, modul, dan pesan. Pesannya bahasa Inggris, mengikuti kebiasaan log program. */
export type LogEntry = [level: Level, module: string, message: string]

/*
 * Isi log semu di latar hero. Hanya hiasan bertema animasi logo, bukan catatan sungguhan. Lebar
 * pesan sekitar 30 huruf supaya tidak terpotong di laptop.
 */
export const stageLog: LogEntry[] = [
  ['INFO', 'app', 'bootstrap() env=production'],
  ['DEBUG', 'app', 'hydrateRoot(document) ok'],
  ['DEBUG', 'theme', 'resolve() => "dark"'],
  ['INFO', 'stage', 'init({ logos: 2 })'],
  ['DEBUG', 'gl', 'getContext("webgl2") ok'],
  ['DEBUG', 'gl', 'compileShader(VERTEX) 3.1ms'],
  ['DEBUG', 'gl', 'compileShader(FRAGMENT) 4.8ms'],
  ['DEBUG', 'gl', 'linkProgram("shard") ok'],
  ['DEBUG', 'gl', 'linkProgram("dust") ok'],
  ['DEBUG', 'mesh', 'parse("himatif.svg") paths=11'],
  ['DEBUG', 'mesh', 'fracture({ cells: 1249 })'],
  ['DEBUG', 'mesh', 'extrude({ bevel: 1.2 })'],
  ['WARN', 'mesh', 'degenerate face skipped'],
  ['DEBUG', 'mesh', 'computeNormals() 12.4ms'],
  ['DEBUG', 'gl', 'bufferData(ARRAY_BUFFER)'],
  ['INFO', 'stage', 'ready in 412ms'],
  ['DEBUG', 'stage', 'assemble() t=0.00'],
  ['DEBUG', 'stage', 'assemble() t=0.50'],
  ['DEBUG', 'stage', 'assemble() t=1.00'],
  ['INFO', 'stage', 'state: IDLE'],
  ['DEBUG', 'input', 'addListener("pointerdown")'],
  ['INFO', 'input', 'hint: press and hold a logo'],
  ['DEBUG', 'loop', 'requestAnimationFrame(tick)'],
  ['DEBUG', 'loop', 'frame=128 dt=16.6ms'],
]

export const serviceLog: LogEntry[] = [
  ['DEBUG', 'mesh', 'parse("kabinet.svg") paths=3'],
  ['DEBUG', 'mesh', 'fracture({ cells: 316 })'],
  ['DEBUG', 'dust', 'spawn({ count: 5200 })'],
  ['INFO', 'http', 'GET / 200 18ms'],
  ['DEBUG', 'http', 'csp nonce attached'],
  ['DEBUG', 'content', 'loadJson("profile") ok'],
  ['DEBUG', 'content', 'schema.parse() ok'],
  ['DEBUG', 'scroll', 'lenis.raf(time)'],
  ['DEBUG', 'scroll', 'velocity=0.00'],
  ['INFO', 'stage', 'state: IDLE -> CHARGING'],
  ['DEBUG', 'stage', 'charge=0.25'],
  ['DEBUG', 'stage', 'charge=0.75'],
  ['WARN', 'stage', 'core unstable, charge=1.00'],
  ['INFO', 'stage', 'state: CHARGING -> BLAST'],
  ['DEBUG', 'dust', 'emit({ force: 6.5 })'],
  ['INFO', 'stage', 'state: BLAST -> IDLE'],
  ['DEBUG', 'loop', 'drawArrays(TRIANGLES)'],
  ['DEBUG', 'loop', 'drawArrays(POINTS)'],
  ['DEBUG', 'perf', 'fps=60 dropped=0'],
  ['DEBUG', 'perf', 'heap=stable gc=idle'],
  ['INFO', 'http', 'GET /api/health 200 2ms'],
  ['DEBUG', 'loop', 'await nextFrame()'],
]
