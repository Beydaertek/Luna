import { useRef, useState } from 'react'
import { Download, Upload, Plus, ChevronRight, ShieldCheck } from 'lucide-react'
import { diffDays, formatDate } from '../lib/date'
import { buildExport, parseImport } from '../lib/storage'

export default function HistoryView({ info, today, onEdit, onAdd, onImport }) {
  const fileRef = useRef(null)
  const [msg, setMsg] = useState(null) // { ok:boolean, text }

  const list = [...info.sorted].reverse()

  const exportData = async () => {
    const json = JSON.stringify(buildExport(info.sorted), null, 2)
    const name = `luna-yedek-${today}.json`
    const file = new File([json], name, { type: 'application/json' })
    try {
      // iOS'ta paylaşım sayfası ile "Dosyalar'a Kaydet" en sorunsuz yol
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Luna yedeği' })
        setMsg({ ok: true, text: 'Yedek dosyası hazırlandı.' })
        return
      }
    } catch (e) {
      if (e?.name === 'AbortError') return
    }
    const url = URL.createObjectURL(file)
    const a = document.createElement('a')
    a.href = url
    a.download = name
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMsg({ ok: true, text: 'Yedek dosyası indirildi.' })
  }

  const importData = async (e) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    try {
      const periods = parseImport(await f.text())
      onImport(periods)
      setMsg({ ok: true, text: `${periods.length} kayıt içe aktarıldı. 1 yıldan eski kayıtlar otomatik atlandı.` })
    } catch (err) {
      setMsg({ ok: false, text: err.message })
    }
  }

  return (
    <div className="flex flex-col gap-5 pt-2">
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-ink">Önceki döngüler</h2>
          <button
            type="button"
            onClick={onAdd}
            className="flex h-9 items-center gap-1 rounded-full bg-accent/10 px-3 text-sm font-medium text-accent active:scale-95"
          >
            <Plus size={16} /> Ekle
          </button>
        </div>

        {list.length === 0 ? (
          <div className="rounded-3xl bg-card p-6 text-center text-sm text-muted shadow-sm ring-1 ring-line">
            Henüz kayıt yok. Takvimden veya “Ekle” ile geçmiş reglerini girebilirsin.
          </div>
        ) : (
          <ul className="overflow-hidden rounded-3xl bg-card shadow-sm ring-1 ring-line">
            {list.map((p, i) => {
              const next = list[i - 1] // listede bir üstteki = sonraki regl
              const ongoing = info.ongoing && p.id === info.last.id
              const end = p.end
              const length = end ? diffDays(end, p.start) + 1 : ongoing ? diffDays(today, p.start) + 1 : null
              const cycle = next ? diffDays(next.start, p.start) : null
              return (
                <li key={p.id} className={i > 0 ? 'border-t border-line' : ''}>
                  <button type="button" onClick={() => onEdit(p)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-bg">
                    <span className="h-10 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-semibold text-ink">
                        {formatDate(p.start, { day: 'numeric', month: 'short' })}
                        {' – '}
                        {end ? formatDate(end, { day: 'numeric', month: 'short', year: 'numeric' }) : ongoing ? 'Devam ediyor' : 'Bitiş yok'}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted">
                        {length ? `${length} gün sürdü` : 'Süre bilinmiyor'}
                        {' · '}
                        {cycle ? `${cycle} günlük döngü` : 'Güncel döngü'}
                      </span>
                    </span>
                    <ChevronRight size={18} className="shrink-0 text-muted" />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-ink">Veriler</h2>
        <div className="flex flex-col gap-3 rounded-3xl bg-card p-4 shadow-sm ring-1 ring-line">
          <button
            type="button"
            onClick={exportData}
            className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-secondary text-sm font-semibold text-white active:scale-[0.98]"
          >
            <Download size={18} /> Verileri Dışa Aktar (JSON)
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex h-12 items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-secondary ring-1 ring-secondary/40 active:scale-[0.98]"
          >
            <Upload size={18} /> Verileri İçe Aktar
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={importData} />

          {msg && (
            <p className={`rounded-2xl px-4 py-3 text-sm ${msg.ok ? 'bg-secondary/10 text-secondary' : 'bg-accent/10 text-accent'}`}>{msg.text}</p>
          )}

          <div className="flex gap-2.5 pt-1 text-xs leading-relaxed text-muted">
            <ShieldCheck size={16} className="mt-0.5 shrink-0 text-secondary" />
            <p>
              Tüm veriler yalnızca bu cihazda saklanır, hiçbir sunucuya gönderilmez. Başlangıç tarihi 1 yıldan eski kayıtlar otomatik
              olarak silinir. İçe aktarma, mevcut kayıtların yerine geçer.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
