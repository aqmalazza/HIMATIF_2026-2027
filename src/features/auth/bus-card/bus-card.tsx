'use client'

import { useEffect, useRef } from 'react'
import css from './bus-card.module.css'
import { background, bulb, chipLegs, lanes, TILE, vias, type Lane } from './circuit'
import { startBus, type BusStatus } from './start-bus'

/**
 * Kartu di halaman login (MSK-02). Temanya selalu kebalikan halaman. Jalur chip dari logo HIMATIF
 * dialiri denyut data, log semu berjalan di bawahnya, dan saat berhasil masuk lampunya menyala
 * menjadi logo asli. Hanya hiasan, jadi pembaca layar melewatinya.
 */
export function BusCard({ status }: { status: BusStatus }) {
  const card = useRef<HTMLElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const bus = useRef<ReturnType<typeof startBus>>(null)

  useEffect(() => {
    const started = startBus(card.current!, log.current!)
    bus.current = started
    return started.stop
  }, [])

  useEffect(() => bus.current?.show(status), [status])

  return (
    <aside ref={card} aria-hidden="true" data-status={status} className={css.kartu}>
      <div className={css.cahaya} />
      <svg viewBox={`0 0 800 ${2 * TILE}`} className={css.arus}>
        {[0, TILE].map((top) => (
          <g key={top} transform={`translate(0 ${top})`}>
            <path d={background} />
            {vias.map(([x, y]) => (
              <circle key={`${x} ${y}`} cx={x} cy={y} r="6" />
            ))}
          </g>
        ))}
      </svg>
      <div className={css.tabir} />
      <div data-butiran className={css.butir} />

      <svg viewBox="300 236 540 664" className={css.lambang}>
        <defs>
          <radialGradient id="kaca-lampu" cx=".5" cy=".42" r=".62">
            <stop offset="0" className={css.kacaTengah} />
            <stop offset="1" className={css.kacaTepi} />
          </radialGradient>
          <radialGradient id="pendar-lampu">
            <stop offset="0" className={css.pendarTengah} />
            <stop offset=".5" className={css.pendarAntara} />
            <stop offset="1" className={css.pendarTepi} />
          </radialGradient>
        </defs>
        <circle className={css.pendar} cx="570" cy="470" r="330" fill="url(#pendar-lampu)" />
        <g className={css.luar}>
          <Lanes inside={false} />
        </g>
        <path className={css.kaca} d={bulb} fill="url(#kaca-lampu)" />
        <path className={css.nyala} d={bulb} />
        <g className={css.dalam}>
          <Lanes inside />
        </g>
        <rect className={css.keping} x="509.85" y="608.1" width="120.3" height="120.3" rx="6" />
        <g className={css.isiKeping}>
          <rect x="521" y="619.2" width="98" height="98" rx="2.5" />
          <rect x="534.9" y="633.1" width="70.2" height="70.2" rx="2" />
          <path d={chipLegs} />
        </g>
        <rect className={css.inti} x="560.9" y="659.5" width="18.2" height="18.2" rx="1.5" />
      </svg>

      <div ref={log} className={css.log} />
    </aside>
  )
}

function Lanes({ inside }: { inside: boolean }) {
  return lanes.map(
    (lane, index) =>
      lane.inside === inside && (
        <g key={lane.path} data-jalur={index}>
          <path className={css.jalur} d={lane.path} pathLength={1} />
          <path className={css.denyutLebar} d={lane.path} pathLength={1} />
          <path className={css.denyut} d={lane.path} pathLength={1} />
          <Node {...lane} />
        </g>
      ),
  )
}

function Node({ node, x, y, r }: Lane) {
  if (node === 'circle') return <circle className={css.simpul} cx={x} cy={y} r={r} />
  if (node === 'square')
    return (
      <rect className={css.simpul} x={x - 8.6} y={y - 8.6} width="17.2" height="17.2" rx="1.5" />
    )
  return <path className={css.simpul} d={`M${x} ${y - 9.5}L${x + 12} ${y + 10.5}H${x - 12}Z`} />
}
