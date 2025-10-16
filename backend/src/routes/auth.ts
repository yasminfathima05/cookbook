/*
Purpose: Auth-related routes. Accept Firebase ID token to establish server session context.
Note: Email/password authentication is handled client-side via Firebase Auth SDK.
*/
import { Router } from 'express';
import { z } from 'zod';
import { getAuth } from '../config/firebase';
import { prisma } from '../config/prisma';

const router = Router();

const tokenSchema = z.object({ idToken: z.string().min(10) });

router.post('/login', async (req, res) => {
  const parse = tokenSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: { message: 'Invalid request' } });
  try {
    const decoded = await getAuth().verifyIdToken(parse.data.idToken);
    const user = await prisma.user.findUnique({ where: { firebaseUid: decoded.uid }, include: { student: true, teacher: true } });
    if (!user) {
      return res.status(404).json({ error: { message: 'User not found in system' } });
    }
    return res.json({ user });
  } catch (e: any) {
    return res.status(401).json({ error: { message: 'Invalid token' } });
  }
});

const resetSchema = z.object({ email: z.string().email() });
router.post('/reset', async (req, res) => {
  const parse = resetSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: { message: 'Invalid request' } });
  try {
    await getAuth().generatePasswordResetLink(parse.data.email);
    return res.json({ ok: true });
  } catch (e: any) {
    return res.status(400).json({ error: { message: 'Unable to send reset link' } });
  }
});

export default router;
