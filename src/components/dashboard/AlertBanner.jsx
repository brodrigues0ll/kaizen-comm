import { cn } from '@/lib/utils'

function Alert({ color, icon, label, count, description }) {
  const classes = {
    red: 'border-red-500/30 bg-red-500/10 text-red-300',
    amber: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    blue: 'border-blue-500/30 bg-blue-500/10 text-blue-300',
  }
  return (
    <div className={cn('flex items-start gap-3 rounded-lg border px-4 py-3', classes[color])}>
      <span className="mt-0.5 text-lg" aria-hidden="true">{icon}</span>
      <div>
        <p className="font-semibold">{count} {label}</p>
        <p className="mt-0.5 text-xs opacity-80">{description}</p>
      </div>
    </div>
  )
}

export function AlertBanner({ alerts }) {
  const { staleOpen = 0, noManagerReply = 0, resolvedAwaitingRating = 0 } = alerts ?? {}

  const hasAlerts = staleOpen > 0 || noManagerReply > 0 || resolvedAwaitingRating > 0
  if (!hasAlerts) return null

  return (
    <div className="mb-8 flex flex-col gap-2">
      {staleOpen > 0 && (
        <Alert
          color="red"
          icon="⚠️"
          count={staleOpen}
          label={`conversa${staleOpen !== 1 ? 's' : ''} sem resposta há mais de 48h`}
          description="Alunos podem estar frustrados. Priorize o atendimento."
        />
      )}
      {noManagerReply > 0 && (
        <Alert
          color="amber"
          icon="💬"
          count={noManagerReply}
          label={`conversa${noManagerReply !== 1 ? 's' : ''} sem nenhuma resposta do gestor`}
          description="Estas conversas ainda não receberam sequer uma mensagem da equipe."
        />
      )}
      {resolvedAwaitingRating > 0 && (
        <Alert
          color="blue"
          icon="⭐"
          count={resolvedAwaitingRating}
          label={`conversa${resolvedAwaitingRating !== 1 ? 's' : ''} aguardando avaliação final do aluno`}
          description="O aluno ainda não deu a nota final. O gestor pode encerrar manualmente."
        />
      )}
    </div>
  )
}
