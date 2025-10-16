/*
Purpose: Self profile view/edit; students view-only.
*/
import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth';
import { prisma } from '../config/prisma';

const router = Router();
router.use(authenticate);

router.get('/me', async (req, res) => {
  const user = await prisma.user.findUnique({ where: { firebaseUid: req.user!.uid }, include: { student: true, teacher: true } });
  res.json({ user });
});

const updateSchema = z.object({ displayName: z.string().optional(), phone: z.string().optional(), photoUrl: z.string().url().optional() });
router.put('/me', requireRole('admin', 'teacher'), async (req, res) => {
  const parse = updateSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: { message: 'Invalid request' } });
  const updated = await prisma.user.update({ where: { firebaseUid: req.user!.uid }, data: parse.data });
  res.json({ user: updated });
});

export default router;
