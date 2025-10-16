/*
Purpose: Students listing and detail endpoints with role-based access controls.
*/
import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth';
import { prisma } from '../config/prisma';

const router = Router();
router.use(authenticate);

router.get('/', requireRole('admin', 'teacher'), async (req, res) => {
  const { q = '', page = '1', pageSize = '20' } = req.query as Record<string, string>;
  const skip = (parseInt(page) - 1) * parseInt(pageSize);
  const take = parseInt(pageSize);
  const where = q
    ? {
        OR: [
          { user: { email: { contains: q, mode: 'insensitive' } } },
          { rollNo: { contains: q, mode: 'insensitive' } },
          { course: { contains: q, mode: 'insensitive' } },
        ],
      }
    : {};
  const [items, total] = await Promise.all([
    prisma.studentProfile.findMany({ where, include: { user: true }, skip, take, orderBy: { rollNo: 'asc' } }),
    prisma.studentProfile.count({ where }),
  ]);
  res.json({ items, total, page: parseInt(page), pageSize: take });
});

router.get('/me', requireRole('student'), async (req, res) => {
  if (!req.user?.uid) return res.status(401).json({ error: { message: 'Unauthorized' } });
  const user = await prisma.user.findUnique({ where: { firebaseUid: req.user.uid }, include: { student: true } });
  res.json({ user });
});

router.get('/:id', requireRole('admin', 'teacher'), async (req, res) => {
  const student = await prisma.studentProfile.findUnique({ where: { id: req.params.id }, include: { user: true, submissions: true, attendanceEntries: true } });
  if (!student) return res.status(404).json({ error: { message: 'Not found' } });
  res.json({ student });
});

export default router;
