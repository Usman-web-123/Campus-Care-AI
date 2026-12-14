import mongoose from 'mongoose';

const visitorSessionSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    role: {
      type: String,
      default: 'guest'
    },
    currentPath: {
      type: String,
      default: '/'
    },
    pageViews: {
      type: Number,
      default: 1
    },
    firstSeenAt: {
      type: Date,
      default: Date.now
    },
    lastSeenAt: {
      type: Date,
      default: Date.now,
      index: { expires: 86400 } // Auto-expire stale sessions after 24h for scalable storage
    }
  },
  { timestamps: true }
);

export const VisitorSession = mongoose.model('VisitorSession', visitorSessionSchema);
