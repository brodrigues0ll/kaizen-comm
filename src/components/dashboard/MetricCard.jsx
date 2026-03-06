import { cn } from '@/lib/utils'

export function MetricCard({ label, value, subtitle, accent, highlight }) {
  return (
    <div
      className={cn(
        'flex flex-col gap-1 rounded-xl border border-zinc-700 bg-zinc-800 p-5',
        accent && 'border-l-4',
        highlight && 'ring-1 ring-red-500/40'
      )}
      style={accent ? { borderLeftColor: accent } : undefined}
    >
      <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
        {label}
      </span>
      <span className="text-3xl font-bold text-zinc-100 tabular-nums">
        {value ?? '-'}
      </span>
      {subtitle && (
        <span className="text-xs text-zinc-500">{subtitle}</span>
      )}
    </div>
  )
}
