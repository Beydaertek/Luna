import { Droplet, CircleCheck, RefreshCw, CalendarClock } from 'lucide-react'
import { formatDate, formatWithDay } from '../lib/date'

function Ring({ progress, tone = 'accent', children }) {
  const size = 264
  const stroke = 14
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const p = Math.min(Math.max(progress, 0), 1)
  const color = tone === 'secondary' ? 'var(--luna-secondary)' : 'var(--luna-accent)'
  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="var(--luna-card)" stroke="var(--luna-line)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - p)}
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center px-10 text-center">{children}</div>
    </div>
  )
}

export default function TodayView({ info, today, onStart, onEnd }) {
  const { status } = info

  let ring
  if (status === 'empty') {
    ring = (
      <Ring progress={0}>
        <p className="text-sm text-muted">Henüz kayıt yok</p>
        <p className="mt-2 text-base font-medium text-ink">Reglin başladığında aşağıdaki butona dokun</p>
      </Ring>
    )
  } else if (status === 'period') {
    ring = (
      <Ring progress={info.periodDay / info.avgPeriod}>
        <p className="text-sm font-medium text-muted">Reglinin</p>
        <p className="text-7xl font-semibold leading-none tracking-tight text-accent">{info.periodDay}.</p>
        <p className="mt-1 text-lg font-medium text-ink">günü</p>
      </Ring>
    )
  } else if (status === 'late') {
    ring = (
      <Ring progress={1} tone="secondary">
        <p className="text-sm font-medium text-muted">Tahmini tarihten</p>
        <p className="text-7xl font-semibold leading-none tracking-tight text-secondary">{info.lateDays}</p>
        <p className="mt-1 text-lg font-medium text-ink">gün gecikti</p>
      </Ring>
    )
  } else if (info.daysUntil === 0) {
    ring = (
      <Ring progress={1}>
        <p className="text-sm font-medium text-muted">Tahmini regl</p>
        <p className="text-5xl font-semibold leading-none tracking-tight text-accent">Bugün</p>
        <p className="mt-2 text-sm text-muted">bekleniyor</p>
      </Ring>
    )
  } else {
    ring = (
      <Ring progress={(info.cycleDay - 1) / info.avgCycle}>
        <p className="text-sm font-medium text-muted">Tahmini regline</p>
        <p className="text-7xl font-semibold leading-none tracking-tight text-accent">{info.daysUntil}</p>
        <p className="mt-1 text-lg font-medium text-ink">gün kaldı</p>
      </Ring>
    )
  }

  const inPeriod = status === 'period'

  return (
    <div className="flex flex-col gap-5 pt-2">
      <p className="text-center text-sm capitalize text-muted">{formatWithDay(today)}</p>

      <div className="rounded-[32px] bg-card px-4 py-7 shadow-sm ring-1 ring-line">
        {ring}
        {status !== 'empty' && status !== 'period' && (
          <p className="mt-4 text-center text-sm text-muted">Döngünün {info.cycleDay}. günü</p>
        )}
      </div>

      <button
        type="button"
        onClick={inPeriod ? onEnd : onStart}
        className={`flex h-14 w-full items-center justify-center gap-2 rounded-2xl text-base font-semibold shadow-sm transition active:scale-[0.98] ${
          inPeriod ? 'bg-secondary text-white' : 'bg-accent text-white'
        }`}
      >
        {inPeriod ? <CircleCheck size={20} /> : <Droplet size={20} />}
        {inPeriod ? 'Reglim Bitti' : 'Reglim Başladı'}
      </button>

      <div className="grid grid-cols-2 gap-3">
        <StatCard
          Icon={RefreshCw}
          label="Ortalama Döngü"
          value={`${info.avgCycle} gün`}
          hint={info.cycleIsDefault ? 'Varsayılan' : null}
        />
        <StatCard
          Icon={Droplet}
          label="Ortalama Regl"
          value={`${info.avgPeriod} gün`}
          hint={info.periodIsDefault ? 'Varsayılan' : null}
        />
        <StatCard
          className="col-span-2"
          Icon={CalendarClock}
          label="Sonraki Tahmini Tarih"
          value={info.nextStart ? formatDate(info.nextStart) : 'Henüz yok'}
          hint={status === 'late' ? 'Gecikme nedeniyle bugünden itibaren' : null}
        />
      </div>
    </div>
  )
}

function StatCard({ Icon, label, value, hint, className = '' }) {
  return (
    <div className={`rounded-3xl bg-card p-4 shadow-sm ring-1 ring-line ${className}`}>
      <div className="flex items-center gap-2 text-muted">
        <Icon size={15} className="text-accent" />
        <span className="text-xs font-medium">{label}</span>
      </div>
      <p className="mt-2 text-xl font-semibold text-ink">{value}</p>
      {hint && <p className="mt-0.5 text-[11px] text-muted">{hint}</p>}
    </div>
  )
}
