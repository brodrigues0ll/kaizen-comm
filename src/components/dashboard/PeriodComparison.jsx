import { cn } from '@/lib/utils'

function PeriodCard({ label, current, previous, change }) {
  const isUp = change > 0
  const isDown = change < 0
  const pct = previous > 0 ? Math.round(Math.abs(change / previous) * 100) : null

  return (
    <div className="flex flex-col gap-1 rounded-xl border border-zinc-700 bg-zinc-800 p-5">
      <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">{label}</span>
      <div className="flex items-end gap-2">
        <span className="text-3xl font-bold tabular-nums text-zinc-100">{current}</span>
        {change !== 0 && (
          <span
            className={cn(
              'mb-1 flex items-center gap-0.5 text-sm font-semibold',
              isUp ? 'text-red-400' : 'text-green-400' // up = more complaints = bad; down = fewer = good
            )}
          >
            {isUp ? '↑' : '↓'}
            {pct != null ? `${pct}%` : Math.abs(change)}
          </span>
        )}
        {change === 0 && (
          <span className="mb-1 text-sm text-zinc-500">= sem mudança</span>
        )}
      </div>
      <span className="text-xs text-zinc-500">
        Período anterior: {previous}
      </span>
    </div>
  )
}

export function PeriodComparison({ period }) {
  if (!period) return null
  const { thisWeek, lastWeek, weekChange, thisMonth, lastMonth, monthChange } = period
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <PeriodCard
        label="Esta semana"
        current={thisWeek}
        previous={lastWeek}
        change={weekChange}
      />
      <PeriodCard
        label="Este mês"
        current={thisMonth}
        previous={lastMonth}
        change={monthChange}
      />
    </div>
  )
}
