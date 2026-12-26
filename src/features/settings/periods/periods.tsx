import { Row, Rows } from '@/components/panel/rows'
import { Status } from '@/components/panel/status'
import { formatDate } from '@/components/panel/time'
import type { Period } from '../queries'
import { AddPeriod, EditPeriod } from './period-forms'
import { periodStatus } from './status'

/** `today` misalnya "2026-12-27". */
export const Periods = ({ periods, today }: { periods: Period[]; today: string }) => (
  <>
    {periods.length > 0 ? (
      <Rows>
        {periods.map((period) => {
          const { tone, label } = periodStatus(period, today)
          return (
            <Row
              key={period.id}
              title={period.name}
              status={<Status tone={tone}>{label}</Status>}
              note={`${formatDate(period.startsOn)} – ${formatDate(period.endsOn)}`}
            >
              <EditPeriod period={period} />
            </Row>
          )
        })}
      </Rows>
    ) : (
      <p>Belum ada periode.</p>
    )}
    <AddPeriod />
  </>
)
