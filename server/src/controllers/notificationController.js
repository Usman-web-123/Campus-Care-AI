import {
  getUserNotifications,
  markAllNotificationsRead,
  markNotificationRead
} from '../services/notificationService.js';

export async function getNotifications(req, res, next) {
  try {
    const data = await getUserNotifications(req.user._id);
    return res.json({
      success: true,
      data,
      message: 'Notifications retrieved.'
    });
  } catch (err) {
    next(err);
  }
}

export async function readNotification(req, res, next) {
  try {
    await markNotificationRead(req.user._id, req.params.id);
    return res.json({
      success: true,
      data: null,
      message: 'Notification marked as read.'
    });
  } catch (err) {
    next(err);
  }
}

export async function readAllNotifications(req, res, next) {
  try {
    await markAllNotificationsRead(req.user._id);
    return res.json({
      success: true,
      data: null,
      message: 'All notifications marked as read.'
    });
  } catch (err) {
    next(err);
  }
}
