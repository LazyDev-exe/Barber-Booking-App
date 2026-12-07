import { ApiError } from '../../utils/ApiError';
import { NotificationModel, NotificationType } from './notification.model';

export async function createNotification(input: {
  userId: string;
  title: string;
  body: string;
  type: NotificationType;
}) {
  const notification = await NotificationModel.create(input);
  return notification.toObject();
}

export async function listUserNotifications(userId: string) {
  return NotificationModel.find({ userId }).sort({ createdAt: -1 }).limit(50).lean();
}

export async function markNotificationRead(notificationId: string, userId: string) {
  const notification = await NotificationModel.findOneAndUpdate(
    { _id: notificationId, userId },
    { readAt: new Date() },
    { new: true },
  ).lean();

  if (!notification) {
    throw new ApiError(404, 'NOTIFICATION_NOT_FOUND', 'Notification not found.');
  }
  return notification;
}
