import type { ReactNode } from 'react'
import type { ActionState } from '@/server/action/state'
import css from './status-line.module.css'

/** Kabar di bawah form. Selalu ada di halaman, supaya pembaca layar membacakan perubahannya. */
export const StatusLine = ({ failed, children }: { failed?: boolean; children: ReactNode }) => (
  <p role="status" data-salah={failed || undefined} className={css.kabar}>
    {children}
  </p>
)

type ActionStatusProps = { state: ActionState<unknown>; pending: boolean; waiting?: string }

/** Kabar dari sebuah tindakan server. Kesalahan per isian ditulis di isiannya, bukan di sini. */
export function ActionStatus({ state, pending, waiting = 'Menyimpan...' }: ActionStatusProps) {
  if (pending) return <StatusLine>{waiting}</StatusLine>
  if (state.status === 'idle') return <StatusLine>{null}</StatusLine>
  if (state.status === 'ok') return <StatusLine>{state.message}</StatusLine>
  return (
    <StatusLine failed>
      {!state.fields && state.message}
      {state.expired && (
        <>
          {' '}
          {/* Tab baru, supaya yang sudah ditulis di halaman ini tidak hilang (MSK-08). */}
          <a href="/asup" target="_blank" rel="noopener" className="tautan">
            Masuk di tab baru
          </a>
        </>
      )}
    </StatusLine>
  )
}
