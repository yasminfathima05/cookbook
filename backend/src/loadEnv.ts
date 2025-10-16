/*
  Loads environment variables and initializes Firebase Admin SDK.
*/
import dotenv from 'dotenv';
import { initializeApp, applicationDefault, cert } from 'firebase-admin/app';

dotenv.config();

if (!process.env.FIREBASE_PROJECT_ID) {
  // eslint-disable-next-line no-console
  console.warn('FIREBASE_* envs missing. Firebase features will be limited until configured.');
}

if (process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_PROJECT_ID) {
  const credentials = {
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  } as const;
  try {
    initializeApp({
      credential: cert(credentials),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Failed to initialize Firebase Admin:', err);
  }
} else {
  try {
    initializeApp({ credential: applicationDefault() });
  } catch {
    // ignore; not available in CI
  }
}
