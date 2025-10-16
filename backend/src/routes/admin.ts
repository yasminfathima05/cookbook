/*
Purpose: Admin-only utilities like CSV import/export and activity logs.
*/
import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth';
import { prisma } from '../config/prisma';

const router = Router();
router.use(authenticate, requireRole('admin'));

router.get('/activity', async (_req, res) => {
  const items = await prisma.activityLog.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ items });
});

export default router;
