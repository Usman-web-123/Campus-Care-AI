import {
  authenticateUser,
  getUserProfile,
  registerStudent,
  updateUserProfile
} from '../services/authService.js';

export async function register(req, res, next) {
  try {
    const result = await registerStudent(req.body);
    return res.status(201).json({
      success: true,
      data: result,
      message: 'Registration successful.'
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const result = await authenticateUser(req.body);
    return res.json({
      success: true,
      data: result,
      message: 'Login successful.'
    });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await getUserProfile(req.user._id);
    return res.json({
      success: true,
      data: { user },
      message: 'Profile fetched.'
    });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const user = await updateUserProfile(req.user._id, req.body);
    return res.json({
      success: true,
      data: { user },
      message: 'Profile updated successfully.'
    });
  } catch (err) {
    next(err);
  }
}
