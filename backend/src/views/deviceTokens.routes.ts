/*
  Device tokens routes: register/unregister FCM tokens per user.
*/
import { Router } from 'express';
import Joi from 'joi';
import { verifyFirebaseToken, AuthedRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import prisma from '../services/db.js';

const router = Router();
router.use(verifyFirebaseToken);

const registerSchema = Joi.object({ token: Joi.string().required(), platform: Joi.string().default('web') });
router.post('/register', validateBody(registerSchema), async (req: AuthedRequest, res) => {
  const me = await prisma.user.findFirst({ where: { uid: req.user!.uid } });
  const dt = await prisma.deviceToken.upsert({
    where: { token: req.body.token },
    update: { userId: me!.id, platform: req.body.platform },
    create: { userId: me!.id, token: req.body.token, platform: req.body.platform },
  });
  res.json(dt);
});

router.post('/unregister', validateBody(Joi.object({ token: Joi.string().required() })), async (req: AuthedRequest, res) => {
  await prisma.deviceToken.delete({ where: { token: req.body.token } }).catch(() => undefined);
  res.json({ ok: true });
});

export default router;
