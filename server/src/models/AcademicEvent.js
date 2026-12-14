import mongoose from 'mongoose';

const academicEventSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true
    },
    title: { type: String, required: true, trim: true },
    eventType: {
      type: String,
      enum: ['EXAM', 'ASSIGNMENT', 'EVENT', 'FEE_DEADLINE'],
      required: true
    },
    courseCode: { type: String, default: 'CAMPUS' },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    location: { type: String, default: 'Main Campus' },
    isCampusWide: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const AcademicEvent = mongoose.model('AcademicEvent', academicEventSchema);
