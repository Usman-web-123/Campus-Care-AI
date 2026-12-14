import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true
    },
    categoryKey: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    contactEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    location: {
      type: String,
      required: true
    },
    officeHours: {
      type: String,
      default: 'Mon–Fri, 9:00 AM – 5:30 PM'
    },
    slaHours: {
      type: Number,
      default: 24
    },
    commonIssues: {
      type: [String],
      default: []
    }
  },
  { timestamps: true }
);

export const Department = mongoose.model('Department', departmentSchema);
