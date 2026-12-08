// Tüm tarihler yerel saat diliminde "YYYY-MM-DD" anahtarlarıyla tutulur.
const pad = (n) => String(n).padStart(2, '0')

export const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const fromKey = (k) => {
  const [y, m, d] = k.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const todayKey = () => toKey(new Date())

export const isValidKey = (k) =>
  typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k) && toKey(fromKey(k)) === k

export const addDays = (k, n) => {
  const d = fromKey(k)
  d.setDate(d.getDate() + n)
  return toKey(d)
}

// a - b (gün)
export const diffDays = (a, b) => {
  const [y1, m1, d1] = a.split('-').map(Number)
  const [y2, m2, d2] = b.split('-').map(Number)
  return Math.round((Date.UTC(y1, m1 - 1, d1) - Date.UTC(y2, m2 - 1, d2)) / 86400000)
}

export const formatDate = (k, opts = { day: 'numeric', month: 'long', year: 'numeric' }) =>
  fromKey(k).toLocaleDateString('tr-TR', opts)

export const formatShort = (k) => formatDate(k, { day: 'numeric', month: 'short' })

export const formatWithDay = (k) => formatDate(k, { day: 'numeric', month: 'long', weekday: 'long' })
