/*
Purpose: Attendance endpoints for teachers/admins and student views.
*/
import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth';
import { prisma } from '../config/prisma';

const router = Router();
router.use(authenticate);

const attendanceSchema = z.object({
  classId: z.string().uuid(),
  date: z.string(),
  entries: z.array(z.object({ studentId: z.string().uuid(), status: z.enum(['PRESENT', 'ABSENT', 'LEAVE']) })),
});

router.post('/', requireRole('admin', 'teacher'), async (req, res) => {
  const parse = attendanceSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: { message: 'Invalid request' } });
  const { classId, date, entries } = parse.data;
  try {
    const record = await prisma.attendanceRecord.create({
      data: {
        classId,
        date: new Date(date),
        createdBy: (await prisma.user.findUniqueOrThrow({ where: { firebaseUid: req.user!.uid } })).id,
        entries: { createMany: { data: entries } },
      },
      include: { entries: true },
    });
    res.status(201).json({ record });
  } catch (e: any) {
    res.status(400).json({ error: { message: e.message || 'Unable to create attendance' } });
  }
});

router.get('/student/:studentId', requireRole('admin', 'teacher', 'student'), async (req, res) => {
  const { studentId } = req.params;
  const entries = await prisma.attendanceEntry.findMany({ where: { studentId }, include: { record: true } });
  res.json({ entries });
});

export default router;
