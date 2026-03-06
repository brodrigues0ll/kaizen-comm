'use client'

import { useCallback, useEffect, useRef, useState, useTransition } from 'react'
import { getConversationMessages } from '@/app/actions/getConversationMessages'
import { sendMessage } from '@/app/actions/sendMessage'
import { sendFollowUp } from '@/app/actions/sendFollowUp'
import { ChatBox } from '@/components/ChatBox'
import { StatusBadge } from '@/components/StatusBadge'
import { RatingStars } from '@/components/RatingStars'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { useRouter } from 'next/navigation'

const POLLING_INTERVAL_MS = 8000

const CATEGORY_LABELS = {
  equipamento: 'Equipamento',
  atendimento: 'Atendimento',
  limpeza: 'Limpeza',
  horarios: 'Horários',
  professores: 'Professores',
  sugestao: 'Sugestão',
  outro: 'Outro',
}

const SATISFACTION_LABELS = ['Muito Ruim', 'Ruim', 'Neutro', 'Bom', 'Muito Bom']

const RESULT_OPTIONS = [
  { value: 'resolved', label: 'Problema Resolvido' },
  { value: 'partial', label: 'Parcialmente Resolvido' },
  { value: 'unresolved', label: 'Não Resolvido' },
]

const MAX_COMMENT = 500

