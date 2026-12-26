import { RisingTitle } from '@/components/motion/rising-title'
import type { LandingEvent } from '@/server/content'
import { formatSchedule } from '../format'
import { Agenda } from './agenda'

type EventsProps = { events: LandingEvent[]; now: Date; instagram: string | null }

export function Events({ events, now, instagram }: EventsProps) {
  return (
    <section id="kegiatan" aria-labelledby="judul-kegiatan" className="kegiatan">
      <div className="bidang kegiatan-layar">
        <div className="wadah">
          <RisingTitle id="judul-kegiatan" text="Kegiatan terdekat" className="kegiatan-judul" />
          <Agenda
            initialNow={now.getTime()}
            instagram={instagram}
            // Hanya yang ditampilkan yang dikirim ke perangkat pengunjung.
            events={events.map(({ title, startAt, endAt, location, url }) => ({
              title,
              startAt,
              endAt,
              location,
              url,
              schedule: formatSchedule(startAt, endAt),
            }))}
          />
        </div>
      </div>
    </section>
  )
}
