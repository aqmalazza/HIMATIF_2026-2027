import { Reveal } from '@/components/motion/reveal'
import { Card } from '@/components/ui/card'
import { ExternalLink } from '@/components/ui/external-link'
import { Section } from '@/components/ui/section'
import type { LandingEvent } from '@/server/content'
import { Countdown } from './countdown'
import { formatSchedule } from '../format'

type EventsProps = { events: LandingEvent[]; now: Date; instagram: string | null }

export function Events({ events, now, instagram }: EventsProps) {
  const [nearest] = events

  return (
    <Section id="kegiatan" title="Kegiatan terdekat">
      {nearest ? (
        <Reveal target=":scope > div, li">
          <div className="mb-12 space-y-4 border-t border-garis pt-8 md:mb-16 md:pt-12">
            <p className="text-lg text-teks-lembut">{nearest.title}</p>
            <Countdown startAt={nearest.startAt} endAt={nearest.endAt} initialNow={now.getTime()} />
          </div>
          <ul className="grid gap-8 md:grid-cols-3">
            {events.map((event) => (
              <Card key={`${event.startAt} ${event.title}`}>
                <p className="text-sm text-teks-lembut">
                  <time dateTime={event.startAt}>{formatSchedule(event.startAt, event.endAt)}</time>
                </p>
                <h3 className="text-xl">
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
        </Reveal>
      ) : (
        <p className="border-y border-garis py-8 text-lg md:py-12">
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
