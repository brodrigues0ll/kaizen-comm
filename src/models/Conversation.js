import mongoose from 'mongoose'

const ConversationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'StudentUser',
      required: true,
    },
    status: {
      type: String,
      enum: ['open', 'active', 'waiting_student', 'resolved', 'closed'],
      default: 'open',
    },
    activeManagerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    activeManagerName: {
      type: String,
      default: null,
    },
    satisfactionStart: {
      type: Number,
      min: [1, 'Satisfaction must be at least 1'],
      max: [5, 'Satisfaction must be at most 5'],
      required: [true, 'Initial satisfaction rating is required'],
    },
    satisfactionEnd: {
      type: Number,
      min: [1, 'Satisfaction must be at least 1'],
      max: [5, 'Satisfaction must be at most 5'],
      default: null,
    },
    category: {
      type: String,
      enum: ['equipamento', 'atendimento', 'limpeza', 'horarios', 'professores', 'sugestao', 'outro'],
      default: 'outro',
    },
  },
  {
    timestamps: true, // Mongoose manages createdAt and updatedAt automatically
  }
)

ConversationSchema.index({ status: 1, createdAt: 1 })
ConversationSchema.index({ category: 1, createdAt: 1 })
ConversationSchema.index({ activeManagerId: 1, status: 1 })
ConversationSchema.index({ studentId: 1, createdAt: -1 })

// Clear cached model in development so schema changes are always picked up on hot-reload
if (process.env.NODE_ENV !== 'production') {
  delete mongoose.models['Conversation']
}

export default mongoose.model('Conversation', ConversationSchema)
