import { CalendarDays, History, Sparkles } from 'lucide-react'

const TABS = [
  { id: 'today', label: 'Bugün', Icon: Sparkles },
  { id: 'calendar', label: 'Takvim', Icon: CalendarDays },
  { id: 'history', label: 'Geçmiş', Icon: History },
]

export default function BottomNav({ tab, onChange }) {
  return (
    <nav className="fixed bottom-0 left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 border-t border-line bg-card/95 backdrop-blur-md">
      <div className="pb-safe pl-safe pr-safe grid grid-cols-3">
        {TABS.map(({ id, label, Icon }) => {
          const active = tab === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium transition ${
                active ? 'text-accent' : 'text-muted'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              <Icon size={22} strokeWidth={active ? 2.4 : 1.8} />
              {label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
