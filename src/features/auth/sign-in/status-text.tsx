import type { Stage } from './sign-in-screen'
import css from './sign-in-screen.module.css'

type StatusTextProps = { stage: Stage; pending: boolean; waiting: string }

/** Kabar di bawah tombol. Selalu ada di halaman, supaya pembaca layar membacakan perubahannya. */
export function StatusText({ stage, pending, waiting }: StatusTextProps) {
  const opening = stage.view === 'open'
  const text = opening ? 'Berhasil. Membuka dashboard...' : pending ? waiting : stage.message
  return (
    <p role="status" data-salah={(!opening && !pending) || undefined} className={css.kabar}>
      {text}
    </p>
  )
}
