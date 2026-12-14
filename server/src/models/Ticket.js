import mongoose from 'mongoose';

const ticketUpdateSchema = new mongoose.Schema(
  {
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    actorName: {
      type: String,
      required: true
    },
    actorRole: {
      type: String,
      enum: ['student', 'staff', 'admin', 'system'],
      required: true
    },
    actionType: {
      type: String,
      enum: ['CREATED', 'STATUS_CHANGE', 'COMMENT', 'REROUTED', 'VERIFIED', 'REOPENED'],
      required: true
    },
    oldValue: {
      type: String,
      default: null
    },
    newValue: {
      type: String,
      default: null
    },
    comment: {
      type: String,
      default: ''
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: true }
);

const ticketSchema = new mongoose.Schema(
  {
    ticketCode: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
      index: true
    },
    originalMessage: {
      type: String,
      required: true
    },
    aiSummary: {
      type: String,
      required: true
    },
    category: {
      type: String,
      required: true
    },
    intent: {
      type: String,
      required: true
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium'
    },
    detectedLanguage: {
      type: String,
      default: 'English'
    },
    aiConfidence: {
      type: Number,
      default: 1.0
    },
    classificationSource: {
      type: String,
      enum: ['gemini', 'rule-fallback', 'manual'],
      default: 'rule-fallback'
    },
    status: {
      type: String,
      enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'ESCALATED'],
      default: 'OPEN',
      index: true
    },
    isConfidential: {
      type: Boolean,
      default: false
    },
    resolutionVerification: {
      status: {
        type: String,
        enum: ['NONE', 'AWAITING_STUDENT', 'VERIFIED_RESOLVED', 'REOPENED_UNRESOLVED'],
        default: 'NONE'
      },
      studentConfirmed: { type: Boolean, default: null },
      rating: { type: Number, min: 1, max: 5, default: null },
      studentFeedback: { type: String, default: '' },
      aiQualityScore: { type: Number, min: 0, max: 100, default: null },
      aiQualityAssessment: { type: String, default: '' },
      verifiedAt: { type: Date, default: null }
    },
    updates: {
      type: [ticketUpdateSchema],
      default: []
    }
  },
  { timestamps: true }
);

ticketSchema.index({ departmentId: 1, status: 1, createdAt: -1 });
ticketSchema.index({ studentId: 1, createdAt: -1 });

export const Ticket = mongoose.model('Ticket', ticketSchema);
