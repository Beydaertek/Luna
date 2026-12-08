import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { buildDayMap } from '../lib/cycle'
import { fromKey, toKey } from '../lib/date'

const WEEKDAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']

export default function CalendarView({ info, today, onDayTap }) {
  const t = fromKey(today)
  const [ym, setYm] = useState({ y: t.getFullYear(), m: t.getMonth() })
  const dayMap = useMemo(() => buildDayMap(info, today), [info, today])

  const cells = useMemo(() => {
    const first = new Date(ym.y, ym.m, 1)
    const offset = (first.getDay() + 6) % 7 // Pazartesi başlangıç
    const daysInMonth = new Date(ym.y, ym.m + 1, 0).getDate()
    const out = Array(offset).fill(null)
    for (let d = 1; d <= daysInMonth; d++) out.push(toKey(new Date(ym.y, ym.m, d)))
    return out
  }, [ym])

  const shift = (n) =>
    setYm(({ y, m }) => {
      const d = new Date(y, m + n, 1)
      return { y: d.getFullYear(), m: d.getMonth() }
    })

  const title = new Date(ym.y, ym.m, 1).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })
  const isCurrentMonth = ym.y === t.getFullYear() && ym.m === t.getMonth()

  return (
    <div className="flex flex-col gap-4 pt-2">
      <div className="rounded-[28px] bg-card p-4 shadow-sm ring-1 ring-line">
        <div className="mb-3 flex items-center justify-between">
          <button type="button" onClick={() => shift(-1)} aria-label="Önceki ay" className="flex h-10 w-10 items-center justify-center rounded-full text-secondary active:bg-line">
            <ChevronLeft size={22} />
          </button>
          <button
            type="button"
            onClick={() => setYm({ y: t.getFullYear(), m: t.getMonth() })}
            className="text-base font-semibold capitalize text-ink"
          >
            {title}
            {!isCurrentMonth && <span className="ml-2 text-xs font-medium text-accent">Bugüne dön</span>}
          </button>
          <button type="button" onClick={() => shift(1)} aria-label="Sonraki ay" className="flex h-10 w-10 items-center justify-center rounded-full text-secondary active:bg-line">
            <ChevronRight size={22} />
          </button>
        </div>

        <div className="grid grid-cols-7 text-center text-[11px] font-medium text-muted">
          {WEEKDAYS.map((w) => (
            <div key={w} className="py-1">{w}</div>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-y-1.5">
          {cells.map((k, i) =>
            k ? <DayCell key={k} k={k} today={today} entry={dayMap.get(k)} onTap={onDayTap} /> : <div key={`e${i}`} />,
          )}
        </div>
      </div>

      <div className="rounded-3xl bg-card p-4 shadow-sm ring-1 ring-line">
        <div className="grid grid-cols-1 gap-2.5 text-sm text-ink">
          <Legend swatch={<span className="h-5 w-5 rounded-full bg-accent" />} label="Gerçekleşen regl günü" />
          <Legend swatch={<span className="h-5 w-5 rounded-full border-2 border-dashed border-accent bg-accent/10" />} label="Tahmini regl günü" />
          <Legend
            swatch={
              <span className="flex h-5 w-5 items-end justify-center pb-0.5">
                <span className="h-1.5 w-1.5 rounded-full bg-secondary/40" />
              </span>
            }
            label="Tahmini yumurtlama dönemi"
          />
        </div>
        <p className="mt-3 text-xs text-muted">Geçmiş bir regl eklemek veya düzenlemek için takvimde bir güne dokun.</p>
      </div>
    </div>
  )
}

function Legend({ swatch, label }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex w-5 justify-center">{swatch}</span>
      {label}
    </div>
  )
}

function DayCell({ k, today, entry, onTap }) {
  const day = Number(k.slice(8))
  const isToday = k === today
  const future = k > today
  const type = entry?.type
  const dot = entry?.dot || (type === 'ovulation' || type === 'fertile' ? type : null)

  let circle = 'text-ink'
  if (type === 'period') circle = 'bg-accent text-white font-semibold'
  else if (type === 'predicted') circle = 'border-2 border-dashed border-accent/70 bg-accent/10 text-accent'
  else if (future) circle = 'text-ink/70'

  return (
    <button
      type="button"
      disabled={future}
      onClick={() => onTap(k)}
      className="flex h-12 flex-col items-center justify-center disabled:cursor-default"
      aria-label={k}
    >
      <span
        className={`relative flex h-10 w-10 items-center justify-center rounded-full text-[15px] transition active:scale-90 ${circle} ${
          isToday ? 'font-bold ring-2 ring-secondary ring-offset-2 ring-offset-card' : ''
        }`}
      >
        {day}
        {dot && (
          <span
            className={`absolute bottom-1 h-1.5 w-1.5 rounded-full ${dot === 'ovulation' ? 'bg-secondary/60' : 'bg-secondary/30'}`}
          />
        )}
      </span>
    </button>
  )
}
