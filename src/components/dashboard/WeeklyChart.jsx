import { cn } from '@/lib/utils'

export function WeeklyChart({ data = [] }) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-zinc-700 bg-zinc-800 py-8 text-sm text-zinc-600">
        Nenhum dado disponível.
      </div>
    )
  }

  const maxCount = Math.max(...data.map((d) => d.count), 1)

  return (
    <div className="rounded-xl border border-zinc-700 bg-zinc-800 p-5">
      <div className="flex items-end gap-1.5 h-28">
        {data.map((d, i) => {
          const heightPct = Math.round((d.count / maxCount) * 100)
          const isLast = i === data.length - 1
          return (
            <div
              key={`${d.year}-${d.week}`}
              className="group relative flex flex-1 flex-col items-center justify-end"
            >
              <div
                className={cn(
                  'w-full rounded-t transition-all',
                  isLast
                    ? 'bg-gradient-to-t from-red-500 to-orange-400'
                    : 'bg-zinc-600 group-hover:bg-zinc-500'
                )}
                style={{ height: `${Math.max(heightPct, 4)}%` }}
              />
              {/* tooltip on hover */}
              <div className="absolute bottom-full mb-1 hidden group-hover:block z-10">
                <div className="rounded bg-zinc-700 px-2 py-1 text-[10px] text-zinc-200 whitespace-nowrap shadow-lg">
                  Sem. {d.week}: {d.count} conversa{d.count !== 1 ? 's' : ''}
                  {d.avgSatisfaction != null && (
                    <> · {d.avgSatisfaction.toFixed(1)}★</>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex items-center justify-between text-[10px] text-zinc-600">
        <span>{data.length > 0 ? `Sem. ${data[0]?.week}` : ''}</span>
        <span>Últimas {data.length} semanas</span>
        <span>{data.length > 0 ? `Sem. ${data[data.length - 1]?.week}` : ''}</span>
      </div>
    </div>
  )
}
