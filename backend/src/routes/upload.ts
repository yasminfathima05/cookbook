/*
Purpose: Upload endpoint to proxy files into Firebase Storage. For simplicity accepts base64; in production use signed URLs or multipart.
*/
import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth';
import { uploadBufferToStorage } from '../utils/storage';

const router = Router();
router.use(authenticate);

const uploadSchema = z.object({ base64: z.string(), contentType: z.string(), folder: z.string().default('uploads') });

router.post('/', requireRole('admin', 'teacher', 'student'), async (req, res) => {
  const parse = uploadSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: { message: 'Invalid request' } });
  const buffer = Buffer.from(parse.data.base64, 'base64');
  const url = await uploadBufferToStorage(buffer, parse.data.contentType, parse.data.folder);
  res.status(201).json({ url });
});

export default router;
