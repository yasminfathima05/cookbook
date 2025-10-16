/*
Purpose: Extend Express Request type to include authenticated user info.
*/
import 'express';

declare global {
  namespace Express {
    interface UserClaims {
      uid: string;
      email?: string;
      role?: 'admin' | 'teacher' | 'student';
    }
    interface Request {
      user?: UserClaims;
    }
  }
}
export {};
