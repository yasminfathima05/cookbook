/*
  Auth middleware to verify Firebase ID tokens and attach user claims.
  Also includes role guard helpers.
*/
import { Request, Response, NextFunction } from 'express';
import { getAuth } from 'firebase-admin/auth';

export type AppRole = 'admin' | 'teacher' | 'student';

export interface AuthedRequest extends Request {
  user?: {
    uid: string;
    email?: string;
    role: AppRole;
  };
}

export async function verifyFirebaseToken(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const authz = req.headers.authorization || '';
    const token = authz.startsWith('Bearer ') ? authz.substring(7) : undefined;
    if (!token) return res.status(401).json({ message: 'Missing bearer token' });
    const decoded = await getAuth().verifyIdToken(token);
    const role = (decoded.role || decoded.customClaims?.role) as AppRole | undefined;
    if (!role || !['admin', 'teacher', 'student'].includes(role)) {
      return res.status(403).json({ message: 'Invalid or missing role claim' });
    }
    req.user = { uid: decoded.uid, email: decoded.email, role };
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

export function requireRole(...allowed: AppRole[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    if (!allowed.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
    next();
  };
}
