import mongoose from 'mongoose';

const aiAuditLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    inputText: {
      type: String,
      required: true
    },
    providerUsed: {
      type: String,
      enum: ['gemini', 'rule-fallback'],
      required: true
    },
    rawClassification: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },
    confidence: {
      type: Number,
      required: true
    }
  },
  { timestamps: true }
);

export const AiAuditLog = mongoose.model('AiAuditLog', aiAuditLogSchema);
