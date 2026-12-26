import type { CSSProperties } from 'react'
import { RisingTitle } from '@/components/motion/rising-title'
import { ImageBox } from '@/components/ui/image-box'
import type { Program } from '@/server/content'
import { formatMonth, numberWord, twoDigits } from '../format'

const statuses = {
  ONGOING: { label: 'Berjalan', dot: 'bg-cyan' },
  PLANNED: { label: 'Akan datang', dot: 'border border-teks-lembut' },
  DONE: { label: 'Selesai', dot: 'bg-teks' },
  CANCELLED: { label: 'Dibatalkan', dot: 'bg-garis' },
} satisfies Record<Program['status'], { label: string; dot: string }>

/**
 * Semua program kerja di satu jalur mendatar yang bergeser saat halaman digulir. Panjang gulirnya
 * mengikuti jumlah programnya, dan di ujungnya section Kegiatan masuk dari kanan. Tanpa JavaScript dan pada gerakan minimal menjadi kisi biasa. Letaknya
 * diatur di programs.css, geraknya di programs-animation.ts.
 */
export function Programs({ programs }: { programs: Program[] }) {
  const counts = Object.entries(statuses).flatMap(([status, { label }]) => {
    const count = programs.filter((program) => program.status === status).length
    return count ? [{ label, count }] : []
  })

  return (
    <section
      id="program-kerja"
      aria-labelledby="judul-program-kerja"
      className="bidang program"
      style={{ '--jumlah': programs.length } as CSSProperties}
    >
      <div data-layar className="program-layar">
        <div data-jalur className="program-jalur">
          <div className="program-pembuka">
            <RisingTitle id="judul-program-kerja" text="Program kerja" />
            <dl className="program-rekap">
              {counts.map(({ label, count }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{twoDigits(count)}</dd>
                </div>
              ))}
            </dl>
          </div>

          <ul className="program-daftar">
            {programs.map((program, index) => (
              <li key={program.title} data-program className="program-kartu">
                <p className="program-nomor">
                  <span>{twoDigits(index + 1)}</span>
                  <span className="flex items-center gap-2">
                    <span className={`size-2 rounded-full ${statuses[program.status].dot}`} />
                    {statuses[program.status].label}
                  </span>
                </p>
                <ImageBox
                  src={program.image}
                  alt={program.imageAlt}
                  title={program.title}
                  order={index}
                  sizes="(min-width: 768px) 32vw, 80vw"
                  className="program-gambar"
                />
                <div data-teks className="program-teks">
                  <h3>{program.title}</h3>
                  <p>{program.summary}</p>
                  <p className="program-keterangan">
                    <span>{program.division}</span>
                    {program.startDate && (
                      <time dateTime={program.startDate}>{formatMonth(program.startDate)}</time>
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="program-penutup">
            <p>
              Itu {numberWord(programs.length)} program dalam satu periode. Lihat yang paling dekat
              waktunya.
            </p>
            <a href="#kegiatan">
              Kegiatan terdekat <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
