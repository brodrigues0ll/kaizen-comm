import { cn } from '@/lib/utils'

const CATEGORY_LABELS = {
  equipamento: 'Equipamento',
  atendimento: 'Atendimento',
  limpeza: 'Limpeza',
  horarios: 'Horários',
  professores: 'Professores',
  sugestao: 'Sugestão',
  outro: 'Outro',
}

function SatisfactionDot({ avg }) {
  if (avg == null) return <span className="text-xs text-zinc-600">—</span>
  const color = avg >= 4 ? 'text-green-400' : avg >= 3 ? 'text-amber-400' : 'text-red-400'
  return <span className={cn('text-xs font-semibold tabular-nums', color)}>{avg.toFixed(1)}★</span>
}

export function CategoryChart({ data = [] }) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center py-8 text-sm text-zinc-600">
        Nenhum dado disponível.
      </div>
    )
  }

  const maxCount = Math.max(...data.map((d) => d.count), 1)

  return (
    <div className="rounded-xl border border-zinc-700 bg-zinc-800 p-5">
      <div className="flex flex-col gap-3">
        {data.map((d) => {
          const label = CATEGORY_LABELS[d.category] ?? d.category
          const barPct = Math.round((d.count / maxCount) * 100)
          const improvePct = d.withEnd > 0 ? Math.round((d.improved / d.withEnd) * 100) : null
          return (
            <div key={d.category}>
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-zinc-200">{label}</span>
                <div className="flex items-center gap-3 shrink-0">
                  <SatisfactionDot avg={d.avgSatisfaction} />
                  {improvePct != null && (
                    <span className="text-[11px] text-green-400">{improvePct}% melhorou</span>
                  )}
                  <span className="text-xs text-zinc-400 tabular-nums">{d.count}</span>
                </div>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-700">
                <div
                  className="h-2 rounded-full bg-gradient-to-r from-red-500 to-orange-400"
                  style={{ width: `${barPct}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
