/*
  Syllabus routes: teacher uploads file URL and updates completion percentage; students view.
*/
import { Router } from 'express';
import prisma from '../services/db.js';
import Joi from 'joi';
import { verifyFirebaseToken, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();
router.use(verifyFirebaseToken);

const uploadSchema = Joi.object({ courseId: Joi.string().required(), fileUrl: Joi.string().uri().required() });
router.post('/', requireRole('teacher', 'admin'), validateBody(uploadSchema), async (req, res) => {
  const { courseId, fileUrl } = req.body as any;
  const syl = await prisma.syllabus.upsert({ where: { courseId }, update: { fileUrl }, create: { courseId, fileUrl } });
  res.json(syl);
});

const progressSchema = Joi.object({ completion: Joi.number().min(0).max(100).required() });
router.post('/:courseId/progress', requireRole('teacher', 'admin'), validateBody(progressSchema), async (req, res) => {
  const syl = await prisma.syllabus.update({ where: { courseId: req.params.courseId }, data: { completion: req.body.completion } });
  res.json(syl);
});

router.get('/:courseId', async (req, res) => {
  const syl = await prisma.syllabus.findUnique({ where: { courseId: req.params.courseId } });
  res.json(syl);
});

export default router;
