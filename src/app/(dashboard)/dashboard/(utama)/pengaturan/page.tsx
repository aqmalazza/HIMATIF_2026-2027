import type { Metadata } from 'next'
import { PageTitle } from '@/components/panel/page-title'
import { Section } from '@/components/panel/section'
import { isoDate } from '@/components/panel/time'
import { Departments } from '@/features/settings/departments/departments'
import { Periods } from '@/features/settings/periods/periods'
import { getDepartments, getPeriods, getSuggestedDepartments } from '@/features/settings/queries'
import { requireSession } from '@/server/auth/session'

export const metadata: Metadata = { title: 'Pengaturan' }

export default async function SettingsPage() {
  await requireSession('admin')
  const [periods, departments, suggested] = await Promise.all([
    getPeriods(),
    getDepartments(),
    getSuggestedDepartments(),
  ])
  return (
    <>
      <PageTitle>Pengaturan</PageTitle>
      <Section
        id="periode"
        title="Periode kepengurusan"
        note="Program kerja, anggota, dan rapat dikelompokkan menurut periodenya."
      >
        <Periods periods={periods} today={isoDate(new Date())} />
      </Section>
      <Section
        id="departemen"
        title="Departemen"
        note="Yang nonaktif tidak muncul lagi di pilihan, tetapi data lamanya tetap ada."
      >
        <Departments
          departments={departments}
          suggested={suggested.map(({ shortName }) => shortName)}
        />
      </Section>
    </>
  )
}
