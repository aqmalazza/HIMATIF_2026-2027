import type { CSSProperties } from 'react'
import { RisingTitle } from '@/components/motion/rising-title'
import type { Vision as VisionData } from '@/server/content'
import { numberWord, twoDigits } from '../format'
import { VisionIcon } from './vision-icon'

/**
 * Visi dan misi. Teksnya digulir di kanan, sementara benda di kiri berubah bentuk lewat petak-petak
 * kasar sebelum langkah berikutnya terbaca. Bendanya digambar vision-stage.ts dan hanya hiasan, jadi
 * tanpa kartu grafis yang tampil adalah lambang garisnya. Geraknya di vision-animation.ts.
 */
export function Vision({ vision: { vision, missions } }: { vision: VisionData }) {
  const title = `Satu visi, ${numberWord(missions.length)} misi`
  const steps = [
    { label: 'Visi', file: 'visi', heading: 'Visi', text: vision },
    ...missions.map(({ keyword, text }, index) => ({
      label: `Misi ${twoDigits(index + 1)} / ${twoDigits(missions.length)}`,
      file: `misi-${twoDigits(index + 1)}`,
      heading: keyword,
      text,
    })),
  ]

  return (
    <section id="visi-misi" aria-labelledby="judul-visi-misi" className="bidang visi">
      <RisingTitle id="judul-visi-misi" text={title} className="wadah" />
      <div className="visi-susunan wadah">
        <div
          aria-hidden="true"
          data-panel
          className="visi-panel"
          style={{ '--jumlah': steps.length } as CSSProperties}
        >
          <p className="visi-label">
            <span>
              {steps.map(({ label }) => (
                <span key={label}>{label}</span>
              ))}
            </span>
          </p>
          <div className="visi-bingkai">
            {steps.map(({ label }, index) => (
              <VisionIcon key={label} step={index} className="visi-lambang" />
            ))}
            <canvas data-benda data-jumlah={steps.length} />
          </div>
          <div className="visi-maju">
            {steps.map(({ label }, index) => (
              <i key={label} style={{ '--ke': index } as CSSProperties} />
            ))}
          </div>
        </div>
        <div className="visi-langkah">
          {steps.map(({ file, heading, text }, index) => (
            <article key={file} data-langkah>
              <div className="visi-isi">
                <p className="visi-berkas">
                  <VisionIcon step={index} className="size-7" />
                  <span aria-hidden="true">$ cat {file}.md</span>
                </p>
                <h3>
                  {index > 0 && <span className="sr-only">Misi {index}: </span>}
                  {heading}
                </h3>
                <p>
                  <span data-baca className="teks-menyala">
                    {text}
                  </span>
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
