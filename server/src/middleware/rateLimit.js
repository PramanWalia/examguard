import rateLimit from 'express-rate-limit';

import { accessClaims } from './auth.js';
import { config } from '../config/env.js';

const handler = (_req, res) => {
  res.status(429).json({
    success: false,
    error: { code: 'RATE_LIMITED', message: 'Too many requests. Try again later.' },
  });
};

const build = (limit, options) =>
  rateLimit({
    windowMs: config.RATE_LIMIT_WINDOW_MS,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    handler,
    ...options,
    // Tests exercise business behaviour; hammering the limiter is covered by its own smoke test.
    skip: () => config.NODE_ENV === 'test',
  });

export const globalLimiter = build(config.RATE_LIMIT_MAX, {
  keyGenerator(req) {
    const claims = accessClaims(req);
    if (!claims) return 'ip:' + req.ip;
    // Reserve submission capacity even if a student's autosaves reach the limit.
    const submit = req.method === 'POST' && /^\/attempts\/[^/]+\/submit\/?$/i.test(req.path);
    return (submit ? 'submit:' : 'user:') + claims.sub;
  },
});

export const authLimiter = build(config.AUTH_RATE_LIMIT_MAX, {
  // Successful sign-ins and cookie rotations shouldn't exhaust a classroom's quota.
  skipSuccessfulRequests: true,
});
