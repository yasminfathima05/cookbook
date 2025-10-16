/*
Purpose: Class listing and details.
*/
import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { prisma } from '../config/prisma';

const router = Router();
router.use(authenticate);

router.get('/', async (_req, res) => {
  const items = await prisma.class.findMany({ include: { course: true, teacher: true } });
  res.json({ items });
});

export default router;
