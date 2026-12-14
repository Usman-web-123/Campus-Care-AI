import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    sender: {
      type: String,
      enum: ['student', 'ai'],
      required: true
    },
    message: {
      type: String,
      required: true
    },
    languageHint: {
      type: String,
      default: 'Auto'
    },
    classification: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },
    linkedTicketCode: {
      type: String,
      default: null
    }
  },
  { timestamps: true }
);

export const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);