export function StudentChatClient({
  conversationId,
  initialConversation,
  initialMessages,
}) {
  const router = useRouter()

  const [messages, setMessages] = useState(initialMessages ?? [])
  const [conversation, setConversation] = useState(initialConversation ?? {})

  // Follow-up form state
  const [satisfactionEnd, setSatisfactionEnd] = useState(0)
  const [result, setResult] = useState('')
  const [comment, setComment] = useState('')
  const [followUpSubmitted, setFollowUpSubmitted] = useState(false)
  const [followUpError, setFollowUpError] = useState('')
  const [isFollowUpPending, startFollowUpTransition] = useTransition()

  const pollingRef = useRef(null)
  const isClosed =
    conversation.status === 'closed' ||
    (conversation.status === 'resolved' && followUpSubmitted)

  // Poll for new messages and conversation updates
  const poll = useCallback(async () => {
    const res = await getConversationMessages({ conversationId })
    if (!res.success) return

    setMessages(res.data.messages)
    setConversation(res.data.conversation)
  }, [conversationId])

  useEffect(() => {
    // Start polling immediately, then repeat every POLLING_INTERVAL_MS
    pollingRef.current = setInterval(poll, POLLING_INTERVAL_MS)

    return () => {
      clearInterval(pollingRef.current)
    }
  }, [poll])

  // Stop polling once conversation is fully closed
  useEffect(() => {
    if (isClosed) {
      clearInterval(pollingRef.current)
    }
  }, [isClosed])

  async function handleSendMessage(content) {
    const res = await sendMessage({ conversationId, content })
    if (!res.success) return

    // Refresh messages after sending
    const updated = await getConversationMessages({ conversationId })
    if (updated.success) {
      setMessages(updated.data.messages)
      setConversation(updated.data.conversation)
    }
  }

  function handleSubmitFollowUp(e) {
    e.preventDefault()
    setFollowUpError('')

    if (satisfactionEnd < 1) {
      setFollowUpError('Selecione uma avaliação de 1 a 5 estrelas.')
      return
    }
    if (!result) {
      setFollowUpError('Selecione o resultado do atendimento.')
      return
    }

    startFollowUpTransition(async () => {
      const res = await sendFollowUp({
        conversationId,
        result,
        comment: comment.trim(),
        satisfactionEnd,
      })

      if (!res.success) {
        setFollowUpError(res.error ?? 'Erro ao enviar avaliação. Tente novamente.')
        return
      }

      setFollowUpSubmitted(true)
      setConversation((prev) => ({ ...prev, status: 'closed' }))
    })
  }

  const categoryLabel =
    CATEGORY_LABELS[conversation.category] ?? conversation.category ?? ''

  const attendantLabel = conversation.activeManagerName
    ? `Gestor ${conversation.activeManagerName} está atendendo`
    : 'Aguardando atendimento'

  const showFollowUp =
    conversation.status === 'resolved' && !followUpSubmitted

  const charsLeft = MAX_COMMENT - comment.length

  return (
    <div
      style={{ height: '100dvh' }}
      className="flex flex-col bg-zinc-950"
    >
      {/* Fixed header */}
      <header className="z-10 flex shrink-0 items-center gap-3 border-b border-zinc-800 bg-zinc-950/95 px-4 py-3 backdrop-blur-sm">
        <button
          type="button"
          onClick={() => router.push('/student')}
          className="flex size-9 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
          aria-label="Voltar"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-5"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <StatusBadge status={conversation.status} />
            {categoryLabel && (
              <span className="truncate text-sm font-medium text-zinc-300">
                {categoryLabel}
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-xs text-zinc-500">
            {attendantLabel}
          </p>
        </div>
      </header>

      {/* Chat area — flex-1 so it fills the remaining vertical space */}
      <div className="min-h-0 flex-1">
        <ChatBox
          messages={messages}
          onSendMessage={handleSendMessage}
          conversationStatus={conversation.status}
        />
      </div>

      {/* Follow-up section — only visible when status is 'resolved' */}
      {showFollowUp && (
        <div className="shrink-0 border-t border-zinc-800 bg-zinc-900">
          <div className="mx-auto max-w-lg px-4 py-5">
            <h2 className="mb-4 text-base font-semibold text-zinc-100">
              Como foi o atendimento?
            </h2>

            <form onSubmit={handleSubmitFollowUp} className="flex flex-col gap-4">
              {/* Star rating */}
              <div>
                <p className="mb-2 text-sm text-zinc-400">Sua satisfação final</p>
                <RatingStars
                  value={satisfactionEnd}
                  onChange={setSatisfactionEnd}
                  labels={SATISFACTION_LABELS}
                  size="md"
                />
              </div>

              {/* Result buttons */}
              <div>
                <p className="mb-2 text-sm text-zinc-400">Resultado do atendimento</p>
                <div className="flex flex-wrap gap-2">
                  {RESULT_OPTIONS.map(({ value, label }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setResult(value)}
                      className={cn(
                        'rounded-full border px-3 py-1.5 text-sm font-medium transition-colors duration-100',
                        result === value
                          ? 'border-transparent bg-linear-to-br from-red-600 to-orange-500 text-white'
                          : 'border-zinc-700 bg-zinc-800 text-zinc-300 hover:border-zinc-600 hover:text-zinc-100'
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional comment */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="follow-up-comment"
                  className="text-sm text-zinc-400"
                >
                  Comentário (opcional)
                </label>
                <Textarea
                  id="follow-up-comment"
                  value={comment}
                  onChange={(e) =>
                    setComment(e.target.value.slice(0, MAX_COMMENT))
                  }
                  placeholder="Deixe um comentário sobre o atendimento..."
                  rows={3}
                  className={cn(
                    'resize-none border-zinc-700 bg-zinc-800 text-zinc-100',
                    'placeholder:text-zinc-600 focus-visible:border-red-500/60 focus-visible:ring-red-500/20'
                  )}
                />
                <p
                  className={cn(
                    'text-right text-xs',
                    charsLeft < 50 ? 'text-amber-400' : 'text-zinc-600'
                  )}
                >
                  {charsLeft} caracteres restantes
                </p>
              </div>

              {/* Error message */}
              {followUpError && (
                <p className="rounded-lg border border-red-800/50 bg-red-950/40 px-4 py-3 text-sm text-red-400">
                  {followUpError}
                </p>
              )}

              {/* Submit button */}
              <Button
                type="submit"
                disabled={isFollowUpPending}
                className={cn(
                  'h-11 bg-linear-to-br from-red-600 to-orange-500 font-semibold text-white',
                  'hover:from-red-500 hover:to-orange-400 disabled:opacity-40'
                )}
              >
                {isFollowUpPending ? (
                  <span className="flex items-center gap-2">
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
                    Enviando...
                  </span>
                ) : (
                  'Enviar Avaliacao'
                )}
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* Thank-you banner after follow-up is submitted */}
      {followUpSubmitted && (
        <div className="shrink-0 border-t border-zinc-800 bg-green-950/40 px-4 py-4 text-center">
          <p className="text-sm font-medium text-green-400">
            Obrigado pelo feedback!
          </p>
          <p className="mt-0.5 text-xs text-zinc-500">
            Conversa encerrada. Seu retorno é muito importante para nós.
          </p>
        </div>
      )}
    </div>
  )
}
