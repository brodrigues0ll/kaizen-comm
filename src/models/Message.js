import mongoose from 'mongoose'

const MessageSchema = new mongoose.Schema({
  conversationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
    required: [true, 'Conversation ID is required'],
  },
  senderType: {
    type: String,
    enum: ['student', 'manager'],
    required: [true, 'Sender type is required'],
  },
  senderName: {
    type: String,
    default: 'Aluno Anônimo',
  },
  content: {
    type: String,
    required: [true, 'Message content is required'],
    trim: true,
    maxlength: [2000, 'Message content must not exceed 2000 characters'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
})

MessageSchema.index({ conversationId: 1, createdAt: 1 })
MessageSchema.index({ conversationId: 1, senderType: 1, createdAt: 1 })

export default mongoose.models.Message || mongoose.model('Message', MessageSchema)
