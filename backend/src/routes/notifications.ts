/*
Purpose: In-app notifications retrieval and mark-as-read.
*/
import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth';
import { prisma } from '../config/prisma';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  const user = await prisma.user.findUniqueOrThrow({ where: { firebaseUid: req.user!.uid } });
  const items = await prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } });
  res.json({ items });
});

router.post('/:id/read', async (req, res) => {
  const user = await prisma.user.findUniqueOrThrow({ where: { firebaseUid: req.user!.uid } });
  const notification = await prisma.notification.update({ where: { id: req.params.id }, data: { readAt: new Date() } });
  res.json({ notification });
});

export default router;
