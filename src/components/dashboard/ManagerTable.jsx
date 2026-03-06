import { cn } from '@/lib/utils'

function formatMs(ms) {
  if (ms == null || ms <= 0) return '—'
  const totalMin = Math.floor(ms / 60000)
  const hours = Math.floor(totalMin / 60)
  const mins = totalMin % 60
  if (hours >= 24) {
    const days = Math.floor(hours / 24)
    const remHours = hours % 24
    return remHours > 0 ? `${days}d ${remHours}h` : `${days}d`
  }
  if (hours > 0) return `${hours}h ${mins}min`
  return `${mins}min`
}

export function ManagerTable({ data = [] }) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-zinc-700 bg-zinc-800 py-8 text-sm text-zinc-600">
        Nenhum gestor com conversas ainda.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-700">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-zinc-700 bg-zinc-800">
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Gestor
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Total
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Encerradas
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Em aberto
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Nota Final Média
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Melhoraram
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800 bg-zinc-900">
          {data.map((m) => {
            const improvePct = m.withEnd > 0 ? Math.round((m.improved / m.withEnd) * 100) : null
            const avgColor =
              m.avgSatisfactionEnd == null ? 'text-zinc-500'
              : m.avgSatisfactionEnd >= 4 ? 'text-green-400'
              : m.avgSatisfactionEnd >= 3 ? 'text-amber-400'
              : 'text-red-400'
            return (
              <tr key={m.managerId ?? m.name} className="hover:bg-zinc-800/60 transition-colors">
                <td className="px-4 py-3 font-medium text-zinc-200">
                  {m.name ?? 'Sem atendente'}
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-zinc-300">{m.total}</td>
                <td className="px-4 py-3 text-right tabular-nums text-zinc-400">{m.closed}</td>
                <td className="px-4 py-3 text-right tabular-nums text-zinc-400">{m.active}</td>
                <td className={cn('px-4 py-3 text-right tabular-nums font-semibold', avgColor)}>
                  {m.avgSatisfactionEnd != null ? `${m.avgSatisfactionEnd.toFixed(1)}★` : '—'}
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-green-400">
                  {improvePct != null ? `${improvePct}%` : '—'}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
