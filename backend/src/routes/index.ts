/*
Purpose: Root router combining domain routes and health check.
*/
import { Router } from 'express';
import authRoutes from './auth';
import userRoutes from './users';
import studentRoutes from './students';
import attendanceRoutes from './attendance';
import noticeRoutes from './notices';
import assignmentRoutes from './assignments';
import syllabusRoutes from './syllabus';
import uploadRoutes from './upload';
import notificationRoutes from './notifications';
import emicsRoutes from './emics';
import adminRoutes from './admin';
import courseRoutes from './courses';
import classRoutes from './classes';
import profileRoutes from './profile';
import fcmRoutes from './fcm';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/students', studentRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/notices', noticeRoutes);
router.use('/assignments', assignmentRoutes);
router.use('/syllabus', syllabusRoutes);
router.use('/upload', uploadRoutes);
router.use('/notifications', notificationRoutes);
router.use('/fcm', fcmRoutes);
router.use('/emics', emicsRoutes);
router.use('/admin', adminRoutes);
router.use('/courses', courseRoutes);
router.use('/classes', classRoutes);
router.use('/profile', profileRoutes);

export default router;
