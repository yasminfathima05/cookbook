/*
  Attendance routes: create/update by admin/teacher; student can view own records.
*/
import { Router } from 'express';
import prisma from '../services/db.js';
import { verifyFirebaseToken, requireRole, AuthedRequest } from '../middleware/auth.js';
import Joi from 'joi';
import { validateBody, validateQuery } from '../middleware/validate.js';
import { Parser } from 'json2csv';

const router = Router();
router.use(verifyFirebaseToken);

const createSchema = Joi.object({
  classId: Joi.string().required(),
  records: Joi.array()
    .items(Joi.object({ studentId: Joi.string().required(), date: Joi.date().required(), status: Joi.string().valid('PRESENT', 'ABSENT', 'LEAVE').required() }))
    .min(1)
    .required(),
});

router.post('/', requireRole('admin', 'teacher'), validateBody(createSchema), async (req: AuthedRequest, res) => {
  const { classId, records } = req.body as any;
  const results = await Promise.all(
    (records as any[]).map((r) =>
      prisma.attendanceRecord.upsert({
        where: { classId_studentId_date: { classId, studentId: r.studentId, date: new Date(r.date) } },
        create: { classId, studentId: r.studentId, date: new Date(r.date), status: r.status },
        update: { status: r.status },
      })
    )
  );
  res.json({ count: results.length });
});

router.get('/student/:studentId', validateQuery(Joi.object({ from: Joi.date().optional(), to: Joi.date().optional() })), async (req: AuthedRequest, res) => {
  const { from, to } = req.query as any;
  const where: any = { studentId: req.params.studentId };
  if (from) where.date = { gte: new Date(from) };
  if (to) where.date = { ...(where.date || {}), lte: new Date(to) };

  // Role-dependent access
  if (req.user!.role === 'student') {
    const me = await prisma.user.findFirst({ where: { uid: req.user!.uid }, include: { studentProfile: true } });
    if (!me || me.studentProfile?.id !== req.params.studentId) return res.status(403).json({ message: 'Forbidden' });
  }

  const items = await prisma.attendanceRecord.findMany({ where, orderBy: { date: 'desc' } });
  res.json(items);
});

// GET /attendance/export/csv?classId=...&month=YYYY-MM - teacher/admin only
router.get('/export/csv', requireRole('teacher', 'admin'), validateQuery(Joi.object({ classId: Joi.string().required(), month: Joi.string().pattern(/^\d{4}-\d{2}$/).required() })), async (req, res) => {
  const { classId, month } = req.query as any;
  const [year, mon] = month.split('-').map((n: string) => Number(n));
  const from = new Date(Date.UTC(year, mon - 1, 1));
  const to = new Date(Date.UTC(year, mon, 0, 23, 59, 59));
  const records = await prisma.attendanceRecord.findMany({
    where: { classId, date: { gte: from, lte: to } },
    include: { student: { include: { user: true } } },
    orderBy: { date: 'asc' },
  });
  const rows = records.map((r) => ({
    date: r.date.toISOString().slice(0, 10),
    student: r.student.user.displayName || r.student.user.email,
    rollNo: r.student.rollNo,
    status: r.status,
  }));
  const parser = new Parser({ fields: ['date', 'student', 'rollNo', 'status'] });
  const csv = parser.parse(rows);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=attendance-${classId}-${month}.csv`);
  res.send(csv);
});

export default router;
