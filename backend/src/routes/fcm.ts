/*
Purpose: Register/unregister FCM tokens for a user.
*/
import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth';
import { prisma } from '../config/prisma';

const router = Router();
router.use(authenticate);

const registerSchema = z.object({ token: z.string().min(10) });
router.post('/register', async (req, res) => {
  const parse = registerSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: { message: 'Invalid token' } });
  const user = await prisma.user.findUniqueOrThrow({ where: { firebaseUid: req.user!.uid } });
  await prisma.fcmToken.upsert({ where: { token: parse.data.token }, update: { userId: user.id }, create: { token: parse.data.token, userId: user.id } });
  res.json({ ok: true });
});

router.post('/unregister', async (req, res) => {
  const parse = registerSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: { message: 'Invalid token' } });
  await prisma.fcmToken.deleteMany({ where: { token: parse.data.token } });
  res.json({ ok: true });
});

export default router;
