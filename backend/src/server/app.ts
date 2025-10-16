/*
  Express application initialization: security, logging, routes, error handling.
*/
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import { notFoundHandler, errorHandler } from '../server/error.js';
import router from '../server/router.js';

const app = express();

app.use(helmet());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

const corsOrigin = process.env.CORS_ORIGIN?.split(',').map(s => s.trim()) || ['http://localhost:5173'];
app.use(cors({ origin: corsOrigin, credentials: true }));

const limiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 60_000),
  max: Number(process.env.RATE_LIMIT_MAX || 100),
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(['/auth', '/api/auth'], limiter);

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api', router);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
