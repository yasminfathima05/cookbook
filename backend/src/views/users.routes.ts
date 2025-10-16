/*
  Users routes: Admin-only management of users (list, get). CRUD of roles is via Firebase custom claims; app DB stores profiles & metadata.
*/
import { Router } from 'express';
import Joi from 'joi';
import prisma from '../services/db.js';
import { verifyFirebaseToken, requireRole, AuthedRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

router.use(verifyFirebaseToken);

// GET /users - Admin only
router.get('/', requireRole('admin'), async (_req, res) => {
  const users = await prisma.user.findMany({ include: { studentProfile: true, teacherProfile: true } });
  res.json(users);
});

// GET /users/me - any authenticated user
router.get('/me', async (req: AuthedRequest, res) => {
  const me = await prisma.user.findFirst({ where: { uid: req.user!.uid }, include: { studentProfile: true, teacherProfile: true } });
  res.json(me);
});

// DELETE /users/:id - Admin only (does not delete Firebase user)
router.delete('/:id', requireRole('admin'), async (req, res) => {
  await prisma.user.delete({ where: { id: req.params.id } }).catch(() => undefined);
  res.json({ ok: true });
});

// POST /users/import - Admin CSV import minimal (email, role)
router.post('/import', requireRole('admin'), validateBody(Joi.object({ users: Joi.array().items(Joi.object({ email: Joi.string().email().required(), role: Joi.string().valid('admin', 'teacher', 'student').required() })).required() })), async (req, res) => {
  const created = [] as any[];
  for (const u of req.body.users as any[]) {
    const user = await prisma.user.upsert({ where: { email: u.email }, update: { role: u.role }, create: { email: u.email, uid: `uid-${u.email}`.slice(0, 40), role: u.role } });
    created.push(user);
  }
  res.json({ count: created.length });
});

export default router;
