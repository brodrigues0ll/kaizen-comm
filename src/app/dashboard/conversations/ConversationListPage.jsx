'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ConversationList } from '@/components/ConversationList'
import { cn } from '@/lib/utils'

const FILTERS = [
  { value: 'all', label: 'Todas' },
  { value: 'open', label: 'Novos' },
  { value: 'active', label: 'Em Atendimento' },
  { value: 'waiting_student', label: 'Aguardando Aluno' },
  { value: 'resolved', label: 'Resolvidos' },
  { value: 'closed', label: 'Encerrados' },
]

export function ConversationListPage({ conversations, activeConversationId }) {
  const router = useRouter()
  const [filter, setFilter] = useState('all')

  function handleSelect(id) {
    router.push(`/dashboard/conversations/${id}`)
  }

  return (
    <div className="flex h-full flex-col">
      {/* Filter tabs — horizontal scroll on mobile */}
      <div
        className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-zinc-800 bg-zinc-950 px-4 py-3 scrollbar-none"
        role="tablist"
        aria-label="Filtrar conversas por status"
      >
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            role="tab"
            aria-selected={filter === f.value}
            onClick={() => setFilter(f.value)}
            className={cn(
              'shrink-0 min-h-9 rounded-full px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
              filter === f.value
                ? 'bg-red-500/20 text-red-400'
                : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto" role="tabpanel">
        <ConversationList
          conversations={conversations}
          onSelect={handleSelect}
          activeId={activeConversationId}
          filter={filter}
        />
      </div>
    </div>
  )
}
