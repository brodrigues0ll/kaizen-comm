import { cn } from '@/lib/utils'

export function NpsGauge({ nps }) {
  if (nps == null) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-700 bg-zinc-800 p-6 text-center">
        <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">NPS</span>
        <span className="mt-2 text-5xl font-bold text-zinc-600">–</span>
        <span className="mt-1 text-xs text-zinc-600">Dados insuficientes</span>
      </div>
    )
  }
  const color =
    nps >= 50 ? 'text-green-400' :
    nps >= 0 ? 'text-amber-400' :
    'text-red-400'
  const label =
    nps >= 75 ? 'Excelente' :
    nps >= 50 ? 'Muito bom' :
    nps >= 0 ? 'Neutro' :
    nps >= -25 ? 'Precisa melhorar' :
    'Crítico'
  const description =
    nps >= 50
      ? 'Alunos estão recomendando a academia'
      : nps >= 0
        ? 'Mais promotores do que detratores'
        : 'Mais detratores do que promotores'

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-700 bg-zinc-800 p-6 text-center">
      <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">NPS</span>
      <span className={cn('mt-2 text-5xl font-bold tabular-nums', color)}>
        {nps > 0 ? `+${nps}` : nps}
      </span>
      <span className={cn('mt-1 text-sm font-semibold', color)}>{label}</span>
      <span className="mt-1 text-xs text-zinc-500">{description}</span>
      {/* Simple range bar */}
      <div className="mt-4 w-full">
        <div className="relative h-2 w-full overflow-hidden rounded-full bg-zinc-700">
          {/* colored fill from center */}
          <div
            className={cn('absolute top-0 h-2 rounded-full', nps >= 0 ? 'bg-green-400' : 'bg-red-400')}
            style={{
              left: nps >= 0 ? '50%' : `${((nps + 100) / 200) * 100}%`,
              width: `${(Math.abs(nps) / 200) * 100}%`,
            }}
          />
          {/* center marker */}
          <div className="absolute top-0 left-1/2 h-2 w-px bg-zinc-500" />
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-zinc-600">
          <span>-100</span>
          <span>0</span>
          <span>+100</span>
        </div>
      </div>
    </div>
  )
}
