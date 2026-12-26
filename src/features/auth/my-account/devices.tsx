import { Row, Rows } from '@/components/panel/rows'
import { formatMoment } from '@/components/panel/time'
import type { getDevices } from '../queries'
import css from './devices.module.css'
import { EndOtherDevices, EndDevice } from './end-device'

type DevicesProps = { devices: Awaited<ReturnType<typeof getDevices>>; now: Date }

/** Perangkat yang sedang masuk ke akun ini (MSK-10). */
export function Devices({ devices, now }: DevicesProps) {
  return (
    <>
      <Rows>
        {devices.map(({ id, name, ip, signedInAt, lastSeenAt, current }) => (
          <Row
            key={id}
            title={name}
            note={
              <>
                Masuk {formatMoment(signedInAt, now)}
                {!current && `, terakhir dipakai ${formatMoment(lastSeenAt, now)}`}
                {ip && `, alamat ${ip}`}
              </>
            }
          >
            {current ? (
              <span className={css.ini}>Perangkat ini</span>
            ) : (
              <EndDevice id={id} name={name} />
            )}
          </Row>
        ))}
      </Rows>
      {devices.length > 2 && <EndOtherDevices />}
    </>
  )
}
