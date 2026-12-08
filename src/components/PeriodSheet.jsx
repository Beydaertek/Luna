import { useState } from 'react'
import { X, Trash2 } from 'lucide-react'
import { addDays, diffDays, formatDate } from '../lib/date'
import { validatePeriod, MAX_PERIOD_DAYS } from '../lib/cycle'
import { newId } from '../lib/storage'
import DateField from './DateField'

export default function PeriodSheet({ sheet, info, periods, today, onSave, onDelete, onClose }) {
  const editing = sheet.mode === 'edit'
  const initial = editing
    ? sheet.period
    : (() => {
        let end = addDays(sheet.date, info.avgPeriod - 1)
        if (end > today) end = today
        return { id: newId(), start: sheet.date, end }
      })()

  const [start, setStart] = useState(initial.start)
  const [end, setEnd] = useState(initial.end || '')
  const [ongoing, setOngoing] = useState(editing && !initial.end)
  const [error, setError] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  // "Devam ediyor" sadece en güncel ve yakın tarihli kayıt için anlamlı
  const isLatest = !periods.some((p) => p.id !== initial.id && p.start > start)
  const canOngoing = start && isLatest && diffDays(today, start) < MAX_PERIOD_DAYS

  const save = () => {
    const period = { id: initial.id, start, end: ongoing && canOngoing ? null : end || null }
    if (!period.end && !(ongoing && canOngoing)) {
      setError('Bitiş tarihi seçin.')
      return
    }
    const err = validatePeriod(period, periods, today, initial.id)
    if (err) {
      setError(err)
      return
    }
    onSave(period)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true">
      <div className="animate-fade absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="animate-sheet pb-safe relative w-full max-w-[430px] rounded-t-[28px] bg-card shadow-xl">
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-line" />
        <div className="px-5 pb-5 pt-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-ink">{editing ? 'Regl kaydını düzenle' : 'Regl ekle'}</h3>
            <button type="button" onClick={onClose} aria-label="Kapat" className="flex h-9 w-9 items-center justify-center rounded-full text-muted active:bg-line">
              <X size={20} />
            </button>
          </div>
          {!editing && <p className="mt-1 text-sm text-muted">{formatDate(sheet.date)} için yeni kayıt</p>}

          <div className="mt-4 grid grid-cols-2 gap-3">
            <DateField label="Başlangıç" value={start} max={today} onChange={(v) => { setStart(v); setError(null) }} />
            <DateField
              label="Bitiş"
              value={ongoing && canOngoing ? '' : end}
              min={start}
              max={today}
              disabled={ongoing && canOngoing}
              onChange={(v) => { setEnd(v); setError(null) }}
            />
          </div>

          {canOngoing && (
            <label className="mt-4 flex items-center gap-3 text-sm text-ink">
              <input
                type="checkbox"
                checked={ongoing}
                onChange={(e) => setOngoing(e.target.checked)}
                className="h-5 w-5 accent-[var(--luna-accent)]"
              />
              Reglim hâlâ devam ediyor
            </label>
          )}

          {error && <p className="mt-4 rounded-2xl bg-accent/10 px-4 py-3 text-sm text-accent">{error}</p>}

          <button
            type="button"
            onClick={save}
            className="mt-5 h-13 w-full rounded-2xl bg-accent py-3.5 text-base font-semibold text-white active:scale-[0.98]"
          >
            Kaydet
          </button>

          {editing && (
            <button
              type="button"
              onClick={() => (confirmDelete ? onDelete(initial.id) : setConfirmDelete(true))}
              className={`mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-medium transition ${
                confirmDelete ? 'bg-secondary text-white' : 'text-muted'
              }`}
            >
              <Trash2 size={16} />
              {confirmDelete ? 'Silmek için tekrar dokun' : 'Kaydı sil'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
