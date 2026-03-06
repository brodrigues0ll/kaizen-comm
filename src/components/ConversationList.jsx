'use client'

import { cn } from '@/lib/utils'
import { StatusBadge } from '@/components/StatusBadge'
import { RatingStars } from '@/components/RatingStars'

const STATUS_DOT_CLASSES = {
  open: 'bg-red-500',
  active: 'bg-amber-400',
  waiting_student: 'bg-blue-500',
  resolved: 'bg-green-500',
  closed: 'bg-zinc-500',
}

const CATEGORY_LABELS = {
  equipamento: 'Equipamento',
  atendimento: 'Atendimento',
  limpeza: 'Limpeza',
  horarios: 'Horários',
  professores: 'Professores',
  sugestao: 'Sugestão',
  outro: 'Outro',
}

function formatRelativeTime(dateString) {
  const now = new Date()
  const date = new Date(dateString)
  const diffMs = now - date
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHr = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHr / 24)

  if (diffSec < 60) return 'agora'
  if (diffMin < 60) return `${diffMin} min atras`
  if (diffHr < 24) return `${diffHr}h atras`
  if (diffDay === 1) return 'ontem'
  return `${diffDay} dias atras`
}

function SatisfactionDelta({ start, end }) {
  if (start == null) return null
  if (end == null) {
    return <RatingStars value={start} readonly size="sm" />
  }

  const delta = end - start
  const deltaLabel =
    delta > 0
      ? `+${delta}`
      : delta < 0
        ? `${delta}`
        : '='

  const deltaClasses =
    delta > 0
      ? 'text-green-400 bg-green-500/10 border-green-500/30'
      : delta < 0
        ? 'text-red-400 bg-red-500/10 border-red-500/30'
        : 'text-zinc-400 bg-zinc-700/40 border-zinc-600/40'

  return (
    <div className="flex items-center gap-1.5">
      <RatingStars value={start} readonly size="sm" />
      <span className="text-[10px] text-zinc-600" aria-hidden="true">→</span>
      <RatingStars value={end} readonly size="sm" />
      <span
        className={cn(
          'rounded border px-1 py-0.5 text-[10px] font-bold tabular-nums leading-none',
          deltaClasses
        )}
        aria-label={`Variação de satisfação: ${deltaLabel} estrela${Math.abs(delta) !== 1 ? 's' : ''}`}
      >
        {deltaLabel}
      </span>
    </div>
  )
}

function ConversationCard({ conversation, isActive, onClick }) {
  const {
    _id,
    status,
    category,
    satisfactionStart,
    satisfactionEnd,
    activeManagerName,
    updatedAt,
    createdAt,
  } = conversation

  const dotClass = STATUS_DOT_CLASSES[status] ?? STATUS_DOT_CLASSES.closed
  const categoryLabel = CATEGORY_LABELS[category] ?? category
  const timeLabel = formatRelativeTime(updatedAt ?? createdAt)

  return (
    <button
      type="button"
      onClick={() => onClick?.(_id)}
      className={cn(
        'w-full min-h-11 text-left px-4 py-3 border-b border-zinc-800 transition-colors duration-100',
        'hover:bg-zinc-800/60 focus-visible:outline-none focus-visible:bg-zinc-800/60',
        isActive ? 'bg-zinc-800 border-l-2 border-l-red-500' : 'border-l-2 border-l-transparent'
      )}
    >
      <div className="flex items-start justify-between gap-3">
        {/* Left: status dot + category */}
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={cn('size-2.5 shrink-0 rounded-full mt-0.5', dotClass)}
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-zinc-100">
              {categoryLabel}
            </p>
            <p className="mt-0.5 truncate text-xs text-zinc-500">
              {activeManagerName ? `Atendido por ${activeManagerName}` : 'Sem atendente'}
            </p>
          </div>
        </div>

        {/* Right: time + status badge */}
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <span className="text-[11px] text-zinc-600">{timeLabel}</span>
          <StatusBadge status={status} />
        </div>
      </div>

      {/* Satisfaction rating (with delta when conversation is closed) */}
      {satisfactionStart != null && (
        <div className="mt-2 pl-4">
          <SatisfactionDelta start={satisfactionStart} end={satisfactionEnd} />
        </div>
      )}
    </button>
  )
}

export function ConversationList({
  conversations = [],
  onSelect,
  activeId,
  filter = 'all',
}) {
  const filtered =
    filter === 'all'
      ? conversations
      : conversations.filter((c) => c.status === filter)

  if (filtered.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center py-12 text-sm text-zinc-600">
        Nenhuma conversa encontrada.
      </div>
    )
  }

  return (
    <div className="flex flex-col overflow-y-auto" role="list">
      {filtered.map((conversation) => (
        <div key={conversation._id} role="listitem">
          <ConversationCard
            conversation={conversation}
            isActive={conversation._id === activeId}
            onClick={onSelect}
          />
        </div>
      ))}
    </div>
  )
}
