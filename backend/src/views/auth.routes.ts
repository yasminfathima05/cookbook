/*
  Auth routes: login echo, password reset relay, and role claim sync endpoint for admin.
*/
import { Router } from 'express';
import Joi from 'joi';
import { validateBody } from '../middleware/validate.js';
import { verifyFirebaseToken, requireRole, AuthedRequest } from '../middleware/auth.js';
import { getAuth } from 'firebase-admin/auth';

const router = Router();

// POST /auth/login - client already got Firebase ID token; we just verify and echo basic session info
router.post('/login', verifyFirebaseToken, async (req: AuthedRequest, res) => {
  return res.json({
    uid: req.user!.uid,
    email: req.user!.email,
    role: req.user!.role,
    tokenType: 'firebase-id',
  });
});

// POST /auth/reset - initiate Firebase password reset email (client can also do this directly)
router.post('/reset', validateBody(Joi.object({ email: Joi.string().email().required() })), async (req, res) => {
  const { email } = req.body as { email: string };
  try {
    const link = await getAuth().generatePasswordResetLink(email);
    // In production you can send this via email provider; here we just return link
    return res.json({ resetLink: link });
  } catch (e) {
    return res.status(400).json({ message: 'Failed to initiate reset' });
  }
});

// POST /auth/claims - admin can set custom role claims for a user (maps to Role)
router.post(
  '/claims',
  verifyFirebaseToken,
  requireRole('admin'),
  validateBody(Joi.object({ uid: Joi.string().required(), role: Joi.string().valid('admin', 'teacher', 'student').required() })),
  async (req, res) => {
    const { uid, role } = req.body as { uid: string; role: 'admin' | 'teacher' | 'student' };
    await getAuth().setCustomUserClaims(uid, { role });
    return res.json({ ok: true });
  }
);

export default router;
