import type { CSSProperties } from 'react'
import { serviceLog, stageLog, type LogEntry } from './log-entries'

/** Detik sejak program dibuka: maju beberapa milidetik tiap baris, sama di setiap pemuatan. */
function timestamp(index: number) {
  const milliseconds = 12 + index * 173 + ((index * index * 29) % 97)
  return (milliseconds / 1000).toFixed(3)
}

function Line({ entry: [level, module, message], index }: { entry: LogEntry; index: number }) {
  return (
    <p data-hempas>
      {timestamp(index)} <b data-tingkat={level}>{level.padEnd(5)}</b> {`${module}: ${message}`}
    </p>
  )
}

function Stream({ side, entries }: { side: 'kiri' | 'kanan'; entries: LogEntry[] }) {
  return (
    <div aria-hidden="true" data-getar className={`log log-${side}`}>
      <div className="log-isi" style={{ '--baris': entries.length } as CSSProperties}>
        {/* Tiga salinan yang sama, supaya putarannya tidak terlihat bersambung. */}
        {[0, 1, 2].map((copy) => (
          <div key={copy}>
            {entries.map((entry, index) => (
              <Line key={index} entry={entry} index={index} />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

/** Log semu di kiri dan kanan hero, di belakang kedua logo. Geraknya hanya CSS (log-stream.css). */
export function LogStream() {
  return (
    <>
      <Stream side="kiri" entries={stageLog} />
      <Stream side="kanan" entries={serviceLog} />
    </>
  )
}
