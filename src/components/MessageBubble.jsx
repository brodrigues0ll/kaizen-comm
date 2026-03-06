import { cn } from '@/lib/utils'

function formatTime(dateString) {
  const date = new Date(dateString)
  return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

export function MessageBubble({ message, isOwn }) {
  const { senderType, senderName, content, createdAt } = message

  const isManager = senderType === 'manager'

  // Visual identity based on sender type
  // Manager messages: accent vermelho/laranja
  // Student messages: cinza escuro
  const bubbleClasses = cn(
    'max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm',
    isOwn
      ? isManager
        ? 'rounded-br-sm bg-linear-to-br from-red-600 to-orange-500 text-white'
        : 'rounded-br-sm bg-zinc-700 text-zinc-100'
      : isManager
        ? 'rounded-bl-sm bg-linear-to-br from-red-600 to-orange-500 text-white'
        : 'rounded-bl-sm bg-zinc-700 text-zinc-100'
  )

  const displayName = isManager
    ? `Gestor${senderName ? ` - ${senderName}` : ''}`
    : 'Aluno Anonimo'

  return (
    <div
      className={cn(
        'flex flex-col gap-1',
        isOwn ? 'items-end' : 'items-start'
      )}
    >
      <span className="px-1 text-xs font-medium text-zinc-500">
        {displayName}
      </span>

      <div className={bubbleClasses}>
        <p className="break-words whitespace-pre-wrap">{content}</p>
      </div>

      <span className="px-1 text-[11px] text-zinc-600">
        {formatTime(createdAt)}
      </span>
    </div>
  )
}
