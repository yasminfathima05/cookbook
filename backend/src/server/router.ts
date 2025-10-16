/*
  Main API router mounts sub-routers and Swagger docs endpoint.
*/
import { Router } from 'express';
import authRouter from '../views/auth.routes.js';
import usersRouter from '../views/users.routes.js';
import studentsRouter from '../views/students.routes.js';
import attendanceRouter from '../views/attendance.routes.js';
import noticesRouter from '../views/notices.routes.js';
import assignmentsRouter from '../views/assignments.routes.js';
import syllabusRouter from '../views/syllabus.routes.js';
import notificationsRouter from '../views/notifications.routes.js';
import emicsRouter from '../views/emics.routes.js';
import deviceTokensRouter from '../views/deviceTokens.routes.js';
import swaggerUi from 'swagger-ui-express';
import { openApiSpec } from '../swagger/openapi.js';
import filesRouter from '../views/files.routes.js';

const router = Router();

router.use('/auth', authRouter);
router.use('/users', usersRouter);
router.use('/students', studentsRouter);
router.use('/attendance', attendanceRouter);
router.use('/notices', noticesRouter);
router.use('/assignments', assignmentsRouter);
router.use('/syllabus', syllabusRouter);
router.use('/notifications', notificationsRouter);
router.use('/emics', emicsRouter);
router.use('/devices', deviceTokensRouter);
router.use('/files', filesRouter);

router.use('/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

export default router;
