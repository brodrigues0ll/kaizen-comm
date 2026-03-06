import mongoose from 'mongoose'

const FollowUpSchema = new mongoose.Schema({
  conversationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
    required: [true, 'Conversation ID is required'],
    unique: true,
  },
  result: {
    type: String,
    enum: ['resolved', 'partial', 'unresolved'],
    required: [true, 'Follow-up result is required'],
  },
  comment: {
    type: String,
    trim: true,
    maxlength: [500, 'Comment must not exceed 500 characters'],
    default: '',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
})

export default mongoose.models.FollowUp || mongoose.model('FollowUp', FollowUpSchema)
