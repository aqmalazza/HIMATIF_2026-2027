import { Section } from '@/components/ui/section'
import type { LandingEvent } from '@/server/content'
import { formatSchedule } from '../format'
import { Agenda } from './agenda'

type EventsProps = { events: LandingEvent[]; now: Date; instagram: string | null }

export function Events({ events, now, instagram }: EventsProps) {
  return (
    <Section id="kegiatan" title="Kegiatan terdekat">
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
    </Section>
  )
}
