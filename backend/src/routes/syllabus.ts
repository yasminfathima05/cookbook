/*
Purpose: Syllabus upload and completion tracking by teachers; students can view.
*/
import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth';
import { prisma } from '../config/prisma';

const router = Router();
router.use(authenticate);

const createSchema = z.object({ courseId: z.string().uuid(), fileUrl: z.string().url() });
router.post('/', requireRole('teacher', 'admin'), async (req, res) => {
  const parse = createSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: { message: 'Invalid request' } });
  const author = await prisma.user.findUniqueOrThrow({ where: { firebaseUid: req.user!.uid } });
  const syllabus = await prisma.syllabus.create({ data: { courseId: parse.data.courseId, fileUrl: parse.data.fileUrl, updatedBy: author.id } });
  res.status(201).json({ syllabus });
});

const updateSchema = z.object({ completion: z.number().min(0).max(100) });
router.post('/:id/progress', requireRole('teacher', 'admin'), async (req, res) => {
  const parse = updateSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: { message: 'Invalid request' } });
  const author = await prisma.user.findUniqueOrThrow({ where: { firebaseUid: req.user!.uid } });
  const syllabus = await prisma.syllabus.update({ where: { id: req.params.id }, data: { completion: parse.data.completion, updatedBy: author.id } });
  res.json({ syllabus });
});

router.get('/', async (_req, res) => {
  const items = await prisma.syllabus.findMany({ include: { course: true } });
  res.json({ items });
});

export default router;
