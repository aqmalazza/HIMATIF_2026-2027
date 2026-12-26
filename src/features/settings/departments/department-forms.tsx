'use client'

import { errorOf } from '@/components/panel/action-form'
import { Checkbox } from '@/components/panel/checkbox'
import { DialogButton } from '@/components/panel/dialog-button'
import { Field } from '@/components/panel/field'
import type { ActionState } from '@/server/action/state'
import { addDepartment, deleteDepartment, importDepartments, updateDepartment } from '../actions'
import type { Department } from '../queries'

export const AddDepartment = () => (
  <DialogButton label="Tambah departemen" title="Tambah departemen" action={addDepartment}>
    {(state) => <DepartmentFields state={state} />}
  </DialogButton>
)

export const ImportDepartments = ({ names }: { names: string[] }) => (
  <DialogButton
    label="Ambil dari landing page"
    title="Ambil dari landing page?"
    submitLabel="Tambahkan"
    action={importDepartments}
    waiting="Menambahkan..."
  >
    <p>{names.join(', ')} ditambahkan beserta nama lengkapnya.</p>
  </DialogButton>
)

export const EditDepartment = ({ department }: { department: Department }) => (
  <DialogButton
    label="Ubah"
    about={department.shortName}
    title="Ubah departemen"
    submitLabel="Simpan"
    action={updateDepartment}
    values={{ id: department.id }}
    footer={
      <DialogButton
        label="Hapus departemen"
        title="Hapus departemen?"
        action={deleteDepartment}
        values={{ id: department.id }}
        waiting="Menghapus..."
        danger
      >
        <p>
          Untuk departemen yang salah dibuat. Yang sudah tidak ada cukup dinonaktifkan, supaya data
          lamanya tetap terbaca.
        </p>
      </DialogButton>
    }
  >
    {(state) => (
      <>
        <DepartmentFields state={state} department={department} />
        <Checkbox name="active" defaultChecked={department.active}>
          Masih aktif
        </Checkbox>
      </>
    )}
  </DialogButton>
)

type DepartmentFieldsProps = { state: ActionState; department?: Department }

const DepartmentFields = ({ state, department }: DepartmentFieldsProps) => (
  <>
    <Field
      name="name"
      label="Nama lengkap"
      autoComplete="off"
      maxLength={120}
      defaultValue={department?.name}
      error={errorOf(state, 'name')}
    />
    <Field
      name="shortName"
      label="Singkatan"
      autoComplete="off"
      maxLength={20}
      defaultValue={department?.shortName}
      error={errorOf(state, 'shortName')}
    />
  </>
)
