/*
  Notices routes: create/edit/delete by admin/teacher; students view relevant notices.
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

const upsertSchema = Joi.object({
  id: Joi.string().optional(),
  title: Joi.string().required(),
  body: Joi.string().required(),
  audience: Joi.string().valid('ALL', 'CLASS').required(),
  classId: Joi.string().allow(null).optional(),
  attachments: Joi.array().items(Joi.string().uri()).default([]),
});

router.post('/', requireRole('admin', 'teacher'), validateBody(upsertSchema), async (req: AuthedRequest, res) => {
  const { id, title, body, audience, classId, attachments } = req.body as any;
  const creator = await prisma.user.findFirst({ where: { uid: req.user!.uid } });
  // Create
  const notice = await prisma.notice.create({
    data: { title, body, audience, classId: classId || null, attachments, createdById: creator!.id },
  });
  // Notify relevant users
  if (audience === 'ALL') {
    const users = await prisma.user.findMany({ select: { id: true }, where: { role: 'student' } });
    await Promise.all(users.map((u) => sendNotificationToUser(u.id, 'New Notice', title, { type: 'notice', noticeId: notice.id })));
  } else if (audience === 'CLASS' && classId) {
    const cls = await prisma.class.findUnique({ where: { id: classId }, include: { students: { include: { user: true } } } });
    const users = cls?.students.map((s) => ({ id: s.userId })) || [];
    await Promise.all(users.map((u) => sendNotificationToUser(u.id, 'Class Notice', title, { type: 'notice', noticeId: notice.id })));
  }
  await logActivity(creator!.id, 'NOTICE_CREATED', { noticeId: notice.id });
  res.json(notice);
});

router.get('/', async (req: AuthedRequest, res) => {
  // Students: relevant notices only. Admin/Teacher: all.
  if (req.user!.role === 'student') {
    const me = await prisma.user.findFirst({ where: { uid: req.user!.uid }, include: { studentProfile: { include: { classes: true } } } });
    const classIds = me?.studentProfile?.classes.map((c) => c.id) || [];
    const items = await prisma.notice.findMany({
      where: { OR: [{ audience: 'ALL' }, { audience: 'CLASS', classId: { in: classIds } }] },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(items);
  }
  const items = await prisma.notice.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(items);
});

export default router;
