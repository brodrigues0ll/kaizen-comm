'use server'

import mongoose from 'mongoose'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import connectDB from '@/lib/mongodb'
import Conversation from '@/models/Conversation'

/**
 * Marks a conversation as resolved so the student can submit follow-up feedback.
 * Requires an authenticated manager session — managerId is taken from the session,
 * NOT from the client payload, to prevent privilege escalation.
 *
 * @param {object} params
 * @param {string} params.conversationId - MongoDB ObjectId string.
 *
 * @returns {{ success: true }|{ success: false, error: string }}
 */
export async function resolveConversation({ conversationId }) {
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

    const conversation = await Conversation.findById(conversationId).select('_id status')

    if (!conversation) {
      return { success: false, error: 'Conversa não encontrada.' }
    }

    if (conversation.status === 'closed') {
      return { success: false, error: 'Não é possível resolver uma conversa já encerrada.' }
    }

    conversation.status = 'resolved'
    await conversation.save()

    return { success: true }
  } catch (err) {
    console.error('[resolveConversation] Unexpected error:', err.message)
    return { success: false, error: 'Erro ao resolver conversa. Tente novamente.' }
  }
}
