/*
  Students routes: list/search (admin/teacher), own profile for student.
*/
import { Router } from 'express';
import prisma from '../services/db.js';
import { verifyFirebaseToken, requireRole, AuthedRequest } from '../middleware/auth.js';

const router = Router();

router.use(verifyFirebaseToken);

// GET /students - Admin/Teacher; supports basic pagination and search
router.get('/', requireRole('admin', 'teacher'), async (req, res) => {
  const { q = '', page = '1', pageSize = '20' } = req.query as any;
  const skip = (Number(page) - 1) * Number(pageSize);
  const take = Number(pageSize);
  const where = q
    ? {
        OR: [
          { email: { contains: q as string, mode: 'insensitive' } },
          { studentProfile: { rollNo: { contains: q as string, mode: 'insensitive' } } },
          { displayName: { contains: q as string, mode: 'insensitive' } },
        ],
        role: 'student',
      }
    : { role: 'student' as const };
  const [items, total] = await Promise.all([
    prisma.user.findMany({ where, include: { studentProfile: true }, skip, take, orderBy: { createdAt: 'desc' } }),
    prisma.user.count({ where }),
  ]);
  res.json({ items, total, page: Number(page), pageSize: Number(pageSize) });
});

// GET /students/me - student own profile
router.get('/me', requireRole('student'), async (req: AuthedRequest, res) => {
  const student = await prisma.user.findFirst({ where: { uid: req.user!.uid }, include: { studentProfile: true } });
  res.json(student);
});

// GET /students/:id - Admin/Teacher view
router.get('/:id', requireRole('admin', 'teacher'), async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.params.id }, include: { studentProfile: true } });
  if (!user || user.role !== 'student') return res.status(404).json({ message: 'Not found' });
  res.json(user);
});

export default router;
