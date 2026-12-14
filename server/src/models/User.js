import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true
    },
    studentId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      uppercase: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    passwordHash: {
      type: String,
      required: true,
      select: false
    },
    role: {
      type: String,
      enum: ['student', 'staff', 'admin'],
      required: true,
      default: 'student'
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      default: null
    },
    preferredLanguage: {
      type: String,
      default: 'English'
    },
    phone: {
      type: String,
      default: ''
    },
    hostelBlock: {
      type: String,
      default: ''
    }
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
