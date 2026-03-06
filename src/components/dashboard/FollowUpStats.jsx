export function FollowUpStats({ followUp }) {
  if (!followUp) return null
  const { total, resolved, partial, unresolved, rate, closedWithout } = followUp

  if (total === 0) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-zinc-700 bg-zinc-800 py-8 text-sm text-zinc-600">
        Nenhum follow-up registrado ainda.
      </div>
    )
  }

  const items = [
    { label: 'Resolvido', value: resolved, color: 'bg-green-500' },
    { label: 'Parcial', value: partial, color: 'bg-amber-500' },
    { label: 'Não resolvido', value: unresolved, color: 'bg-red-500' },
  ]

  return (
    <div className="rounded-xl border border-zinc-700 bg-zinc-800 p-5">
      <div className="mb-4 flex items-baseline gap-2">
        <span className="text-3xl font-bold tabular-nums text-zinc-100">{total}</span>
        <span className="text-sm text-zinc-500">follow-ups</span>
        {rate != null && (
          <span className="ml-auto text-xs text-zinc-500">
            Taxa: <span className="font-semibold text-zinc-300">{rate.toFixed(1)}%</span> das encerradas
          </span>
        )}
      </div>
      <div className="flex flex-col gap-3">
        {items.map(({ label, value, color }) => {
          const pct = total > 0 ? Math.round((value / total) * 100) : 0
          return (
            <div key={label}>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs text-zinc-400">{label}</span>
                <span className="text-xs tabular-nums text-zinc-400">{value} ({pct}%)</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-700">
                <div className={`h-2 rounded-full ${color}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          )
        })}
      </div>
      {closedWithout > 0 && (
        <p className="mt-4 text-xs text-zinc-500">
          {closedWithout} conversa{closedWithout !== 1 ? 's' : ''} encerrada{closedWithout !== 1 ? 's' : ''} sem follow-up registrado.
        </p>
      )}
    </div>
  )
}
