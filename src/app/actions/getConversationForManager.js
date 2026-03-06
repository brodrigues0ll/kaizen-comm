'use server'

import mongoose from 'mongoose'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import connectDB from '@/lib/mongodb'
import Conversation from '@/models/Conversation'
import Message from '@/models/Message'

/**
 * Retrieves a conversation and its messages for manager use.
 * Requires an authenticated manager session.
 * Never returns studentId or any student-identifying fields.
 *
 * @param {object} params
 * @param {string} params.conversationId - MongoDB ObjectId string.
 *
 * @returns {{
 *   success: true,
 *   data: {
 *     conversation: {
 *       _id: string,
 *       status: string,
 *       category: string,
 *       satisfactionStart: number,
 *       activeManagerId: string|null,
 *       activeManagerName: string|null,
 *       createdAt: Date,
 *       updatedAt: Date
 *     },
 *     messages: Array<{
 *       _id: string,
 *       senderType: string,
 *       senderName: string,
 *       content: string,
 *       createdAt: Date
 *     }>
 *   }
 * }|{ success: false, error: string }}
 */
export async function getConversationForManager({ conversationId }) {
  // --- Authentication check ---
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return { success: false, error: 'Não autorizado.' }
  }

  if (!conversationId || !mongoose.Types.ObjectId.isValid(conversationId)) {
    return { success: false, error: 'ID de conversa inválido.' }
  }

  try {
    await connectDB()

    // Explicitly exclude studentId from the projection — managers must not see it.
    const conversation = await Conversation.findById(conversationId).select(
      '_id status category satisfactionStart satisfactionEnd activeManagerId activeManagerName createdAt updatedAt'
    )

    if (!conversation) {
      return { success: false, error: 'Conversa não encontrada.' }
    }

    const messages = await Message.find({ conversationId: conversation._id })
      .sort({ createdAt: 1 })
      .select('_id senderType senderName content createdAt')
      .lean()

    return {
      success: true,
      data: {
        conversation: {
          _id: conversation._id.toString(),
          status: conversation.status,
          category: conversation.category,
          satisfactionStart: conversation.satisfactionStart,
          satisfactionEnd: conversation.satisfactionEnd ?? null,
          activeManagerId: conversation.activeManagerId?.toString() ?? null,
          activeManagerName: conversation.activeManagerName ?? null,
          createdAt: conversation.createdAt,
          updatedAt: conversation.updatedAt,
        },
        messages: messages.map((m) => ({
          _id: m._id.toString(),
          senderType: m.senderType,
          senderName: m.senderName,
          content: m.content,
          createdAt: m.createdAt,
        })),
      },
    }
  } catch (err) {
    console.error('[getConversationForManager] Unexpected error:', err.message)
    return { success: false, error: 'Erro ao buscar conversa. Tente novamente.' }
  }
}
