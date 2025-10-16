/*
Purpose: Construct and configure the Express app.
*/
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { requestLogger } from './utils/logger';
import { errorHandler } from './middleware/errorHandler';
import { rateLimit } from './middleware/rateLimit';
import router from './routes';
import { env } from './config/env';

const app = express();

app.use(helmet());
app.use(cors({ origin: env.webOrigin, credentials: true }));
app.use(compression());
app.use(express.json({ limit: '5mb' }));
app.use(requestLogger);
app.use(rateLimit);

app.use('/api', router);

app.use(errorHandler);

export default app;
