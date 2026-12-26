'use client'

import { errorOf } from '@/components/panel/action-form'
import { DialogButton } from '@/components/panel/dialog-button'
import { Field, FieldPair } from '@/components/panel/field'
import type { ActionState } from '@/server/action/state'
import { addPeriod, deletePeriod, updatePeriod } from '../actions'
import type { Period } from '../queries'

export const AddPeriod = () => (
  <DialogButton label="Tambah periode" title="Tambah periode" action={addPeriod} wide>
    {(state) => <PeriodFields state={state} />}
  </DialogButton>
)

export const EditPeriod = ({ period }: { period: Period }) => (
  <DialogButton
    label="Ubah"
    about={period.name}
    title="Ubah periode"
    submitLabel="Simpan"
    action={updatePeriod}
    values={{ id: period.id }}
    wide
    footer={
      <DialogButton
        label="Hapus periode"
        title="Hapus periode?"
        action={deletePeriod}
        values={{ id: period.id }}
        waiting="Menghapus..."
        danger
      >
        <p>{period.name} hilang dari semua pilihan.</p>
      </DialogButton>
    }
  >
    {(state) => <PeriodFields state={state} period={period} />}
  </DialogButton>
)

const PeriodFields = ({ state, period }: { state: ActionState; period?: Period }) => (
  <>
    <Field
      name="name"
      label="Nama"
      placeholder="Misalnya 2026–2027"
      autoComplete="off"
      maxLength={60}
      defaultValue={period?.name}
      error={errorOf(state, 'name')}
    />
    <FieldPair>
      <Field
        name="startsOn"
        type="date"
        label="Mulai"
        defaultValue={period?.startsOn}
        error={errorOf(state, 'startsOn')}
      />
      <Field
        name="endsOn"
        type="date"
        label="Berakhir"
        defaultValue={period?.endsOn}
        error={errorOf(state, 'endsOn')}
      />
    </FieldPair>
  </>
)
