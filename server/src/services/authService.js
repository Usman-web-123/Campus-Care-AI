import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';
import { env } from '../config/env.js';

export function formatUser(userDoc) {
  if (!userDoc) return null;
  const dept =
    userDoc.departmentId && typeof userDoc.departmentId === 'object' && userDoc.departmentId.name
      ? userDoc.departmentId
      : null;

  return {
    id: userDoc._id.toString(),
    fullName: userDoc.fullName,
    studentId: userDoc.studentId || null,
    email: userDoc.email,
    role: userDoc.role,
    departmentId: dept ? dept._id.toString() : userDoc.departmentId ? userDoc.departmentId.toString() : null,
    departmentName: dept ? dept.name : null,
    preferredLanguage: userDoc.preferredLanguage || 'English',
    phone: userDoc.phone || '',
    hostelBlock: userDoc.hostelBlock || '',
    createdAt: userDoc.createdAt
  };
}

function issueToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      departmentId: user.departmentId ? user.departmentId.toString() : null
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export async function registerStudent({ fullName, studentId, email, password, preferredLanguage }) {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedStudentId = studentId.trim().toUpperCase();

  const existing = await User.findOne({
    $or: [{ email: normalizedEmail }, { studentId: normalizedStudentId }]
  });
  if (existing) {
    const err = new Error('An account with this university email or Student ID already exists.');
    err.status = 409;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const created = await User.create({
    fullName: fullName.trim(),
    studentId: normalizedStudentId,
    email: normalizedEmail,
    passwordHash,
    role: 'student',
    preferredLanguage: preferredLanguage || 'English'
  });

  await Notification.create({
    userId: created._id,
    title: 'Welcome to CampusCare AI',
    message: 'Describe any campus issue in English, Hindi, or Hinglish and our AI will connect you to the right department.',
    type: 'info'
  });

  const token = issueToken(created);
  return { token, user: formatUser(created) };
}

export async function authenticateUser({ identifier, password }) {
  const clean = identifier.trim();
  const user = await User.findOne({
    $or: [{ email: clean.toLowerCase() }, { studentId: clean.toUpperCase() }]
  })
    .select('+passwordHash')
    .populate('departmentId', 'name slug');

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    const err = new Error('Invalid credentials. Please check your university email/Student ID and password.');
    err.status = 401;
    throw err;
  }

  const token = issueToken(user);
  return { token, user: formatUser(user) };
}

export async function getUserProfile(userId) {
  const user = await User.findById(userId).populate('departmentId', 'name slug');
  if (!user) {
    const err = new Error('User not found.');
    err.status = 404;
    throw err;
  }
  return formatUser(user);
}

export async function updateUserProfile(userId, { fullName, preferredLanguage, phone, hostelBlock, currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) {
    const err = new Error('User not found.');
    err.status = 404;
    throw err;
  }

  if (newPassword) {
    if (!currentPassword || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
      const err = new Error('Current password is incorrect.');
      err.status = 400;
      throw err;
    }
    user.passwordHash = await bcrypt.hash(newPassword, 12);
  }

  if (fullName && fullName.trim()) user.fullName = fullName.trim();
  if (preferredLanguage && preferredLanguage.trim()) user.preferredLanguage = preferredLanguage.trim();
  if (phone !== undefined) user.phone = phone.trim();
  if (hostelBlock !== undefined) user.hostelBlock = hostelBlock.trim();

  await user.save();
  return getUserProfile(userId);
}
