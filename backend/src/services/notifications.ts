/*
  Notification service: persists in-app notifications and sends FCM push if token(s) exist.
*/
import { getMessaging } from 'firebase-admin/messaging';
import prisma from './db.js';

export async function sendNotificationToUser(userId: string, title: string, body: string, data?: Record<string, string>) {
  const notification = await prisma.notification.create({ data: { userId, title, body, data } as any });

  const tokens = await prisma.deviceToken.findMany({ where: { userId } });
  if (tokens.length > 0) {
    try {
      await getMessaging().sendEachForMulticast({
        tokens: tokens.map((t) => t.token),
        notification: { title, body },
        data,
      });
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn('FCM send failed', e);
    }
  }
  return notification;
}
