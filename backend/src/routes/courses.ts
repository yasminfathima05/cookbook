/*
Purpose: Course listing and details.
*/
import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth';
import { prisma } from '../config/prisma';

const router = Router();
router.use(authenticate);

router.get('/', async (_req, res) => {
  const items = await prisma.course.findMany({ orderBy: { code: 'asc' } });
  res.json({ items });
});

export default router;
