import connectDB from '@/lib/mongodb'
import Conversation from '@/models/Conversation'
import { ConversationListPage } from './ConversationListPage'

export const metadata = {
  title: 'Conversas - KaizenComm Dashboard',
}

export const dynamic = 'force-dynamic'

async function fetchConversations() {
  try {
    await connectDB()

    const conversations = await Conversation.find()
      .sort({ updatedAt: -1 })
      .select(
        '_id status category satisfactionStart satisfactionEnd activeManagerId activeManagerName createdAt updatedAt'
      )
      .lean()

    return conversations.map((c) => ({
      _id: c._id.toString(),
      status: c.status,
      category: c.category,
      satisfactionStart: c.satisfactionStart,
      satisfactionEnd: c.satisfactionEnd ?? null,
      activeManagerId: c.activeManagerId?.toString() ?? null,
      activeManagerName: c.activeManagerName ?? null,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
    }))
  } catch (err) {
    console.error('[conversations/page] fetchConversations error:', err.message)
    return []
  }
}

export default async function ConversationsPage() {
  const conversations = await fetchConversations()

  return (
    <div className="flex h-full flex-col">
      <div className="shrink-0 border-b border-zinc-800 px-4 py-4 sm:px-6">
        <h1 className="text-xl font-bold text-zinc-100">Conversas</h1>
        <p className="mt-0.5 text-sm text-zinc-500">
          {conversations.length} conversa{conversations.length !== 1 ? 's' : ''} no total
        </p>
      </div>

      <div className="flex-1 overflow-hidden">
        <ConversationListPage conversations={conversations} />
      </div>
    </div>
  )
}
