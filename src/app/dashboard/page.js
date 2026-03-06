import { fetchAllMetrics } from '@/lib/dashboard-metrics'
import { StatSection } from '@/components/dashboard/StatSection'
import { MetricCard } from '@/components/dashboard/MetricCard'
import { NpsGauge } from '@/components/dashboard/NpsGauge'
import { CategoryChart } from '@/components/dashboard/CategoryChart'
import { WeeklyChart } from '@/components/dashboard/WeeklyChart'
import { DayOfWeekChart } from '@/components/dashboard/DayOfWeekChart'
import { ManagerTable } from '@/components/dashboard/ManagerTable'
import { AlertBanner } from '@/components/dashboard/AlertBanner'
import { PeriodComparison } from '@/components/dashboard/PeriodComparison'
import { FollowUpStats } from '@/components/dashboard/FollowUpStats'
import { cn } from '@/lib/utils'

export const metadata = {
  title: 'Início - KaizenComm Dashboard',
}

export const dynamic = 'force-dynamic'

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

function formatPct(value, total) {
  if (!total) return '—'
  return `${((value / total) * 100).toFixed(1)}%`
}

function SentimentItem({ label, value, color, icon }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3">
      <div className="flex items-center gap-2">
        <span className={cn('text-lg', color)} aria-hidden="true">
          {icon}
        </span>
        <span className="text-sm text-zinc-300">{label}</span>
      </div>
      <span className="text-xl font-bold tabular-nums text-zinc-100">
        {value ?? 0}
      </span>
    </div>
  )
}

