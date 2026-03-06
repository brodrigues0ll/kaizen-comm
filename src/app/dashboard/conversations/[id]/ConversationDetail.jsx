'use client'

import { useCallback, useEffect, useRef, useState, useTransition } from 'react'
import { useSession } from 'next-auth/react'
import { ChatBox } from '@/components/ChatBox'
import { StatusBadge } from '@/components/StatusBadge'
import { RatingStars } from '@/components/RatingStars'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { sendMessage } from '@/app/actions/sendMessage'
import { resolveConversation } from '@/app/actions/resolveConversation'
import { closeConversation } from '@/app/actions/closeConversation'
import { getConversationForManager } from '@/app/actions/getConversationForManager'

const POLL_INTERVAL_MS = 15_000
const TERMINAL_STATUSES = new Set(['closed'])

const CATEGORY_LABELS = {
  equipamento: 'Equipamento',
  atendimento: 'Atendimento',
  limpeza: 'Limpeza',
  horarios: 'Horarios',
  professores: 'Professores',
  sugestao: 'Sugestao',
  outro: 'Outro',
}

export function ConversationDetail({
  conversationId,
  initialConversation,
  initialMessages,
}) {
  const { data: session } = useSession()
  const [conversation, setConversation] = useState(initialConversation)
  const [messages, setMessages] = useState(initialMessages ?? [])
  const [actionError, setActionError] = useState('')
  const [isPendingResolve, startResolveTransition] = useTransition()
  const [isPendingClose, startCloseTransition] = useTransition()
  const pollingRef = useRef(null)
  const statusRef = useRef(conversation?.status)

  const fetchData = useCallback(async () => {
    const res = await getConversationForManager({ conversationId })
    if (res.success) {
      setMessages(res.data.messages)
      setConversation(res.data.conversation)
      statusRef.current = res.data.conversation?.status
    }
  }, [conversationId])

  // Start polling once on mount; the interval self-terminates when status is terminal
  useEffect(() => {
    if (TERMINAL_STATUSES.has(statusRef.current)) return

    pollingRef.current = setInterval(() => {
      if (TERMINAL_STATUSES.has(statusRef.current)) {
        clearInterval(pollingRef.current)
        return
      }
      fetchData()
    }, POLL_INTERVAL_MS)

    return () => clearInterval(pollingRef.current)
  }, [fetchData])

  async function handleSendMessage(content) {
    if (!session?.user) return

    const res = await sendMessage({
      conversationId,
      content,
    })

    if (res.success) {
      await fetchData()
    }
  }

  function handleResolve() {
    if (!session?.user?.id) return
    setActionError('')
    startResolveTransition(async () => {
      const res = await resolveConversation({
        conversationId,
      })
      if (res.success) {
        await fetchData()
      } else {
        setActionError(res.error ?? 'Erro ao resolver conversa.')
      }
    })
  }

  function handleClose() {
    if (!session?.user?.id) return
    setActionError('')
    startCloseTransition(async () => {
      const res = await closeConversation({
        conversationId,
      })
      if (res.success) {
        setConversation((prev) => ({ ...prev, status: 'closed' }))
      } else {
        setActionError(res.error ?? 'Erro ao encerrar conversa.')
      }
    })
  }

  const isClosed = conversation?.status === 'closed'
  const isResolved = conversation?.status === 'resolved'

  // Determine if another manager is handling this conversation
  const otherManagerAttending =
    conversation?.activeManagerName &&
    conversation?.activeManagerId &&
    session?.user?.id &&
    conversation.activeManagerId !== session.user.id

  const categoryLabel =
    CATEGORY_LABELS[conversation?.category] ?? conversation?.category ?? 'Geral'

  return (
    <div className="flex h-full flex-col">
      {/* Conversation header */}
      <div className="shrink-0 border-b border-zinc-800 bg-zinc-950 px-4 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={conversation?.status} />
            <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs font-medium text-zinc-300">
              {categoryLabel}
            </span>
            {conversation?.satisfactionStart != null && (
              <RatingStars
                value={conversation.satisfactionStart}
                readonly
                size="sm"
              />
            )}
            {conversation?.satisfactionEnd != null && (() => {
              const delta = conversation.satisfactionEnd - (conversation.satisfactionStart ?? 0)
              const deltaLabel = delta > 0 ? `+${delta}` : delta < 0 ? `${delta}` : '='
              const deltaClasses =
                delta > 0
                  ? 'text-green-400 bg-green-500/10 border-green-500/30'
                  : delta < 0
                    ? 'text-red-400 bg-red-500/10 border-red-500/30'
                    : 'text-zinc-400 bg-zinc-700/40 border-zinc-600/40'
              return (
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-zinc-600" aria-hidden="true">→</span>
                  <RatingStars value={conversation.satisfactionEnd} readonly size="sm" />
                  <span
                    className={cn('rounded border px-1.5 py-0.5 text-xs font-bold tabular-nums leading-none', deltaClasses)}
                    title="Variação de satisfação"
                  >
                    {deltaLabel}
                  </span>
                </div>
              )
            })()}
          </div>
          {conversation?.activeManagerName && (
            <span className="text-xs text-zinc-500">
              Atendido por{' '}
              <span className="font-medium text-zinc-300">
                {conversation.activeManagerName}
              </span>
            </span>
          )}
        </div>

        {/* Warning if another manager is attending */}
        {otherManagerAttending && (
          <div
            className="mt-3 flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2"
            role="alert"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="size-4 shrink-0 text-amber-400"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 1.994-.29 4.499-2.599 4.499H4.645c-2.309 0-3.752-2.505-2.598-4.499L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z"
                clipRule="evenodd"
              />
            </svg>
            <p className="text-xs text-amber-300">
              {conversation.activeManagerName} está atendendo esta conversa
            </p>
          </div>
        )}
        {isResolved && conversation?.satisfactionEnd == null && (
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="size-4 shrink-0 text-blue-400"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm8.706-1.442c1.146-.573 2.437.463 2.126 1.706l-.709 2.836.042-.02a.75.75 0 01.67 1.34l-.04.022c-1.147.573-2.438-.463-2.127-1.706l.71-2.836-.042.02a.75.75 0 11-.671-1.34l.041-.022zM12 9a.75.75 0 100-1.5.75.75 0 000 1.5z"
                clipRule="evenodd"
              />
            </svg>
            <p className="text-xs text-blue-300">
              Aguardando avaliação final do aluno
            </p>
          </div>
        )}
      </div>

      {/* Chat area */}
      <div className="flex-1 overflow-hidden">
        <ChatBox
          messages={messages}
          onSendMessage={handleSendMessage}
          conversationStatus={conversation?.status}
        />
      </div>

      {/* Action buttons — hidden only when fully closed */}
      {!isClosed && (
        <div className="shrink-0 border-t border-zinc-800 bg-zinc-950 px-4 py-3">
          {actionError && (
            <p className="mb-2 text-sm text-red-400" role="alert">
              {actionError}
            </p>
          )}
          {!isResolved ? (
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                onClick={handleResolve}
                disabled={isPendingResolve || isPendingClose}
                className={cn(
                  'min-h-11 flex-1 border border-green-500/40 bg-green-500/10 text-green-400',
                  'hover:bg-green-500/20 disabled:opacity-40'
                )}
                variant="ghost"
                aria-label="Marcar conversa como resolvida"
              >
                {isPendingResolve ? 'Resolvendo...' : 'Marcar como Resolvido'}
              </Button>
              <Button
                type="button"
                onClick={handleClose}
                disabled={isPendingResolve || isPendingClose}
                className={cn(
                  'min-h-11 flex-1 border border-zinc-600 bg-zinc-800 text-zinc-300',
                  'hover:bg-zinc-700 disabled:opacity-40'
                )}
                variant="ghost"
                aria-label="Encerrar esta conversa"
              >
                {isPendingClose ? 'Encerrando...' : 'Encerrar Conversa'}
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              onClick={handleClose}
              disabled={isPendingClose}
              className={cn(
                'min-h-11 w-full border border-zinc-600 bg-zinc-800 text-zinc-300',
                'hover:bg-zinc-700 disabled:opacity-40'
              )}
              variant="ghost"
              aria-label="Encerrar esta conversa sem aguardar avaliacao"
            >
              {isPendingClose ? 'Encerrando...' : 'Encerrar sem aguardar avaliação'}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
