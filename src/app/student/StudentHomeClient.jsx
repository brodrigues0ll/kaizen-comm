'use client'

import { useRouter } from 'next/navigation'
import { StatusBadge } from '@/components/StatusBadge'
import { RatingStars } from '@/components/RatingStars'

const CATEGORY_LABELS = {
  equipamento: 'Equipamento',
  atendimento: 'Atendimento',
  limpeza: 'Limpeza',
  horarios: 'Horários',
  professores: 'Professores',
  sugestao: 'Sugestão',
  outro: 'Outro',
}

function formatRelativeTime(date) {
  const now = new Date()
  const then = new Date(date)
  const diffMs = now - then
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffSecs < 60) return 'agora mesmo'
  if (diffMins < 60) return `há ${diffMins} ${diffMins === 1 ? 'minuto' : 'minutos'}`
  if (diffHours < 24) return `há ${diffHours} ${diffHours === 1 ? 'hora' : 'horas'}`
  if (diffDays < 7) return `há ${diffDays} ${diffDays === 1 ? 'dia' : 'dias'}`

  return then.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}

function truncate(text, maxLength) {
  if (!text) return ''
  return text.length > maxLength ? text.slice(0, maxLength).trimEnd() + '...' : text
}

function ConversationCard({ conversation, onClick }) {
  const {
    status,
    category,
    satisfactionStart,
    activeManagerName,
    updatedAt,
    lastMessage,
  } = conversation

  const categoryLabel = CATEGORY_LABELS[category] ?? category
  const timeAgo = formatRelativeTime(updatedAt)
  const preview = lastMessage ? truncate(lastMessage.content, 80) : null

  return (
    <button
      onClick={onClick}
      className="w-full rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-left transition-colors hover:border-zinc-700 hover:bg-zinc-800/60 active:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40"
    >
      {/* Top row: status + time */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <StatusBadge status={status} />
        <span className="flex-shrink-0 text-xs text-zinc-500">{timeAgo}</span>
      </div>

      {/* Category */}
      <p className="mb-1 text-sm font-semibold text-zinc-100">{categoryLabel}</p>

      {/* Last message preview */}
      {preview ? (
        <p className="mb-2 text-sm leading-relaxed text-zinc-400 line-clamp-2">{preview}</p>
      ) : (
        <p className="mb-2 text-sm italic text-zinc-600">Nenhuma mensagem ainda.</p>
      )}

      {/* Footer: manager + rating */}
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-xs text-zinc-500">
          {activeManagerName ? `Atendido por ${activeManagerName}` : 'Aguardando atendimento'}
        </span>

        {satisfactionStart > 0 && (
          <div className="flex-shrink-0">
            <RatingStars value={satisfactionStart} readonly size="sm" />
          </div>
        )}
      </div>
    </button>
  )
}

function EmptyState({ onNewConversation }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-zinc-800">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="h-8 w-8 text-zinc-500"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z"
          />
        </svg>
      </div>
      <p className="mb-1 text-base font-medium text-zinc-300">Nenhuma conversa ainda</p>
      <p className="mb-6 text-sm text-zinc-500">
        Você ainda não tem nenhuma conversa. Clique em &ldquo;Nova Conversa&rdquo; para começar.
      </p>
      <button
        onClick={onNewConversation}
        className="flex items-center gap-2 rounded-xl bg-linear-to-br from-red-600 to-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-md transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
          className="h-4 w-4"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        Nova Conversa
      </button>
    </div>
  )
}

export function StudentHomeClient({ conversations }) {
  const router = useRouter()

  function handleNewConversation() {
    router.push('/student/conversations/new')
  }

  function handleConversationClick(id) {
    router.push(`/student/conversations/${id}`)
  }

  return (
    <div className="mx-auto max-w-lg px-4 pb-8 pt-6">
      {/* Page header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-zinc-100">Minhas Conversas</h1>
          <p className="text-sm text-zinc-500">
            {conversations.length > 0
              ? `${conversations.length} ${conversations.length === 1 ? 'conversa' : 'conversas'}`
              : 'Nenhuma conversa'}
          </p>
        </div>

        {conversations.length > 0 && (
          <button
            onClick={handleNewConversation}
            className="flex items-center gap-1.5 rounded-xl bg-linear-to-br from-red-600 to-orange-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="h-4 w-4"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Nova
          </button>
        )}
      </div>

      {/* Conversation list or empty state */}
      {conversations.length === 0 ? (
        <EmptyState onNewConversation={handleNewConversation} />
      ) : (
        <div className="flex flex-col gap-3">
          {conversations.map((conv) => (
            <ConversationCard
              key={conv._id}
              conversation={conv}
              onClick={() => handleConversationClick(conv._id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
