/*
Purpose: Initialize Firebase Admin SDK for auth, storage, and messaging.
Supports both production (service account) and local emulator usage.
*/
import admin from 'firebase-admin';
import { env } from './env';

let initialized = false;

export function initFirebase(): void {
  if (initialized) return;

  if (env.firebase.useEmulator) {
    process.env.FIREBASE_AUTH_EMULATOR_HOST = process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9099';
    admin.initializeApp({
      projectId: env.firebase.projectId || 'demo-edu',
      storageBucket: env.firebase.storageBucket || 'demo-edu.appspot.com',
    });
  } else if (env.firebase.serviceAccountJson) {
    // Load credentials from JSON file path
    const serviceAccount = require(env.firebase.serviceAccountJson);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      storageBucket: env.firebase.storageBucket,
    });
  } else if (env.firebase.clientEmail && env.firebase.privateKey && env.firebase.projectId) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: env.firebase.projectId,
        clientEmail: env.firebase.clientEmail,
        privateKey: env.firebase.privateKey,
      }),
      storageBucket: env.firebase.storageBucket,
    });
  } else {
    // Fallback to application default credentials if available
    admin.initializeApp({
      storageBucket: env.firebase.storageBucket,
    });
  }

  initialized = true;
}

export function getAuth() {
  initFirebase();
  return admin.auth();
}

export function getMessaging() {
  initFirebase();
  return admin.messaging();
}

export function getStorageBucket() {
  initFirebase();
  return admin.storage().bucket();
}
