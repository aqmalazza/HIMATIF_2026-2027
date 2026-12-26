import type { ReactNode } from 'react'
import type { Landing } from '@/server/content'

export type Preview = Landing['services'][number]['preview']

const lines = (count: number) => Array.from({ length: count }, (_, index) => <i key={index} />)

/** Isi tiap pratinjau: bentuk sederhana dari layar layanannya, tanpa data apa pun. */
const previews = {
  aspirasi: (
    <>
      <span className="balon">{lines(3)}</span>
      <span className="kirim">
        <span className="sakelar" />
        Tanpa nama
        <b>↑</b>
      </span>
    </>
  ),
  materi: (
    <>
      <span className="cari">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
          <path d="M7 2a5 5 0 1 1 0 10A5 5 0 0 1 7 2ZM10.7 10.7 14 14" />
        </svg>
        <i />
      </span>
      <span className="berkas">
        {Array.from({ length: 4 }, (_, index) => (
          <span key={index}>
            <b />
            {lines(2)}
          </span>
        ))}
      </span>
    </>
  ),
  surat: (
    <>
      <span className="kertas">
        {lines(6)}
        <b>✓</b>
      </span>
      <span className="proses">{lines(3)}</span>
    </>
  ),
  peluang: (
    <>
      {['Lomba', 'Beasiswa', 'Magang'].map((kind) => (
        <span key={kind} className="kabar">
          <b />
          {kind}
          {lines(2)}
        </span>
      ))}
    </>
  ),
} satisfies Record<Preview, ReactNode>

/** Pratinjau kecil yang memperagakan cara kerja satu layanan. Hanya hiasan. */
export function ServicePreview({ kind }: { kind: Preview }) {
  return (
    <div aria-hidden="true" data-pratinjau={kind} className="layanan-pratinjau">
      {previews[kind]}
    </div>
  )
}
