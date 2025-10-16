/*
Purpose: Simple rate limiting middleware using express-rate-limit.
*/
import rateLimitLib from 'express-rate-limit';

export const rateLimit = rateLimitLib({ windowMs: 60 * 1000, max: 100, standardHeaders: true, legacyHeaders: false });
