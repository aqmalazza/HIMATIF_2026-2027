'use client'

import { useState, type ReactNode } from 'react'
import { errorOf } from '@/components/panel/action-form'
import { Actions } from '@/components/panel/actions'
import { Button } from '@/components/panel/button'
import { classes } from '@/components/panel/classes'
import { Field } from '@/components/panel/field'
import { Form } from '@/components/panel/form'
import { Split } from '@/components/panel/split'
import { ActionStatus } from '@/components/panel/status-line'
import surface from '@/components/panel/surface.module.css'
import { useAction } from '@/components/panel/use-action'
import { createRole, updateRole } from '../actions'
import { templates } from '../templates'
import { MenuPreview, type MenuPage } from './menu-preview'
import { PermissionGrid } from './permission-grid'
import css from './role-editor.module.css'

type RoleEditorProps = {
  /** Tanpa `id`, isinya menjadi awal untuk peran baru. */
  role?: { id?: string; name: string; description: string; permissions: string[] }
  /** Semua halaman di menu, untuk pratinjaunya. */
  pages: MenuPage[]
  /** Tampil di bawah pratinjau. */
  children?: ReactNode
}

const blank = { name: '', description: '', permissions: [] }

export function RoleEditor({ role = blank, pages, children }: RoleEditorProps) {
  const { state, submit, pending } = useAction(role.id ? updateRole : createRole)
  const [name, setName] = useState(role.name)
  const [description, setDescription] = useState(role.description)
  const [ticked, setTicked] = useState<ReadonlySet<string>>(() => new Set(role.permissions))

  return (
    <Split
      aside={
        <>
          <MenuPreview ticked={ticked} pages={pages} />
          {children}
        </>
      }
    >
      <Form
        submit={submit}
        pending={pending}
        answer={state}
        className={classes(surface.bidang, css.lembar)}
      >
        {role.id && <input type="hidden" name="id" value={role.id} readOnly />}
        {role === blank && (
          <div role="group" aria-label="Mulai dari contoh" className={css.contoh}>
            <span aria-hidden="true">Mulai dari contoh</span>
            {templates.map((template) => (
              <Button
                key={template.name}
                aria-pressed={name === template.name}
                onClick={() => {
                  setName(template.name)
                  setDescription(template.description)
                  setTicked(new Set(template.permissions))
                }}
              >
                {template.name}
              </Button>
            ))}
          </div>
        )}
        <div className={css.nama}>
          <Field
            name="name"
            label="Nama peran"
            maxLength={60}
            autoComplete="off"
            value={name}
            onChange={({ target }) => setName(target.value)}
            error={errorOf(state, 'name')}
          />
          <Field
            name="description"
            label="Keterangan"
            maxLength={160}
            autoComplete="off"
            placeholder="Boleh kosong"
            value={description}
            onChange={({ target }) => setDescription(target.value)}
            error={errorOf(state, 'description')}
          />
        </div>
        <PermissionGrid ticked={ticked} onChange={setTicked} />
        <Actions>
          <Button type="submit" look="utama" busy={pending}>
            {role.id ? 'Simpan' : 'Tambah peran'}
          </Button>
          <ActionStatus state={state} pending={pending} />
        </Actions>
      </Form>
    </Split>
  )
}
