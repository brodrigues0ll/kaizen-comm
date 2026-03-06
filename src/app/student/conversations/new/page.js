'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createConversation } from '@/app/actions/createConversation'
import { RatingStars } from '@/components/RatingStars'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

const CATEGORIES = [
  { value: 'equipamento', label: 'Equipamento' },
  { value: 'atendimento', label: 'Atendimento' },
  { value: 'limpeza', label: 'Limpeza' },
  { value: 'horarios', label: 'Horários' },
  { value: 'professores', label: 'Professores' },
  { value: 'sugestao', label: 'Sugestão' },
  { value: 'outro', label: 'Outro' },
]

const SATISFACTION_LABELS = ['Muito Ruim', 'Ruim', 'Neutro', 'Bom', 'Muito Bom']

const MAX_CONTENT = 2000

export default function NewConversationPage() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const [satisfactionStart, setSatisfactionStart] = useState(0)
  const [category, setCategory] = useState('')
  const [content, setContent] = useState('')
  const [error, setError] = useState('')

  const charsLeft = MAX_CONTENT - content.length
  const canSubmit =
    !isPending &&
    satisfactionStart >= 1 &&
    category !== '' &&
    content.trim().length > 0

  function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (satisfactionStart < 1) {
      setError('Selecione sua satisfação inicial.')
      return
    }
    if (!category) {
      setError('Selecione uma categoria.')
      return
    }
    if (content.trim().length === 0) {
      setError('Escreva sua mensagem inicial.')
      return
    }

    startTransition(async () => {
      const result = await createConversation({
        content: content.trim(),
        satisfactionStart,
        category,
      })

      if (!result.success) {
        setError(result.error ?? 'Erro ao criar conversa. Tente novamente.')
        return
      }

      router.push(`/student/conversations/${result.data.conversationId}`)
    })
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-56px)] max-w-lg flex-col px-4 py-8">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <button
          type="button"
          onClick={() => router.push('/student')}
          className="flex size-9 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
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
        <h1 className="text-xl font-semibold text-zinc-100">Nova Conversa</h1>
      </div>

      {/* Form card */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {/* Step 1: Satisfaction rating */}
          <fieldset>
            <legend className="mb-3 text-sm font-medium text-zinc-300">
              Como você está se sentindo hoje?
            </legend>
            <RatingStars
              value={satisfactionStart}
              onChange={setSatisfactionStart}
              labels={SATISFACTION_LABELS}
              size="lg"
            />
          </fieldset>

          {/* Step 2: Category */}
          <fieldset>
            <legend className="mb-3 text-sm font-medium text-zinc-300">
              Qual é o assunto?
            </legend>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setCategory(value)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-sm font-medium transition-colors duration-100',
                    category === value
                      ? 'border-transparent bg-linear-to-br from-red-600 to-orange-500 text-white'
                      : 'border-zinc-700 bg-zinc-800 text-zinc-300 hover:border-zinc-600 hover:text-zinc-100'
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Step 3: Message */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="message"
              className="text-sm font-medium text-zinc-300"
            >
              Sua mensagem
            </label>
            <Textarea
              id="message"
              value={content}
              onChange={(e) => setContent(e.target.value.slice(0, MAX_CONTENT))}
              placeholder="Descreva sua dúvida, sugestão ou problema..."
              rows={5}
              className={cn(
                'resize-none border-zinc-700 bg-zinc-800 text-zinc-100',
                'placeholder:text-zinc-600 focus-visible:border-red-500/60 focus-visible:ring-red-500/20'
              )}
            />
            <p
              className={cn(
                'text-right text-xs',
                charsLeft < 100 ? 'text-amber-400' : 'text-zinc-600'
              )}
            >
              {charsLeft} caracteres restantes
            </p>
          </div>

          {/* Error */}
          {error && (
            <p className="rounded-lg border border-red-800/50 bg-red-950/40 px-4 py-3 text-sm text-red-400">
              {error}
            </p>
          )}

          {/* Submit */}
          <Button
            type="submit"
            disabled={!canSubmit}
            className={cn(
              'h-12 bg-linear-to-br from-red-600 to-orange-500 text-base font-semibold text-white',
              'hover:from-red-500 hover:to-orange-400 disabled:opacity-40'
            )}
          >
            {isPending ? (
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
              'Iniciar Conversa'
            )}
          </Button>
        </form>
      </div>
    </div>
  )
}
