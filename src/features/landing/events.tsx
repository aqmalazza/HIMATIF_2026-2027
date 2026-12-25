import { Card } from '@/components/ui/card'
import { ExternalLink } from '@/components/ui/external-link'
import { Section } from '@/components/ui/section'
import type { LandingEvent } from '@/server/content'
import { Countdown } from './countdown'
import { formatSchedule } from './format'

type EventsProps = { events: LandingEvent[]; now: Date; instagram: string | null }

export function Events({ events, now, instagram }: EventsProps) {
  const [nearest] = events

  return (
    <Section id="kegiatan" title="Kegiatan terdekat">
      {nearest ? (
        <>
          <div className="mb-8">
            <p className="text-teks-lembut">{nearest.title}</p>
            <Countdown startAt={nearest.startAt} endAt={nearest.endAt} initialNow={now.getTime()} />
          </div>
          <ul className="grid gap-6 md:grid-cols-3">
            {events.map((event) => (
              <Card key={`${event.startAt} ${event.title}`} className="gap-2 p-4">
                <p className="text-sm">
                  <time dateTime={event.startAt}>{formatSchedule(event.startAt, event.endAt)}</time>
                </p>
                <h3 className="text-lg font-bold">
                  {event.url ? (
                    <ExternalLink href={event.url}>{event.title}</ExternalLink>
                  ) : (
                    event.title
                  )}
                </h3>
                <p className="text-teks-lembut">{event.location}</p>
              </Card>
            ))}
          </ul>
        </>
      ) : (
        <p>
          Belum ada kegiatan terjadwal.
          {instagram && (
            <>
              {' '}
              Ikuti <ExternalLink href={instagram}>Instagram kami</ExternalLink> untuk kabar
              terbaru.
            </>
          )}
        </p>
      )}
    </Section>
  )
}
