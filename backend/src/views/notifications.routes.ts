/*
  Notifications routes: in-app notification center.
*/
import { Router } from 'express';
import prisma from '../services/db.js';
import { verifyFirebaseToken, AuthedRequest } from '../middleware/auth.js';

const router = Router();
router.use(verifyFirebaseToken);

router.get('/', async (req: AuthedRequest, res) => {
  const me = await prisma.user.findFirst({ where: { uid: req.user!.uid } });
  const items = await prisma.notification.findMany({ where: { userId: me!.id }, orderBy: { createdAt: 'desc' } });
  res.json(items);
});

router.post('/:id/read', async (req: AuthedRequest, res) => {
  const me = await prisma.user.findFirst({ where: { uid: req.user!.uid } });
  const updated = await prisma.notification.update({ where: { id: req.params.id }, data: { read: true } });
  res.json(updated);
});

export default router;
