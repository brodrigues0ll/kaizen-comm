'use server'

import mongoose from 'mongoose'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import connectDB from '@/lib/mongodb'
import { getStudentSession } from '@/lib/studentAuth'
import Conversation from '@/models/Conversation'
import Message from '@/models/Message'

/**
 * Retrieves all messages for a conversation.
 * Students can only access their own conversations (ownership enforced server-side).
 * Managers can access any conversation.
 * Never returns studentId or any identifying fields.
 *
 * @param {object} params
 * @param {string} params.conversationId - MongoDB ObjectId string.
 *
 * @returns {{
 *   success: true,
 *   data: {
 *     conversation: {
 *       status: string,
 *       satisfactionStart: number,
 *       category: string,
 *       activeManagerName: string|null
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
export async function getConversationMessages({ conversationId }) {
  if (!conversationId || !mongoose.Types.ObjectId.isValid(conversationId)) {
    return { success: false, error: 'ID de conversa inválido.' }
  }

  // --- Try student session first ---
  const studentSession = await getStudentSession()

  if (studentSession) {
    return _getMessagesForStudent({ conversationId, studentId: studentSession.studentId })
  }

  // --- Fall back to manager session ---
  const managerSession = await getServerSession(authOptions)

  if (managerSession?.user?.id) {
    return _getMessagesForManager({ conversationId })
  }

  return { success: false, error: 'Não autorizado.' }
}

// ---------------------------------------------------------------------------
// Private helpers
// ---------------------------------------------------------------------------

async function _getMessagesForStudent({ conversationId, studentId }) {
  try {
    await connectDB()

    // Ownership check: match both _id and studentId.
    // studentId is intentionally excluded from the projection returned to the client.
    const conversation = await Conversation.findOne({
      _id: conversationId,
      studentId: new mongoose.Types.ObjectId(studentId),
    }).select('_id status satisfactionStart category activeManagerName')

    if (!conversation) {
      return { success: false, error: 'Conversa não encontrada ou acesso negado.' }
    }

    return _buildSuccessResponse(conversation)
  } catch (err) {
    console.error('[getConversationMessages/student] Unexpected error:', err.message)
    return { success: false, error: 'Erro ao buscar mensagens. Tente novamente.' }
  }
}

async function _getMessagesForManager({ conversationId }) {
  try {
    await connectDB()

    // Managers can access any conversation; studentId excluded from projection.
    const conversation = await Conversation.findById(conversationId).select(
      '_id status satisfactionStart category activeManagerName'
    )

    if (!conversation) {
      return { success: false, error: 'Conversa não encontrada.' }
    }

    return _buildSuccessResponse(conversation)
  } catch (err) {
    console.error('[getConversationMessages/manager] Unexpected error:', err.message)
    return { success: false, error: 'Erro ao buscar mensagens. Tente novamente.' }
  }
}

async function _buildSuccessResponse(conversation) {
  const messages = await Message.find({ conversationId: conversation._id })
    .sort({ createdAt: 1 })
    .select('_id senderType senderName content createdAt')
    .lean()

  return {
    success: true,
    data: {
      conversation: {
        status: conversation.status,
        satisfactionStart: conversation.satisfactionStart,
        category: conversation.category,
        activeManagerName: conversation.activeManagerName ?? null,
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
}
