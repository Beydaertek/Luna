import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { addDays, diffDays } from '../lib/date'
import { validatePeriod, DEFAULT_PERIOD, MAX_PERIOD_DAYS } from '../lib/cycle'
import { newId } from '../lib/storage'
import DateField from './DateField'

export default function Onboarding({ today, onDone }) {
  const [rows, setRows] = useState([{ id: newId(), start: '', end: '' }])
  const [error, setError] = useState(null)

  const update = (id, patch) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)))

  const submit = () => {
    const filled = rows.filter((r) => r.start)
    if (!filled.length) {
      setError('En az bir regl başlangıç tarihi girin ya da "Şimdilik geç"e dokunun.')
      return
    }
    const sorted = [...filled].sort((a, b) => (a.start < b.start ? -1 : 1))
    const result = []
    for (const [i, r] of sorted.entries()) {
      const isLast = i === sorted.length - 1
      let end = r.end || null
      // bitiş boş bırakıldıysa: son kayıt ve yakın tarihse "devam ediyor", değilse varsayılan süre
      if (!end && !(isLast && diffDays(today, r.start) < MAX_PERIOD_DAYS)) {
        end = addDays(r.start, DEFAULT_PERIOD - 1)
        if (end > today) end = today
      }
      const p = { id: r.id, start: r.start, end }
      const err = validatePeriod(p, result, today)
      if (err) {
        setError(err)
        return
      }
      result.push(p)
    }
    onDone(result)
  }

  return (
    <main className="flex-1 px-5 pb-[calc(32px+env(safe-area-inset-bottom))] pt-4">
      <div className="text-center">
        <img src="/pwa-192x192.png" alt="" className="mx-auto h-20 w-20 rounded-[22px] shadow-sm" />
        <h2 className="mt-5 text-2xl font-semibold text-ink">Luna'ya hoş geldin</h2>
        <p className="mx-auto mt-2 max-w-[300px] text-sm leading-relaxed text-muted">
          Daha doğru tahmin için hatırladığın son 1–3 reglinin başlangıç tarihini gir. Bitiş tarihi isteğe bağlı.
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {rows.map((r, i) => (
          <div key={r.id} className="rounded-3xl bg-card p-4 shadow-sm ring-1 ring-line">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-secondary">{i + 1}. regl</span>
              {rows.length > 1 && (
                <button
                  type="button"
                  onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-muted active:bg-line"
                  aria-label="Kaldır"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <DateField label="Başlangıç" value={r.start} max={today} onChange={(v) => { update(r.id, { start: v }); setError(null) }} />
              <DateField label="Bitiş" value={r.end} min={r.start || undefined} max={today} onChange={(v) => { update(r.id, { end: v }); setError(null) }} />
            </div>
          </div>
        ))}

        {rows.length < 3 && (
          <button
            type="button"
            onClick={() => setRows((rs) => [...rs, { id: newId(), start: '', end: '' }])}
            className="flex h-12 items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-accent-soft text-sm font-medium text-accent active:bg-accent/5"
          >
            <Plus size={18} /> Bir tarih daha ekle
          </button>
        )}
      </div>

      {error && <p className="mt-4 rounded-2xl bg-accent/10 px-4 py-3 text-sm text-accent">{error}</p>}

      <button
        type="button"
        onClick={submit}
        className="mt-6 h-14 w-full rounded-2xl bg-accent text-base font-semibold text-white shadow-sm active:scale-[0.98]"
      >
        Başla
      </button>
      <button type="button" onClick={() => onDone([])} className="mt-2 h-12 w-full text-sm font-medium text-muted">
        Şimdilik geç
      </button>
    </main>
  )
}
