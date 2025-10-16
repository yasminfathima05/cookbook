/*
Purpose: Assignment CRUD and student submissions.
*/
import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth';
import { prisma } from '../config/prisma';

const router = Router();
router.use(authenticate);

const createSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  attachments: z.array(z.string()).optional(),
  dueDate: z.string(),
  classId: z.string().uuid(),
});

router.get('/', async (_req, res) => {
  const items = await prisma.assignment.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ items });
});

router.post('/', requireRole('admin', 'teacher'), async (req, res) => {
  const parse = createSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: { message: 'Invalid request' } });
  const author = await prisma.user.findUniqueOrThrow({ where: { firebaseUid: req.user!.uid } });
  const assignment = await prisma.assignment.create({
    data: { ...parse.data, attachments: parse.data.attachments ?? null, authorId: author.id, dueDate: new Date(parse.data.dueDate) },
  });
  res.status(201).json({ assignment });
});

const submitSchema = z.object({ fileUrl: z.string().url(), comments: z.string().optional() });
router.post('/:id/submit', requireRole('student'), async (req, res) => {
  const parse = submitSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: { message: 'Invalid request' } });
  const user = await prisma.user.findUniqueOrThrow({ where: { firebaseUid: req.user!.uid }, include: { student: true } });
  if (!user.student) return res.status(400).json({ error: { message: 'Student profile required' } });
  const submission = await prisma.submission.create({ data: { assignmentId: req.params.id, studentId: user.student.id, fileUrl: parse.data.fileUrl, comments: parse.data.comments ?? null } });
  res.status(201).json({ submission });
});

const gradeSchema = z.object({ grade: z.string(), feedback: z.string().optional() });
router.post('/:id/grade', requireRole('teacher', 'admin'), async (req, res) => {
  const parse = gradeSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: { message: 'Invalid request' } });
  const grader = await prisma.user.findUniqueOrThrow({ where: { firebaseUid: req.user!.uid } });
  const submission = await prisma.submission.update({ where: { id: req.params.id }, data: { grade: parse.data.grade, feedback: parse.data.feedback ?? null, gradedBy: grader.id, gradedAt: new Date() } });
  res.json({ submission });
});

export default router;
