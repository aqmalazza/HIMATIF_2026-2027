import type { Phase } from './engine'

const BAR = 16
const commands: Record<Phase, string> = {
  bongkar: './bongkar.sh himatif.svg kabinet.svg',
  pasang: './pasang.sh himatif.svg kabinet.svg',
  utuh: './pasang.sh himatif.svg kabinet.svg',
}

/** Terminal semu di hero. Perintah dan persennya mengikuti kepingan logo yang sedang bergerak. */
export function startTerminal(pieces: number) {
  const command = document.querySelector('[data-perintah]')
  const output = document.querySelector('[data-keluaran]')
  let timer: ReturnType<typeof setTimeout>

  function write(target: Element | null, text: string) {
    if (target && target.textContent !== text) target.textContent = text
  }

  function type(text: string, length = 0) {
    write(command, text.slice(0, length))
    if (length < text.length) timer = setTimeout(type, 38, text, length + 1)
  }

  return {
    onPhase(phase: Phase) {
      if (command?.textContent === commands[phase]) return
      clearTimeout(timer)
      type(commands[phase])
    },
    onProgress(assembled: number) {
      const done = Math.round(assembled * BAR)
      const count = String(Math.round(assembled * pieces)).padStart(2)
      write(output, `[${'#'.repeat(done).padEnd(BAR, '.')}] ${count}/${pieces} keping`)
    },
  }
}
