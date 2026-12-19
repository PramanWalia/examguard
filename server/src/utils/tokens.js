import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';

import { config } from '../config/env.js';

const DEFAULT_REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const DURATION_UNITS = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

export const parseTtlMs = (ttl, fallback = DEFAULT_REFRESH_TTL_MS) => {
  if (typeof ttl === 'number' && Number.isFinite(ttl) && ttl > 0) return ttl;
  const match = String(ttl || '').trim().match(/^(\d+)([smhd])$/);
  if (!match) return fallback;
  return Number(match[1]) * DURATION_UNITS[match[2]];
};

export const refreshTtlMs = () => parseTtlMs(config.REFRESH_TOKEN_TTL, DEFAULT_REFRESH_TTL_MS);

export const newSessionIdentifiers = () => ({
  sid: randomUUID(),
  jti: randomUUID(),
});

export const signAccessToken = (user, { sid = null, jti = null } = {}) =>
  jwt.sign(
    {
      sub: user.id,
      role: user.role,
      tv: user.tokenVersion,
      ...(sid ? { sid } : {}),
      ...(jti ? { jti } : {}),
    },
    config.JWT_ACCESS_SECRET,
    { expiresIn: config.ACCESS_TOKEN_TTL },
  );

export const signRefreshToken = (user, { sid = null, jti = null } = {}) =>
  jwt.sign(
    {
      sub: user.id,
      tv: user.tokenVersion,
      type: 'refresh',
      ...(sid ? { sid } : {}),
      ...(jti ? { jti } : {}),
    },
    config.JWT_REFRESH_SECRET,
    { expiresIn: config.REFRESH_TOKEN_TTL },
  );

export const verifyAccessToken = (token) =>
  jwt.verify(token, config.JWT_ACCESS_SECRET, { algorithms: ['HS256'] });

export const verifyRefreshToken = (token) => {
  const payload = jwt.verify(token, config.JWT_REFRESH_SECRET, { algorithms: ['HS256'] });
  if (payload?.type !== 'refresh') {
    throw new Error('Invalid token type.');
  }
  return payload;
};

export const refreshCookieOptions = () => ({
  httpOnly: true,
  secure: config.NODE_ENV === 'production' || Boolean(config.COOKIE_SECURE),
  sameSite: 'lax',
  path: '/api/v1/auth',
  maxAge: refreshTtlMs(),
});

export const clearRefreshCookieOptions = () => ({
  httpOnly: true,
  secure: config.NODE_ENV === 'production' || Boolean(config.COOKIE_SECURE),
  sameSite: 'lax',
  path: '/api/v1/auth',
  maxAge: 0,
});
