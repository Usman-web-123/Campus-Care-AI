import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userName: { type: String, required: true },
    purpose: { type: String, default: 'Study / Academic Session' },
    timeSlot: { type: String, required: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    remindersSent: { type: [Number], default: [] },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: true }
);

const campusResourceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    type: {
      type: String,
      enum: ['LIBRARY', 'LAB', 'SEMINAR_HALL', 'STUDY_POD', 'SPORTS_FACILITY'],
      required: true
    },
    building: { type: String, required: true },
    floor: { type: String, default: 'Ground Floor' },
    capacity: { type: Number, required: true, min: 1 },
    occupiedCount: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ['AVAILABLE', 'BUSY', 'FULL', 'MAINTENANCE'],
      default: 'AVAILABLE'
    },
    openHours: { type: String, default: '8:00 AM – 9:00 PM' },
    amenities: { type: [String], default: [] },
    nextAvailableSlot: { type: String, default: 'Available Now' },
    bookings: { type: [bookingSchema], default: [] }
  },
  { timestamps: true }
);

export const CampusResource = mongoose.model('CampusResource', campusResourceSchema);
