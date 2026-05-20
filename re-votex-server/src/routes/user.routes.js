import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requirePermission } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';
import { verifyToken } from '../utils/jwt.js';
import { countUsers, createUser, getUserById } from '../services/user.service.js';
import { USER_ROLES } from '../models/User.js';

const router = Router();

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'password must be at least 8 chars'),
  name: z.string().min(1),
  initials: z.string().min(1).max(4).optional(),
  role: z.enum(USER_ROLES),
  permissions: z.array(z.string()).optional(),
  active: z.boolean().optional(),
});

// Bootstrap-open-while-empty: the very first user can be created without auth.
// Once any user exists, the caller must hold the `user:create` permission.
async function userCreateGate(req, _res, next) {
  try {
    const count = await countUsers();
    if (count === 0) return next();
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) {
      return next(new HttpError(401, 'authentication_required_after_bootstrap'));
    }
    try {
      req.user = verifyToken(token);
    } catch (_e) {
      return next(new HttpError(401, 'invalid_or_expired_token'));
    }
    const perms = req.user.permissions || [];
    if (!perms.includes('user:create')) {
      return next(new HttpError(403, 'forbidden', { required: 'user:create' }));
    }
    return next();
  } catch (e) {
    return next(e);
  }
}

router.post('/', userCreateGate, async (req, res, next) => {
  try {
    const body = createUserSchema.parse(req.body);
    const user = await createUser(body);
    res.status(201).json({ user });
  } catch (e) {
    next(e);
  }
});

router.get('/:id', requireAuth, requirePermission('user:read'), async (req, res, next) => {
  try {
    const user = await getUserById(req.params.id);
    res.json({ user });
  } catch (e) {
    next(e);
  }
});

export default router;
