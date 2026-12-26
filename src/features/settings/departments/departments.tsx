import { Actions } from '@/components/panel/actions'
import { Row, Rows } from '@/components/panel/rows'
import { Status } from '@/components/panel/status'
import type { Department } from '../queries'
import { AddDepartment, EditDepartment, ImportDepartments } from './department-forms'

type DepartmentsProps = {
  departments: Department[]
  /** Singkatan departemen di landing page, ditawarkan selama daftarnya kosong. */
  suggested: string[]
}

export const Departments = ({ departments, suggested }: DepartmentsProps) => (
  <>
    {departments.length > 0 ? (
      <Rows>
        {departments.map((department) => (
          <Row
            key={department.id}
            title={department.shortName}
            status={!department.active && <Status tone="diam">Nonaktif</Status>}
            note={department.name}
          >
            <EditDepartment department={department} />
          </Row>
        ))}
      </Rows>
    ) : (
      <p>Belum ada departemen.</p>
    )}
    <Actions>
      <AddDepartment />
      {departments.length === 0 && suggested.length > 0 && <ImportDepartments names={suggested} />}
    </Actions>
  </>
)
