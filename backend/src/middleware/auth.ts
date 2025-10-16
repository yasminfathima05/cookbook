/*
Purpose: Authenticate requests via Firebase ID token and attach user claims.
*/
import { Request, Response, NextFunction } from 'express';
import { getAuth } from '../config/firebase';

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization || '';
  const [, token] = header.split(' ');
  if (!token) {
    return res.status(401).json({ error: { message: 'Missing Authorization header' } });
  }
  try {
    const decoded = await getAuth().verifyIdToken(token);
    const role = (decoded.role as 'admin' | 'teacher' | 'student' | undefined) || undefined;
    req.user = { uid: decoded.uid, email: decoded.email, role };
    return next();
  } catch (err: any) {
    return res.status(401).json({ error: { message: 'Invalid token' } });
  }
}

export function requireRole(...roles: Array<'admin' | 'teacher' | 'student'>) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user?.role || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: { message: 'Forbidden' } });
    }
    next();
  };
}
