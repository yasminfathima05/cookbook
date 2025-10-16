/*
Purpose: EMICS integration sample endpoints: sync and webhook receiver.
*/
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';

const router = Router();

router.get('/sync', async (_req, res) => {
  // Example: return mapping status
  res.json({ status: 'ok', mappedEntities: ['students', 'courses', 'classes'] });
});

const webhookSchema = z.object({ event: z.string(), payload: z.any() });
router.post('/webhook', async (req, res) => {
  const parse = webhookSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: { message: 'Invalid webhook' } });
  await prisma.activityLog.create({ data: { actorId: (await prisma.user.findFirst({ where: { role: 'admin' } }))?.id || '00000000-0000-0000-0000-000000000000', action: 'emics:webhook', entity: parse.data.event, meta: parse.data.payload } });
  res.json({ ok: true });
});

export default router;
