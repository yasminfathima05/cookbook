/*
Purpose: Backend server entrypoint. Starts the HTTP server.
*/
import app from './app';
import { env } from './config/env';
import { initFirebase } from './config/firebase';

initFirebase();

const port = env.port;
app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
