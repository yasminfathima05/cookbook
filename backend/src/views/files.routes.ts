/*
  File routes: upload docs/syllabus/assignments to Firebase Storage via server (for simplicity).
*/
import { Router } from 'express';
import multer from 'multer';
import { verifyFirebaseToken, requireRole } from '../middleware/auth.js';
import { uploadBufferToStorage } from '../services/storage.js';

const router = Router();
const upload = multer({ limits: { fileSize: 10 * 1024 * 1024 } });

router.use(verifyFirebaseToken);

router.post('/syllabus', requireRole('teacher', 'admin'), upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Missing file' });
  const url = await uploadBufferToStorage(req.file.buffer, req.file.mimetype, 'syllabus');
  res.json({ url });
});

router.post('/assignment', requireRole('student', 'teacher', 'admin'), upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Missing file' });
  const url = await uploadBufferToStorage(req.file.buffer, req.file.mimetype, 'assignments');
  res.json({ url });
});

router.post('/notice', requireRole('teacher', 'admin'), upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Missing file' });
  const url = await uploadBufferToStorage(req.file.buffer, req.file.mimetype, 'notices');
  res.json({ url });
});

export default router;
