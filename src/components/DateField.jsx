export default function DateField({ label, value, onChange, min, max, disabled }) {
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="text-xs font-medium text-muted">{label}</span>
      <input
        type="date"
        value={value || ''}
        min={min}
        max={max}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full min-w-0 rounded-xl bg-bg px-3 text-ink ring-1 ring-line outline-none focus:ring-2 focus:ring-accent disabled:opacity-50 dark:[color-scheme:dark]"
      />
    </label>
  )
}
