/*
  Entry point to start the HTTP server. Loads environment, initializes Firebase Admin, Prisma, and Express app.
*/
import './loadEnv.js';
import app from './server/app.js';

const port = Number(process.env.PORT || 4000);

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend listening on http://localhost:${port}`);
});
