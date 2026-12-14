import { Notification } from '../models/Notification.js';
import { processUpcomingBookingReminders } from './intelligenceService.js';

export async function getUserNotifications(userId) {
  await processUpcomingBookingReminders(userId).catch(() => {});

  const notifications = await Notification.find({ userId })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  const formatted = notifications.map((n) => ({
    id: n._id.toString(),
    ticketCode: n.ticketCode,
    title: n.title,
    message: n.message,
    type: n.type,
    isRead: n.isRead,
    createdAt: n.createdAt
  }));

  return {
    notifications: formatted,
    unreadCount: formatted.filter((n) => !n.isRead).length
  };
}

export async function markNotificationRead(userId, notificationId) {
  await Notification.findOneAndUpdate({ _id: notificationId, userId }, { isRead: true });
}

export async function markAllNotificationsRead(userId) {
  await Notification.updateMany({ userId, isRead: false }, { isRead: true });
}
