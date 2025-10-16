/*
Purpose: FCM helper to send push notifications to specific users/topics.
*/
import { getMessaging } from '../config/firebase';

export async function sendPushToTokens(tokens: string[], title: string, body: string, data?: Record<string, string>) {
  if (!tokens.length) return;
  await getMessaging().sendEachForMulticast({ tokens, notification: { title, body }, data });
}
