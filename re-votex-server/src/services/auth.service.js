import { User } from '../models/User.js';
import { verifyPassword } from '../utils/hash.js';
import { signToken } from '../utils/jwt.js';
import { HttpError } from '../middleware/error.js';

export async function login({ email, password }) {
  const normalized = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalized });
  if (!user || !user.active) {
    throw new HttpError(401, 'invalid_credentials');
  }
  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) {
    throw new HttpError(401, 'invalid_credentials');
  }
  const publicUser = user.toPublic();
  const token = signToken({
    sub: publicUser.id,
    email: publicUser.email,
    name: publicUser.name,
    initials: publicUser.initials,
    role: publicUser.role,
    permissions: publicUser.permissions,
  });
  return { token, user: publicUser };
}
