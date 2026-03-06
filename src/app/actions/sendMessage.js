'use server'

import mongoose from 'mongoose'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import connectDB from '@/lib/mongodb'
import { getStudentSession } from '@/lib/studentAuth'
import Conversation from '@/models/Conversation'
import Message from '@/models/Message'

/**
 * Sends a message inside an existing conversation.
 * Determines the sender automatically from the server-side session —
 * no senderType or identity is accepted from the client.
 *
 * Student path: authenticated via 'student_token' JWT cookie.
 * Manager path: authenticated via NextAuth session.
 *
 * @param {object} params
 * @param {string} params.conversationId - MongoDB ObjectId string.
 * @param {string} params.content        - Message body (1–2000 chars).
 *
 * @returns {{ success: true, data: { messageId: string } }
 *          |{ success: false, error: string }}
 */
export async function sendMessage({ conversationId, content }) {
  // --- Try student session first ---
  const studentSession = await getStudentSession()

  if (studentSession) {
    return _sendStudentMessage({ conversationId, content, studentId: studentSession.studentId })
  }

  // --- Fall back to manager session ---
  const managerSession = await getServerSession(authOptions)

  if (managerSession?.user?.id && managerSession?.user?.name) {
    return _sendManagerMessage({
      conversationId,
      content,
      managerId: managerSession.user.id,
      managerName: managerSession.user.name,
    })
  }

  return { success: false, error: 'Não autorizado.' }
}

// ---------------------------------------------------------------------------
// Private helpers
// ---------------------------------------------------------------------------

async function _sendStudentMessage({ conversationId, content, studentId }) {
  if (!conversationId || !mongoose.Types.ObjectId.isValid(conversationId)) {
    return { success: false, error: 'ID de conversa inválido.' }
  }

  if (!content || typeof content !== 'string' || content.trim().length === 0) {
    return { success: false, error: 'O conteúdo da mensagem não pode ser vazio.' }
  }

  if (content.trim().length > 2000) {
    return { success: false, error: 'A mensagem não pode ultrapassar 2000 caracteres.' }
  }

  try {
    await connectDB()

    // Ownership check: match both _id and studentId so students cannot
    // write into each other's conversations.
    const conversation = await Conversation.findOne({
      _id: conversationId,
      studentId: new mongoose.Types.ObjectId(studentId),
    }).select('_id status')

    if (!conversation) {
      return { success: false, error: 'Conversa não encontrada ou acesso negado.' }
    }

    if (conversation.status === 'closed') {
      return { success: false, error: 'Esta conversa está encerrada e não aceita novas mensagens.' }
    }

    const message = await Message.create({
      conversationId: conversation._id,
      senderType: 'student',
      senderName: 'Aluno Anônimo',
      content: content.trim(),
    })

    // Transition waiting_student → active; preserve every other status.
    if (conversation.status === 'waiting_student') {
      conversation.status = 'active'
      await conversation.save()
    }

    return { success: true, data: { messageId: message._id.toString() } }
  } catch (err) {
    console.error('[sendMessage/student] Unexpected error:', err.message)
    return { success: false, error: 'Erro ao enviar mensagem. Tente novamente.' }
  }
}

async function _sendManagerMessage({ conversationId, content, managerId, managerName }) {
  if (!conversationId || !mongoose.Types.ObjectId.isValid(conversationId)) {
    return { success: false, error: 'ID de conversa inválido.' }
  }

  if (!content || typeof content !== 'string' || content.trim().length === 0) {
    return { success: false, error: 'O conteúdo da mensagem não pode ser vazio.' }
  }

  if (content.trim().length > 2000) {
    return { success: false, error: 'A mensagem não pode ultrapassar 2000 caracteres.' }
  }

  try {
    await connectDB()

    const conversation = await Conversation.findById(conversationId).select(
      '_id status activeManagerId activeManagerName'
    )

    if (!conversation) {
      return { success: false, error: 'Conversa não encontrada.' }
    }

    if (conversation.status === 'closed' || conversation.status === 'resolved') {
      return {
        success: false,
        error: 'Esta conversa já foi encerrada e não aceita novas mensagens.',
      }
    }

    const message = await Message.create({
      conversationId: conversation._id,
      senderType: 'manager',
      senderName: managerName,
      content: content.trim(),
    })

    // Assign manager if none is set yet.
    if (!conversation.activeManagerId) {
      conversation.activeManagerId = new mongoose.Types.ObjectId(managerId)
      conversation.activeManagerName = managerName
    }

    conversation.status = 'waiting_student'
    await conversation.save()

    return { success: true, data: { messageId: message._id.toString() } }
  } catch (err) {
    console.error('[sendMessage/manager] Unexpected error:', err.message)
    return { success: false, error: 'Erro ao enviar mensagem. Tente novamente.' }
  }
}
