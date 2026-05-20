import { User, USER_ROLES } from '../models/User.js';
import { hashPassword } from '../utils/hash.js';
import { initialsFromName } from '../utils/initials.js';
import { HttpError } from '../middleware/error.js';

export async function countUsers() {
  return User.countDocuments();
}

export async function createUser(input) {
  if (!USER_ROLES.includes(input.role)) {
    throw new HttpError(400, 'invalid_role', { allowed: USER_ROLES });
  }
  const passwordHash = await hashPassword(input.password);
  const doc = await User.create({
    email: input.email.trim().toLowerCase(),
    passwordHash,
    name: input.name.trim(),
    initials: input.initials?.trim() || initialsFromName(input.name),
    role: input.role,
    permissions: input.permissions ?? [],
    active: input.active ?? true,
  });
  return doc.toPublic();
}

export async function getUserById(id) {
  const doc = await User.findById(id);
  if (!doc) throw new HttpError(404, 'user_not_found');
  return doc.toPublic();
}
