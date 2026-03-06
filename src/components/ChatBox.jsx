'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { MessageBubble } from '@/components/MessageBubble'
import { cn } from '@/lib/utils'

const STATUS_MESSAGES = {
  resolved: 'Esta conversa foi marcada como resolvida.',
  closed: 'Esta conversa foi encerrada.',
  waiting_student: 'Aguardando sua resposta.',
  open: null,
  active: null,
}

function StatusBar({ status }) {
  const message = STATUS_MESSAGES[status]
  if (!message) return null

  const isPositive = status === 'resolved'

  return (
    <div
      className={cn(
        'px-4 py-2 text-center text-xs font-medium',
        isPositive
          ? 'bg-green-600/20 text-green-400'
          : status === 'waiting_student'
            ? 'bg-blue-600/20 text-blue-400'
            : 'bg-zinc-700/60 text-zinc-400'
      )}
    >
      {message}
    </div>
  )
}

export function ChatBox({
  messages = [],
  onSendMessage,
  disabled = false,
  conversationStatus,
}) {
  const [content, setContent] = useState('')
  const [isPending, startTransition] = useTransition()
  const bottomRef = useRef(null)
  const textareaRef = useRef(null)

  // Scroll to bottom whenever messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const canSend =
    !disabled &&
    !isPending &&
    content.trim().length > 0 &&
    conversationStatus !== 'resolved' &&
    conversationStatus !== 'closed'

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (canSend) handleSend()
    }
  }

  function handleSend() {
    const trimmed = content.trim()
    if (!trimmed) return

    startTransition(async () => {
      await onSendMessage?.(trimmed)
      setContent('')
      textareaRef.current?.focus()
    })
  }

  const isInputDisabled =
    disabled ||
    isPending ||
    conversationStatus === 'resolved' ||
    conversationStatus === 'closed'

  return (
    <div className="flex h-full flex-col bg-zinc-900">
      {/* Message list */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-sm text-zinc-600">
              Nenhuma mensagem ainda. Inicie a conversa.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {messages.map((message) => (
              <MessageBubble
                key={message.id ?? message._id}
                message={message}
                isOwn={message.senderType === 'student'}
              />
            ))}
          </div>
        )}
        <div ref={bottomRef} aria-hidden="true" />
      </div>

      {/* Status bar */}
      <StatusBar status={conversationStatus} />

      {/* Input area */}
      <div className="border-t border-zinc-800 bg-zinc-900 px-4 py-3">
        {isInputDisabled && conversationStatus !== 'waiting_student' ? (
          <p className="text-center text-sm text-zinc-500">
            {conversationStatus === 'resolved' || conversationStatus === 'closed'
              ? 'Conversa encerrada'
              : 'Envio desabilitado'}
          </p>
        ) : (
          <div className="flex items-end gap-2">
            <Textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Digite sua mensagem..."
              disabled={isInputDisabled}
              rows={1}
              className={cn(
                'max-h-36 min-h-11 flex-1 resize-none border-zinc-700 bg-zinc-800 text-zinc-100',
                'placeholder:text-zinc-600 focus-visible:border-red-500/60 focus-visible:ring-red-500/20',
                'disabled:cursor-not-allowed disabled:opacity-50'
              )}
            />
            <Button
              type="button"
              onClick={handleSend}
              disabled={!canSend}
              className={cn(
                'h-11 shrink-0 bg-linear-to-br from-red-600 to-orange-500',
                'text-white hover:from-red-500 hover:to-orange-400',
                'disabled:opacity-40'
              )}
            >
              {isPending ? (
                <span className="flex items-center gap-1.5">
                  <svg
                    className="size-4 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v8H4z"
                    />
                  </svg>
                  Enviando
                </span>
              ) : (
                <span className="flex items-center gap-1.5">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="size-4"
                  >
                    <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
                  </svg>
                  Enviar
                </span>
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
