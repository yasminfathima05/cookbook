/*
Purpose: User management (admin only). Create teachers/students and assign Firebase custom claims.
*/
import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth';
import { getAuth } from '../config/firebase';
import { prisma } from '../config/prisma';

const router = Router();

router.use(authenticate);

router.get('/', requireRole('admin'), async (_req, res) => {
  const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ users });
});

const roleSchema = z.enum(['admin', 'teacher', 'student']);
const createSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  displayName: z.string().optional(),
  role: roleSchema,
  profile: z.any().optional(),
});

router.post('/', requireRole('admin'), async (req, res) => {
  const parse = createSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: { message: 'Invalid request' } });
  const { email, password, displayName, role, profile } = parse.data;
  try {
    const fbUser = await getAuth().createUser({ email, password, displayName, emailVerified: true });
    await getAuth().setCustomUserClaims(fbUser.uid, { role });
    const user = await prisma.user.create({
      data: { firebaseUid: fbUser.uid, email, role, displayName: displayName || null },
    });

    if (role === 'student') {
      await prisma.studentProfile.create({
        data: {
          userId: user.id,
          rollNo: profile?.rollNo ?? `R-${Math.floor(Math.random() * 100000)}`,
          course: profile?.course ?? 'General',
          year: profile?.year ?? 1,
          emergencyContact: profile?.emergencyContact ?? null,
        },
      });
    } else if (role === 'teacher') {
      await prisma.teacherProfile.create({
        data: {
          userId: user.id,
          department: profile?.department ?? null,
          designation: profile?.designation ?? null,
        },
      });
    }

    res.status(201).json({ userId: user.id });
  } catch (e: any) {
    res.status(400).json({ error: { message: e.message || 'Unable to create user' } });
  }
});

export default router;
