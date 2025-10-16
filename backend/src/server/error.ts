/*
  Centralized 404 and error handlers.
*/
import { NextFunction, Request, Response } from 'express';
import createError from 'http-errors';

export function notFoundHandler(_req: Request, _res: Response, next: NextFunction) {
  next(createError(404, 'Route not found'));
}

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  const status = err.status || 500;
  const message = err.expose ? err.message : 'Internal Server Error';
  const payload: any = { message };
  if (process.env.NODE_ENV !== 'production' && err.stack) {
    payload.stack = err.stack;
  }
  res.status(status).json(payload);
}
