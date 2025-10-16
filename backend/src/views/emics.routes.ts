/*
  EMICS integration sample: GET /emics/sync and POST /emics/webhook.
  The webhook is unauthenticated by default; secure in production using a shared secret header.
*/
import { Router } from 'express';
import prisma from '../services/db.js';

const router = Router();

router.get('/sync', async (_req, res) => {
  // Example: return minimal info for EMICS consumption
  const courses = await prisma.course.findMany({ select: { id: true, code: true, title: true } });
  res.json({ courses });
});

router.post('/webhook', async (req, res) => {
  // Sample webhook payload handling
  // Expect: { type: 'COURSE_UPDATE', course: { code, title } }
  const { type, course } = req.body || {};
  if (type === 'COURSE_UPDATE' && course?.code && course?.title) {
    await prisma.course.upsert({ where: { code: course.code }, update: { title: course.title }, create: { code: course.code, title: course.title } });
    return res.json({ ok: true });
  }
  return res.status(400).json({ message: 'Unsupported webhook' });
});

export default router;
