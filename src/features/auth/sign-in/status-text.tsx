import { StatusLine } from '@/components/panel/status-line'
import type { Stage } from './sign-in-screen'

type StatusTextProps = { stage: Stage; pending: boolean; waiting: string }

/** Kabar di bawah tombol masuk. */
export function StatusText({ stage, pending, waiting }: StatusTextProps) {
  const opening = stage.view === 'open'
  return (
    <StatusLine failed={!opening && !pending}>
      {opening ? 'Berhasil. Membuka dashboard...' : pending ? waiting : stage.message}
    </StatusLine>
  )
}
