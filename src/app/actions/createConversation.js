'use server'

import mongoose from 'mongoose'
import connectDB from '@/lib/mongodb'
import { getStudentSession } from '@/lib/studentAuth'
import Conversation from '@/models/Conversation'
import Message from '@/models/Message'

const VALID_CATEGORIES = [
  'equipamento',
  'atendimento',
  'limpeza',
  'horarios',
  'professores',
  'sugestao',
  'outro',
]

/**
 * Creates a new conversation with an initial student message.
 * Requires an authenticated student session (JWT cookie 'student_token').
 *
 * @param {object} params
 * @param {string} params.content            - Initial message content (1–2000 chars).
 * @param {number} params.satisfactionStart  - Current satisfaction level (1–5).
 * @param {string} params.category           - Conversation category (enum value).
 *
 * @returns {{ success: true, data: { conversationId: string } }
 *          |{ success: false, error: string }}
 */
export async function createConversation({ content, satisfactionStart, category }) {
  // --- Authentication ---
  const session = await getStudentSession()
  if (!session) {
    return { success: false, error: 'Não autorizado.' }
  }

  // --- Input validation ---
  if (!content || typeof content !== 'string' || content.trim().length === 0) {
    return { success: false, error: 'O conteúdo da mensagem não pode ser vazio.' }
  }

  if (content.trim().length > 2000) {
    return { success: false, error: 'A mensagem não pode ultrapassar 2000 caracteres.' }
  }

  const satisfactionNum = Number(satisfactionStart)
  if (!Number.isInteger(satisfactionNum) || satisfactionNum < 1 || satisfactionNum > 5) {
    return { success: false, error: 'A satisfação inicial deve ser um valor inteiro entre 1 e 5.' }
  }

  const resolvedCategory = category ?? 'outro'
  if (!VALID_CATEGORIES.includes(resolvedCategory)) {
    return {
      success: false,
      error: `Categoria inválida. Valores aceitos: ${VALID_CATEGORIES.join(', ')}.`,
    }
  }

  try {
    await connectDB()

    const conversation = await Conversation.create({
      studentId: new mongoose.Types.ObjectId(session.studentId),
      satisfactionStart: satisfactionNum,
      category: resolvedCategory,
      status: 'open',
    })

    await Message.create({
      conversationId: conversation._id,
      senderType: 'student',
      senderName: 'Aluno Anônimo',
      content: content.trim(),
    })

    return {
      success: true,
      data: {
        conversationId: conversation._id.toString(),
      },
    }
  } catch (err) {
    console.error('[createConversation] Unexpected error:', err.message)
    return { success: false, error: 'Erro ao criar conversa. Tente novamente.' }
  }
}
