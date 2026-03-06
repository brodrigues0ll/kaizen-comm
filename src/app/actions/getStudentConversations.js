'use server'

import connectDB from '@/lib/mongodb'
import { getStudentSession } from '@/lib/studentAuth'
import Conversation from '@/models/Conversation'
import Message from '@/models/Message'

/**
 * Lists all conversations belonging to the authenticated student.
 * Requires an authenticated student session (JWT cookie 'student_token').
 * studentId is never included in the returned data.
 *
 * @returns {{
 *   success: true,
 *   data: Array<{
 *     _id: string,
 *     status: string,
 *     category: string,
 *     satisfactionStart: number,
 *     activeManagerName: string|null,
 *     createdAt: Date,
 *     updatedAt: Date,
 *     lastMessage: { content: string, senderType: string, createdAt: Date }|null
 *   }>
 * }|{ success: false, error: string }}
 */
export async function getStudentConversations() {
  const session = await getStudentSession()
  if (!session) {
    return { success: false, error: 'Não autorizado.' }
  }

  try {
    await connectDB()

    // studentId excluded from projection — only fetch safe display fields.
    const conversations = await Conversation.find({ studentId: session.studentId })
      .sort({ updatedAt: -1 })
      .select('_id status category satisfactionStart activeManagerName createdAt updatedAt')
      .lean()

    // Fetch the last message for each conversation in parallel.
    const conversationsWithLastMessage = await Promise.all(
      conversations.map(async (conv) => {
        const lastMessage = await Message.findOne({ conversationId: conv._id })
          .sort({ createdAt: -1 })
          .select('content senderType createdAt')
          .lean()

        return {
          _id: conv._id.toString(),
          status: conv.status,
          category: conv.category,
          satisfactionStart: conv.satisfactionStart,
          activeManagerName: conv.activeManagerName ?? null,
          createdAt: conv.createdAt,
          updatedAt: conv.updatedAt,
          lastMessage: lastMessage
            ? {
                content: lastMessage.content,
                senderType: lastMessage.senderType,
                createdAt: lastMessage.createdAt,
              }
            : null,
        }
      })
    )

    return { success: true, data: conversationsWithLastMessage }
  } catch (err) {
    console.error('[getStudentConversations] Unexpected error:', err.message)
    return { success: false, error: 'Erro ao buscar conversas. Tente novamente.' }
  }
}
