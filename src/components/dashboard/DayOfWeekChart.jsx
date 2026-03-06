const DAY_NAMES = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

export function DayOfWeekChart({ data = [] }) {
  // data: [{ day: 1..7, count }] (1=Sunday)
  const maxCount = Math.max(...data.map((d) => d.count), 1)

  // Build full 7-day array, filling gaps with 0
  const byDay = Array.from({ length: 7 }, (_, i) => {
    const found = data.find((d) => d.day === i + 1)
    return { day: i + 1, count: found?.count ?? 0 }
  })

  return (
    <div className="rounded-xl border border-zinc-700 bg-zinc-800 p-5">
      <div className="flex flex-col gap-2">
        {byDay.map(({ day, count }) => {
          const pct = Math.round((count / maxCount) * 100)
          return (
            <div key={day} className="flex items-center gap-3">
              <span className="w-7 text-right text-xs font-medium text-zinc-400">
                {DAY_NAMES[day - 1]}
              </span>
              <div className="flex-1 h-2 rounded-full bg-zinc-700 overflow-hidden">
                <div
                  className="h-2 rounded-full bg-zinc-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="w-6 text-right text-xs tabular-nums text-zinc-500">{count}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
