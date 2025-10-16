/*
Purpose: Notice CRUD for admins/teachers; students receive notifications and can view.
*/
import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth';
import { prisma } from '../config/prisma';
import { sendPushToTokens } from '../utils/fcm';

const router = Router();
router.use(authenticate);

const createSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(1),
  attachments: z.array(z.string()).optional(),
  audience: z.enum(['ALL', 'CLASS']).default('ALL'),
  classId: z.string().uuid().optional(),
});

router.get('/', async (_req, res) => {
  const notices = await prisma.notice.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ notices });
});

router.post('/', requireRole('admin', 'teacher'), async (req, res) => {
  const parse = createSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: { message: 'Invalid request' } });
  const author = await prisma.user.findUniqueOrThrow({ where: { firebaseUid: req.user!.uid } });
  const notice = await prisma.notice.create({
    data: { ...parse.data, attachments: parse.data.attachments ?? null, authorId: author.id },
  });
  // Persist in-app notifications to all users (simplified: for ALL audience)
  const users = await prisma.user.findMany({ select: { id: true } });
  await prisma.notification.createMany({ data: users.map((u) => ({ userId: u.id, title: 'New Notice', message: notice.title })) });
  await sendPushToTokens([], 'New Notice', notice.title);
  res.status(201).json({ notice });
});

router.put('/:id', requireRole('admin', 'teacher'), async (req, res) => {
  const parse = createSchema.partial().safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: { message: 'Invalid request' } });
  const notice = await prisma.notice.update({ where: { id: req.params.id }, data: { ...parse.data, attachments: parse.data.attachments ?? undefined } });
  res.json({ notice });
});

router.delete('/:id', requireRole('admin'), async (req, res) => {
  await prisma.notice.delete({ where: { id: req.params.id } });
  res.status(204).send();
});

export default router;
