import { HttpError } from './error.js';
import { verifyToken } from '../utils/jwt.js';

export function requireAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(new HttpError(401, 'missing_or_invalid_authorization'));
  }
  try {
    req.user = verifyToken(token);
    return next();
  } catch (_e) {
    return next(new HttpError(401, 'invalid_or_expired_token'));
  }
}

export function requirePermission(capability) {
  return function (req, _res, next) {
    if (!req.user) return next(new HttpError(401, 'unauthenticated'));
    const perms = req.user.permissions || [];
    if (!perms.includes(capability)) {
      return next(new HttpError(403, 'forbidden', { required: capability }));
    }
    return next();
  };
}
