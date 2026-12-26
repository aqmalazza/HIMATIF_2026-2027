'use client'

import { useState } from 'react'
import { ExternalLink } from '@/components/ui/external-link'
import {
  dateOf,
  dayName,
  dayOf,
  eventsOn,
  isoOf,
  monthName,
  monthOf,
  months,
  monthsWithEvents,
  upcomingEvents,
  type CalendarEvent,
} from './calendar'
import { Countdown } from './countdown'
import { MonthGrid } from './month-grid'
import { Today } from './today'
import { useNow } from './use-now'

type AgendaProps = { events: CalendarEvent[]; initialNow: number; instagram: string | null }

/**
 * Kalender kegiatan yang mengikuti waktu WIB. Hari, minggu, dan bulannya berganti sendiri selama
 * halaman terbuka, dan kegiatan yang sudah selesai hilang dari daftar terdekat.
 */
export function Agenda({ events, initialNow, instagram }: AgendaProps) {
  const now = useNow(initialNow, 60_000)
  const today = dayOf(now)
  // Kosong berarti mengikuti bulan ini, jadi ikut berganti saat bulannya berganti.
  const [chosen, setChosen] = useState<number | null>(null)
  const [direction, setDirection] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const month = chosen ?? monthOf(today)

  const upcoming = upcomingEvents(events, now)
  const [nearest] = upcoming
  const active = monthsWithEvents(events, monthOf(today))
  const listed = selected === null ? upcoming : eventsOn(events, selected)

  function showMonth(next: number | null) {
    const target = next ?? monthOf(today)
    if (target !== month) setDirection(Math.sign(target - month))
    // Kembali ke bulan ini berarti ikut berganti lagi bersama harinya.
    setChosen(target === monthOf(today) ? null : target)
    setSelected(null)
  }

  return (
    <div className="agenda">
      <div data-agenda className="agenda-samping">
        <Today initialNow={initialNow} />
        {active.length > 0 && (
          <div role="group" aria-label="Bulan yang punya kegiatan" className="agenda-bulan">
            {active.map(([at, count]) => (
              <button
                key={at}
                type="button"
                aria-pressed={at === month}
                onClick={() => showMonth(at)}
              >
                {months[at % 12]}
                <span aria-label={`${count} kegiatan`}>{count}</span>
              </button>
            ))}
          </div>
        )}
        {nearest && (
          <div className="agenda-terdekat">
            <p className="text-teks-lembut">{nearest.title}</p>
            <Countdown startAt={nearest.startAt} endAt={nearest.endAt} initialNow={initialNow} />
          </div>
        )}
      </div>

      <div data-agenda className="agenda-kalender">
        <div className="kalender-kepala">
          <p aria-live="polite">{monthName(month)}</p>
          <div className="kalender-tombol">
            {month !== monthOf(today) && (
              <button type="button" onClick={() => showMonth(null)}>
                Hari ini
              </button>
            )}
            <button
              type="button"
              aria-label="Bulan sebelumnya"
              onClick={() => showMonth(month - 1)}
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              aria-label="Bulan berikutnya"
              onClick={() => showMonth(month + 1)}
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
        <MonthGrid
          month={month}
          today={today}
          events={events}
          selected={selected}
          direction={direction}
          onSelect={(day) => setSelected(selected === day ? null : day)}
        />
      </div>

      <div aria-live="polite" className="agenda-daftar">
        <p className="agenda-judul" hidden={!listed.length}>
          <span>
            {selected === null ? `${listed.length} kegiatan terdekat` : dayName(selected)}
          </span>
          {selected !== null && (
            <button type="button" onClick={() => setSelected(null)}>
              Kembali ke yang terdekat
            </button>
          )}
        </p>
        {listed.length > 0 ? (
          <ul>
            {listed.map((event) => {
              const day = dayOf(Date.parse(event.startAt))
              return (
                <li key={`${event.startAt} ${event.title}`} className="agenda-baris sapuan">
                  <time dateTime={isoOf(day)}>
                    <b>{dateOf(day)}</b> {months[monthOf(day) % 12]!.slice(0, 3)}
                  </time>
                  <h3>
                    {event.url ? (
                      <ExternalLink href={event.url}>{event.title}</ExternalLink>
                    ) : (
                      event.title
                    )}
                  </h3>
                  <p>
                    {event.schedule}
                    <br />
                    {event.location}
                  </p>
                </li>
              )
            })}
          </ul>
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
      </div>
    </div>
  )
}
