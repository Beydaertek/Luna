import { useCallback, useEffect, useMemo, useState } from 'react'
import Header from './components/Header'
import BottomNav from './components/BottomNav'
import Onboarding from './components/Onboarding'
import TodayView from './components/TodayView'
import CalendarView from './components/CalendarView'
import HistoryView from './components/HistoryView'
import PeriodSheet from './components/PeriodSheet'
import { loadData, saveData, cleanupOld, sanitizePeriods, loadTheme, saveTheme, newId } from './lib/storage'
import { computeCycle } from './lib/cycle'
import { addDays, todayKey } from './lib/date'

// Gün değiştiğinde ve uygulama öne geldiğinde "bugün"ü yenile
function useToday() {
  const [today, setToday] = useState(todayKey)
  useEffect(() => {
    const refresh = () => setToday(todayKey())
    const onVis = () => document.visibilityState === 'visible' && refresh()
    document.addEventListener('visibilitychange', onVis)
    window.addEventListener('focus', refresh)
    const t = setInterval(refresh, 60 * 1000)
    return () => {
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('focus', refresh)
      clearInterval(t)
    }
  }, [])
  return today
}

export default function App() {
  const today = useToday()
  const [data, setData] = useState(loadData)
  const [tab, setTab] = useState('today')
  const [theme, setTheme] = useState(loadTheme)
  const [sheet, setSheet] = useState(null) // { mode:'add'|'edit', date?, period? }

  // Tema
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#131115' : '#FFF9FA')
    saveTheme(theme)
  }, [theme])

  // Her açılışta / gün değişiminde 1 yıllık temizlik
  useEffect(() => {
    setData((d) => {
      const cleaned = cleanupOld(d.periods, today)
      return cleaned.length === d.periods.length ? d : { ...d, periods: cleaned }
    })
  }, [today])

  useEffect(() => {
    saveData(data)
  }, [data])

  // Tüm değişiklikler buradan geçer: sırala + temizle + kaydet
  const commit = useCallback(
    (periods, extra = {}) => {
      setData((d) => ({ ...d, ...extra, periods: cleanupOld(sanitizePeriods(periods), todayKey()) }))
    },
    [],
  )

  const info = useMemo(() => computeCycle(data.periods, today), [data.periods, today])

  const startPeriod = () => {
    const periods = data.periods.map((p) => {
      // bitişi girilmemiş eski kaydı otomatik kapat
      if (!p.end) {
        let end = info.effectiveEnd(p)
        if (end >= today) end = addDays(today, -1)
        if (end < p.start) end = p.start
        return { ...p, end }
      }
      return p
    })
    commit([...periods, { id: newId(), start: today, end: null }])
  }

  const endPeriod = () => {
    if (!info.last) return
    commit(data.periods.map((p) => (p.id === info.last.id ? { ...p, end: today } : p)))
  }

  const savePeriod = (period) => {
    const exists = data.periods.some((p) => p.id === period.id)
    commit(exists ? data.periods.map((p) => (p.id === period.id ? period : p)) : [...data.periods, period])
    setSheet(null)
  }

  const deletePeriod = (id) => {
    commit(data.periods.filter((p) => p.id !== id))
    setSheet(null)
  }

  const openDay = (date) => {
    const found = data.periods.find((p) => date >= p.start && date <= info.effectiveEnd(p))
    setSheet(found ? { mode: 'edit', period: found } : { mode: 'add', date })
  }

  if (!data.onboarded) {
    return (
      <Frame>
        <Header theme={theme} onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))} />
        <Onboarding today={today} onDone={(periods) => commit(periods, { onboarded: true })} />
      </Frame>
    )
  }

  return (
    <Frame>
      <Header theme={theme} onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))} />
      <main className="flex-1 px-5 pb-[calc(96px+env(safe-area-inset-bottom))]">
        {tab === 'today' && <TodayView info={info} today={today} onStart={startPeriod} onEnd={endPeriod} />}
        {tab === 'calendar' && <CalendarView info={info} today={today} onDayTap={openDay} />}
        {tab === 'history' && (
          <HistoryView
            info={info}
            today={today}
            onEdit={(period) => setSheet({ mode: 'edit', period })}
            onAdd={() => setSheet({ mode: 'add', date: today })}
            onImport={(periods) => commit(periods)}
          />
        )}
      </main>
      <BottomNav tab={tab} onChange={setTab} />
      {sheet && (
        <PeriodSheet
          key={sheet.period?.id || sheet.date}
          sheet={sheet}
          info={info}
          periods={data.periods}
          today={today}
          onSave={savePeriod}
          onDelete={deletePeriod}
          onClose={() => setSheet(null)}
        />
      )}
    </Frame>
  )
}

function Frame({ children }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-bg pl-safe pr-safe sm:shadow-[0_0_40px_rgba(74,37,128,0.08)]">
      {children}
    </div>
  )
}
