/*
  Assignments routes: create by teacher/admin; student submit; teacher grade.
*/
import { Router } from 'express';
import prisma from '../services/db.js';
import Joi from 'joi';
import { verifyFirebaseToken, requireRole, AuthedRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { sendNotificationToUser } from '../services/notifications.js';
import { logActivity } from '../services/activity.js';

const router = Router();
router.use(verifyFirebaseToken);

const createSchema = Joi.object({
  courseId: Joi.string().required(),
  title: Joi.string().required(),
  description: Joi.string().allow('', null),
  dueAt: Joi.date().required(),
  attachments: Joi.array().items(Joi.string().uri()).default([]),
});

router.post('/', requireRole('admin', 'teacher'), validateBody(createSchema), async (req: AuthedRequest, res) => {
  const { courseId, title, description, dueAt, attachments } = req.body as any;
  const creator = await prisma.user.findFirst({ where: { uid: req.user!.uid } });
  const assignment = await prisma.assignment.create({
    data: { courseId, title, description, dueAt: new Date(dueAt), attachments, createdById: creator!.id },
  });
  // notify students enrolled in classes under the course
  const classes = await prisma.class.findMany({ where: { courseId }, include: { students: { include: { user: true } } } });
  const users = new Map<string, true>();
  classes.forEach((c) => c.students.forEach((s) => users.set(s.userId, true)));
  await Promise.all(Array.from(users.keys()).map((uid) => sendNotificationToUser(uid, 'New Assignment', title, { type: 'assignment', assignmentId: assignment.id })));
  await logActivity(creator!.id, 'ASSIGNMENT_CREATED', { assignmentId: assignment.id });
  res.json(assignment);
});

const submitSchema = Joi.object({
  fileUrl: Joi.string().uri().required(),
  comment: Joi.string().allow('', null),
});

router.post('/:id/submit', requireRole('student'), validateBody(submitSchema), async (req: AuthedRequest, res) => {
  const me = await prisma.user.findFirst({ where: { uid: req.user!.uid }, include: { studentProfile: true } });
  const sub = await prisma.submission.upsert({
    where: { assignmentId_studentId: { assignmentId: req.params.id, studentId: me!.studentProfile!.id } },
    update: { fileUrl: req.body.fileUrl, comment: req.body.comment || undefined },
    create: { assignmentId: req.params.id, studentId: me!.studentProfile!.id, fileUrl: req.body.fileUrl, comment: req.body.comment || undefined },
  });
  res.json(sub);
});

const gradeSchema = Joi.object({ grade: Joi.string().required(), feedback: Joi.string().allow('', null) });
router.post('/:id/grade/:studentId', requireRole('teacher', 'admin'), validateBody(gradeSchema), async (req, res) => {
  const updated = await prisma.submission.update({
    where: { assignmentId_studentId: { assignmentId: req.params.id, studentId: req.params.studentId } },
    data: { grade: req.body.grade, feedback: req.body.feedback || undefined },
  });
  const student = await prisma.studentProfile.findUnique({ where: { id: req.params.studentId }, include: { user: true } });
  if (student) {
    await sendNotificationToUser(student.userId, 'Grade Posted', `Your submission was graded`, { type: 'grade', assignmentId: req.params.id });
  }
  res.json(updated);
});

router.get('/', async (_req, res) => {
  const items = await prisma.assignment.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(items);
});

export default router;
