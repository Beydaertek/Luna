import { addDays, diffDays } from './date.js'

export const DEFAULT_CYCLE = 28
export const DEFAULT_PERIOD = 5
export const MAX_PERIOD_DAYS = 15 // bir regl kaydı en fazla bu kadar gün sürebilir
const MIN_CYCLE = 15
const MAX_CYCLE = 60
const SAMPLE = 6 // son 6 döngü

const mean = (arr) => arr.reduce((s, n) => s + n, 0) / arr.length

/**
 * Tüm döngü istatistiklerini ve bugünkü durumu hesaplar.
 * periods: tarihe göre sıralı [{id,start,end}]
 */
export function computeCycle(periods, today) {
  const sorted = [...periods].sort((a, b) => (a.start < b.start ? -1 : 1))

  const cycleLens = []
  for (let i = 1; i < sorted.length; i++) {
    const len = diffDays(sorted[i].start, sorted[i - 1].start)
    if (len >= MIN_CYCLE && len <= MAX_CYCLE) cycleLens.push(len)
  }
  const recentCycles = cycleLens.slice(-SAMPLE)

  const periodLens = sorted
    .filter((p) => p.end)
    .map((p) => diffDays(p.end, p.start) + 1)
    .filter((n) => n >= 1 && n <= MAX_PERIOD_DAYS)
  const recentPeriods = periodLens.slice(-SAMPLE)

  const avgCycle = recentCycles.length ? Math.round(mean(recentCycles)) : DEFAULT_CYCLE
  const avgPeriod = recentPeriods.length ? Math.round(mean(recentPeriods)) : DEFAULT_PERIOD
  const cycleIsDefault = recentCycles.length === 0
  const periodIsDefault = recentPeriods.length === 0

  const last = sorted[sorted.length - 1] || null

  // Bitiş girilmemiş kayıtların görüntülenecek bitişi
  const effectiveEnd = (p) => {
    if (p.end) return p.end
    const auto = addDays(p.start, avgPeriod - 1)
    if (p === last && diffDays(today, p.start) < MAX_PERIOD_DAYS) {
      return today > auto ? today : auto // devam ediyor
    }
    return auto
  }

  const base = {
    sorted,
    avgCycle,
    avgPeriod,
    cycleIsDefault,
    periodIsDefault,
    effectiveEnd,
    last,
  }

  if (!last) {
    return { ...base, status: 'empty', nextStart: null, predictions: [] }
  }

  const sinceStart = diffDays(today, last.start)
  const ongoing = !last.end && sinceStart >= 0 && sinceStart < MAX_PERIOD_DAYS
  const nextStart = addDays(last.start, avgCycle)
  const daysUntil = diffDays(nextStart, today)
  const cycleDay = sinceStart + 1

  let status
  if (ongoing) status = 'period'
  else if (daysUntil < 0) status = 'late'
  else status = 'upcoming'

  // Gelecek tahminler (6 döngü). Gecikmede ilk tahmin bugünden başlar.
  const predictions = []
  let pStart = status === 'late' ? today : nextStart
  for (let i = 0; i < 6; i++) {
    const s = i === 0 ? pStart : addDays(predictions[i - 1].start, avgCycle)
    predictions.push({
      start: s,
      end: addDays(s, avgPeriod - 1),
      ovulation: addDays(s, -14),
    })
  }

  return {
    ...base,
    status,
    ongoing,
    cycleDay,
    periodDay: cycleDay,
    nextStart: predictions[0].start,
    daysUntil: Math.max(daysUntil, 0),
    lateDays: status === 'late' ? -daysUntil : 0,
    predictions,
  }
}

/**
 * Takvim için gün -> durum haritası.
 * period: gerçekleşen, predicted: tahmini regl, ovulation: yumurtlama günü, fertile: yumurtlama dönemi
 */
export function buildDayMap(info, today) {
  const map = new Map()
  const set = (k, v) => {
    if (!map.has(k)) map.set(k, v)
  }

  for (const p of info.sorted) {
    const end = info.effectiveEnd(p)
    const realEnd = info.ongoing && p === info.last ? today : end
    for (let k = p.start; k <= realEnd; k = addDays(k, 1)) map.set(k, { type: 'period', period: p })
    // devam eden reglin kalan tahmini günleri
    if (realEnd < end) {
      for (let k = addDays(realEnd, 1); k <= end; k = addDays(k, 1)) set(k, { type: 'predicted' })
    }
  }

  for (const pr of info.predictions) {
    for (let k = pr.start; k <= pr.end; k = addDays(k, 1)) set(k, { type: 'predicted' })
  }

  // Yumurtlama: tahmini regl başlangıcından 14 gün önce, ±2 gün dönem
  const lastStart = info.last?.start
  for (const pr of info.predictions) {
    for (let i = -2; i <= 2; i++) {
      const k = addDays(pr.ovulation, i)
      if (lastStart && k <= lastStart) continue
      const cur = map.get(k)
      const kind = i === 0 ? 'ovulation' : 'fertile'
      if (!cur) map.set(k, { type: kind })
      else if (!cur.dot) map.set(k, { ...cur, dot: kind })
    }
  }
  return map
}

/** Kayıt doğrulama. Hata metni döndürür, geçerliyse null. */
export function validatePeriod({ start, end }, periods, today, editingId = null) {
  if (!start) return 'Başlangıç tarihi seçin.'
  if (start > today) return 'Başlangıç tarihi gelecekte olamaz.'
  if (end) {
    if (end < start) return 'Bitiş tarihi başlangıçtan önce olamaz.'
    if (end > today) return 'Bitiş tarihi gelecekte olamaz.'
    if (diffDays(end, start) + 1 > MAX_PERIOD_DAYS) return `Bir regl kaydı en fazla ${MAX_PERIOD_DAYS} gün olabilir.`
  }
  const myEnd = end || addDays(start, DEFAULT_PERIOD - 1)
  for (const p of periods) {
    if (p.id === editingId) continue
    const pEnd = p.end || addDays(p.start, DEFAULT_PERIOD - 1)
    if (start <= pEnd && myEnd >= p.start) return 'Bu tarihler başka bir regl kaydıyla çakışıyor.'
  }
  return null
}
