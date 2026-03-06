import { notFound } from 'next/navigation'
import { getConversationForManager } from '@/app/actions/getConversationForManager'
import { ConversationDetail } from './ConversationDetail'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }) {
  const { id } = await params
  return {
    title: `Conversa #${id.slice(-6).toUpperCase()} - KaizenComm`,
  }
}

export default async function ConversationDetailPage({ params }) {
  const { id: conversationId } = await params

  const result = await getConversationForManager({ conversationId })

  if (!result.success) {
    notFound()
  }

  const { conversation, messages } = result.data

  return (
    <div className="flex h-full flex-col">
      <ConversationDetail
        conversationId={conversationId}
        initialConversation={conversation}
        initialMessages={messages}
      />
    </div>
  )
}
