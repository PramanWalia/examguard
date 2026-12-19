import { asyncHandler } from './asyncHandler.js';
import { forbidden, unauthorized } from '../utils/errors.js';
import { verifyAccessToken } from '../utils/tokens.js';

// Both the limiter and requireAuth use the same verified claims for this request.
const verifiedClaims = new WeakMap();

export const accessClaims = (req) => {
  if (verifiedClaims.has(req)) return verifiedClaims.get(req);
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  try {
    const claims = verifyAccessToken(header.slice(7));
    if (claims.type === 'refresh' || !claims.sub) return null;
    verifiedClaims.set(req, claims);
    return claims;
  } catch {
    return null;
  }
};

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const payload = accessClaims(req);
  if (!payload) throw unauthorized();

  const { userRepo } = req.app.locals.repos;
  const user = await userRepo.findById(payload.sub);
  if (!user || user.tokenVersion !== payload.tv) throw unauthorized();

  if (payload.sid && typeof userRepo.findSession === 'function') {
    const session = await userRepo.findSession(user.id, payload.sid);
    if (!session || session.revokedAt) {
      throw unauthorized();
    }
  }

  if (!user.isActive) throw forbidden('This account is inactive.');

  req.user = user;
  req.authPayload = payload;
  next();
});

export const requireRole =
  (...roles) =>
  (req, _res, next) => {
    if (!roles.includes(req.user.role)) return next(forbidden());
    next();
  };
