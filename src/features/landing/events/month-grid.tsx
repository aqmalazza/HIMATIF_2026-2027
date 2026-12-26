'use client'

import type { CSSProperties } from 'react'
import {
  dateOf,
  dayName,
  dayOf,
  eventsOn,
  isoOf,
  monthName,
  monthOf,
  weekdays,
  weeksOf,
  type CalendarEvent,
} from './calendar'

type MonthGridProps = {
  month: number
  today: number
  events: CalendarEvent[]
  selected: number | null
  /** Arah pergantian bulan: 1 maju, -1 mundur, 0 belum pernah diganti. */
  direction: number
  onSelect: (day: number) => void
}

/** Satu bulan kalender. Hanya hari yang punya kegiatan yang bisa dipilih. */
export function MonthGrid({ month, today, events, selected, direction, onSelect }: MonthGridProps) {
  return (
    <table className="kalender">
      <caption className="sr-only">Kalender kegiatan {monthName(month)}</caption>
      <thead>
        <tr>
          {weekdays.map((name) => (
            <th key={name} scope="col" abbr={name}>
              {name.slice(0, 3)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody
        key={month}
        data-arah={direction || undefined}
        style={{ '--arah': direction } as CSSProperties}
      >
        {weeksOf(month).map((week, row) => (
          <tr key={week[0]} data-minggu-ini={week.includes(today) || undefined}>
            {week.map((day, column) => {
              const found = eventsOn(events, day)
              const date = <time dateTime={isoOf(day)}>{dateOf(day)}</time>
              return (
                <td
                  key={day}
                  data-hari
                  data-luar={monthOf(day) !== month || undefined}
                  aria-current={day === today ? 'date' : undefined}
                  style={{ '--giliran': row + column } as CSSProperties}
                >
                  {found.length > 0 ? (
                    <button
                      type="button"
                      aria-pressed={selected === day}
                      // Diawali teks yang terlihat, supaya bisa dipilih dengan perintah suara.
                      aria-label={`${dateOf(day)} ${found.map(({ title }) => title).join(', ')}, ${dayName(day)}`}
                      onClick={() => onSelect(day)}
                    >
                      {date}
                      {found.slice(0, 2).map((event) => (
                        <span
                          key={event.title}
                          className="kalender-kegiatan"
                          data-lanjutan={dayOf(Date.parse(event.startAt)) < day || undefined}
                          data-berlanjut={dayOf(Date.parse(event.endAt) - 1) > day || undefined}
                        >
                          <span>{event.title}</span>
                        </span>
                      ))}
                    </button>
                  ) : (
                    date
                  )}
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