export default async function DashboardPage() {
  const metrics = await fetchAllMetrics()

  if (!metrics) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-sm text-zinc-500">
          Não foi possível carregar as métricas. Verifique a conexão com o banco.
        </p>
      </div>
    )
  }

  const totalConversations = metrics.status?.total ?? 0
  const resolutionRate = formatPct(metrics.resolution?.closed ?? 0, totalConversations)
  const impactTotal =
    (metrics.resolution?.improved ?? 0) +
    (metrics.resolution?.unchanged ?? 0) +
    (metrics.resolution?.worsened ?? 0)
  const improvementRate = formatPct(metrics.resolution?.improved ?? 0, impactTotal)

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">

        {/* Alert Banner */}
        <AlertBanner alerts={metrics.alerts} />

        {/* Section A — Resumo Executivo */}
        <StatSection id="resumo-executivo" title="Resumo Executivo">
          {/* Status cards — 5 columns */}
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            <MetricCard
              label="Novas"
              value={metrics.status?.open ?? 0}
              accent="#ef4444"
            />
            <MetricCard
              label="Em Atendimento"
              value={metrics.status?.active ?? 0}
              accent="#f59e0b"
            />
            <MetricCard
              label="Aguardando Aluno"
              value={metrics.status?.waiting_student ?? 0}
              accent="#3b82f6"
            />
            <MetricCard
              label="Resolvidas"
              value={metrics.status?.resolved ?? 0}
              accent="#22c55e"
            />
            <MetricCard
              label="Encerradas"
              value={metrics.status?.closed ?? 0}
              accent="#a78bfa"
            />
          </div>

          {/* Secondary metrics — 4 columns */}
          <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <MetricCard
              label="Total de Conversas"
              value={totalConversations}
            />
            <MetricCard
              label="Taxa de Resolução"
              value={resolutionRate}
            />
            <MetricCard
              label="Tempo Médio de Resposta"
              value={formatMs(metrics.avgFirstResponseTimeMs)}
            />
            <MetricCard
              label="Tempo Médio de Resolução"
              value={formatMs(metrics.avgResolutionTimeMs)}
            />
          </div>

          {/* NPS + satisfaction side by side */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <NpsGauge nps={metrics.satisfaction?.nps} />
            <div className="grid grid-cols-2 gap-3">
              <MetricCard
                label="Satisfação Média"
                value={metrics.satisfaction?.avgStart != null
                  ? `${metrics.satisfaction.avgStart.toFixed(1)}★`
                  : '—'}
              />
              <MetricCard
                label="Promotores"
                value={metrics.satisfaction?.promoters ?? '—'}
                accent="#22c55e"
              />
              <MetricCard
                label="Detratores"
                value={metrics.satisfaction?.detractors ?? '—'}
                accent="#ef4444"
              />
              <MetricCard
                label="Avaliações Finais"
                value={metrics.satisfaction?.withEnd ?? '—'}
              />
            </div>
          </div>
        </StatSection>

        {/* Section B — Período */}
        <StatSection id="periodo" title="Período">
          <PeriodComparison period={metrics.period} />
        </StatSection>

        {/* Section C — Análise por Categoria */}
        <StatSection id="categoria" title="Análise por Categoria">
          <CategoryChart data={metrics.byCategory} />
        </StatSection>

        {/* Section D — Volume Semanal */}
        <StatSection id="volume-semanal" title="Volume Semanal">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <WeeklyChart data={metrics.weeklyVolume} />
            <DayOfWeekChart data={metrics.byDayOfWeek} />
          </div>
        </StatSection>

        {/* Section E — Desempenho da Equipe */}
        <StatSection id="equipe" title="Desempenho da Equipe">
          <ManagerTable data={metrics.byManager} />
        </StatSection>

        {/* Section F — Engajamento dos Alunos */}
        <StatSection id="engajamento" title="Engajamento dos Alunos">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <MetricCard
              label="Total Cadastrados"
              value={metrics.students?.total ?? '—'}
            />
            <MetricCard
              label="Alunos com Conversas"
              value={metrics.students?.unique ?? '—'}
            />
            <MetricCard
              label="Alunos Recorrentes"
              value={metrics.students?.recurring ?? '—'}
            />
            <MetricCard
              label="Novos este Mês"
              value={metrics.students?.newThisMonth ?? '—'}
            />
          </div>
        </StatSection>

        {/* Section G — Satisfação Inicial */}
        <StatSection id="satisfacao-inicial" title="Satisfação Inicial">
          <div className="flex flex-col gap-2 sm:max-w-sm">
            <SentimentItem
              label="Positivos (≥4★)"
              value={metrics.satisfaction?.promoters ?? 0}
              color="text-green-400"
              icon="+"
            />
            <SentimentItem
              label="Neutros (3★)"
              value={(metrics.status?.total ?? 0) - (metrics.satisfaction?.promoters ?? 0) - (metrics.satisfaction?.detractors ?? 0)}
              color="text-zinc-400"
              icon="~"
            />
            <SentimentItem
              label="Negativos (≤2★)"
              value={metrics.satisfaction?.detractors ?? 0}
              color="text-red-400"
              icon="-"
            />
          </div>
        </StatSection>

        {/* Section H — Impacto no Atendimento */}
        <StatSection id="impacto" title="Impacto no Atendimento">
          <p className="mb-3 text-xs text-zinc-600">
            Variação entre a nota inicial e a nota final em conversas encerradas.
          </p>
          <div className="mb-4 flex flex-col gap-2 sm:max-w-sm">
            <SentimentItem
              label="Melhoraram"
              value={metrics.resolution?.improved ?? 0}
              color="text-green-400"
              icon="↑"
            />
            <SentimentItem
              label="Sem mudança"
              value={metrics.resolution?.unchanged ?? 0}
              color="text-zinc-400"
              icon="="
            />
            <SentimentItem
              label="Pioraram"
              value={metrics.resolution?.worsened ?? 0}
              color="text-red-400"
              icon="↓"
            />
          </div>
          <div className="sm:max-w-sm">
            <MetricCard
              label="Taxa de Melhoria"
              value={improvementRate}
              accent="#22c55e"
            />
          </div>
        </StatSection>

        {/* Section I — Follow-Up */}
        <StatSection id="follow-up" title="Follow-Up">
          <FollowUpStats followUp={metrics.followUp} />
        </StatSection>

      </div>
    </div>
  )
}
