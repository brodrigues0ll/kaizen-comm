import { notFound } from 'next/navigation'
import { getConversationMessages } from '@/app/actions/getConversationMessages'
import { StudentChatClient } from './StudentChatClient'

export const metadata = {
  title: 'Conversa — KaizenComm',
}

export default async function ConversationPage({ params }) {
  const { id } = await params

  const result = await getConversationMessages({ conversationId: id })

  if (!result.success) {
    notFound()
  }

  const { conversation, messages } = result.data

  return (
    <StudentChatClient
      conversationId={id}
      initialConversation={conversation}
      initialMessages={messages}
    />
  )
}
