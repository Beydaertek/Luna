import { isValidKey, diffDays, todayKey } from './date.js'

const DATA_KEY = 'luna-data-v1'
const THEME_KEY = 'luna-theme'
export const RETENTION_DAYS = 365

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

export const sanitizePeriods = (list) => {
  if (!Array.isArray(list)) return []
  return list
    .filter((p) => p && isValidKey(p.start) && (p.end == null || (isValidKey(p.end) && p.end >= p.start)))
    .map((p) => ({ id: typeof p.id === 'string' ? p.id : uid(), start: p.start, end: p.end ?? null }))
    .sort((a, b) => (a.start < b.start ? -1 : 1))
}

// Başlangıç tarihi bugünden 365 günden eski kayıtları sessizce sil.
export const cleanupOld = (periods, today = todayKey()) =>
  periods.filter((p) => diffDays(today, p.start) <= RETENTION_DAYS)

export const loadData = () => {
  try {
    const raw = localStorage.getItem(DATA_KEY)
    if (!raw) return { periods: [], onboarded: false }
    const d = JSON.parse(raw)
    return { periods: cleanupOld(sanitizePeriods(d.periods)), onboarded: !!d.onboarded }
  } catch {
    return { periods: [], onboarded: false }
  }
}

export const saveData = (data) => {
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify({ version: 1, ...data }))
  } catch {
    /* depolama dolu veya gizli mod: sessizce geç */
  }
}

export const loadTheme = () => {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export const saveTheme = (t) => {
  try {
    localStorage.setItem(THEME_KEY, t)
  } catch {
    /* yoksay */
  }
}

export const newId = uid

export const buildExport = (periods) => ({
  app: 'luna',
  version: 1,
  exportedAt: new Date().toISOString(),
  periods: periods.map(({ start, end }) => ({ start, end })),
})

// İçe aktarılan JSON'u doğrula; hatalıysa Error fırlatır.
export const parseImport = (text) => {
  let d
  try {
    d = JSON.parse(text)
  } catch {
    throw new Error('Dosya okunamadı. Geçerli bir Luna JSON dosyası seçin.')
  }
  const list = Array.isArray(d) ? d : d?.periods
  if (!Array.isArray(list)) throw new Error('Dosyada regl kaydı bulunamadı.')
  return sanitizePeriods(list)
}
