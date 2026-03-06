'use server'

import mongoose from 'mongoose'
import connectDB from '@/lib/mongodb'
import { getStudentSession } from '@/lib/studentAuth'
import Conversation from '@/models/Conversation'
import FollowUp from '@/models/FollowUp'

const VALID_RESULTS = ['resolved', 'partial', 'unresolved']

/**
 * Submits post-resolution feedback from the authenticated student.
 * Closes the conversation after recording the follow-up.
 * Requires an authenticated student session (JWT cookie 'student_token').
 *
 * @param {object} params
 * @param {string} params.conversationId  - MongoDB ObjectId string.
 * @param {string} params.result          - 'resolved' | 'partial' | 'unresolved'.
 * @param {string} [params.comment]       - Optional free-text comment (max 500 chars).
 * @param {number} params.satisfactionEnd - Final satisfaction rating (1–5).
 *
 * @returns {{ success: true }|{ success: false, error: string }}
 */
export async function sendFollowUp({ conversationId, result, comment, satisfactionEnd }) {
  // --- Authentication ---
  const session = await getStudentSession()
  if (!session) {
    return { success: false, error: 'Não autorizado.' }
  }

  // --- Input validation ---
  if (!conversationId || !mongoose.Types.ObjectId.isValid(conversationId)) {
    return { success: false, error: 'ID de conversa inválido.' }
  }

  if (!VALID_RESULTS.includes(result)) {
    return {
      success: false,
      error: `Resultado inválido. Valores aceitos: ${VALID_RESULTS.join(', ')}.`,
    }
  }

  const satisfactionNum = Number(satisfactionEnd)
  if (!Number.isInteger(satisfactionNum) || satisfactionNum < 1 || satisfactionNum > 5) {
    return { success: false, error: 'A satisfação final deve ser um valor inteiro entre 1 e 5.' }
  }

  const sanitizedComment = comment != null ? String(comment).trim() : ''
  if (sanitizedComment.length > 500) {
    return { success: false, error: 'O comentário não pode ultrapassar 500 caracteres.' }
  }

  try {
    await connectDB()

    // Ownership check: match both _id and studentId so a student cannot submit
    // feedback on another student's conversation.
    const conversation = await Conversation.findOne({
      _id: conversationId,
      studentId: new mongoose.Types.ObjectId(session.studentId),
    }).select('_id status')

    if (!conversation) {
      return { success: false, error: 'Conversa não encontrada ou acesso negado.' }
    }

    if (!['resolved', 'waiting_student'].includes(conversation.status)) {
      return {
        success: false,
        error: 'O feedback só pode ser enviado para conversas resolvidas ou aguardando resposta.',
      }
    }

    // Idempotency guard: reject duplicate follow-ups.
    const existing = await FollowUp.findOne({ conversationId }).select('_id')
    if (existing) {
      return { success: false, error: 'O feedback para esta conversa já foi enviado.' }
    }

    await FollowUp.create({
      conversationId: conversation._id,
      result,
      comment: sanitizedComment,
    })

    conversation.satisfactionEnd = satisfactionNum
    conversation.status = 'closed'
    await conversation.save()

    return { success: true }
  } catch (err) {
    console.error('[sendFollowUp] Unexpected error:', err.message)
    return { success: false, error: 'Erro ao enviar feedback. Tente novamente.' }
  }
}
