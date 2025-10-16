/*
  Activity logging helper.
*/
import prisma from './db.js';

export async function logActivity(userId: string | null, action: string, metadata?: Record<string, unknown>) {
  return prisma.activityLog.create({ data: { userId: userId || undefined, action, metadata } as any });
}
