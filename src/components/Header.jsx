import { Moon, Sun } from 'lucide-react'

export default function Header({ theme, onToggleTheme }) {
  return (
    <header className="pt-safe sticky top-0 z-20 bg-bg/90 backdrop-blur-md">
      <div className="flex h-14 items-center justify-between px-5">
        <div className="flex items-center gap-2.5">
          <img src="/apple-touch-icon.png" alt="" className="h-8 w-8 rounded-[10px]" />
          <h1 className="text-xl font-semibold tracking-tight text-secondary">Luna</h1>
        </div>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-card text-secondary shadow-sm ring-1 ring-line transition active:scale-95"
        >
          {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
        </button>
      </div>
    </header>
  )
}
