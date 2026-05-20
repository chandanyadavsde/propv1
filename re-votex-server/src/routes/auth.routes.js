import { Router } from 'express';
import { z } from 'zod';
import { login } from '../services/auth.service.js';
import { requireAuth } from '../middleware/auth.js';
import { getUserById } from '../services/user.service.js';

const router = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post('/login', async (req, res, next) => {
  try {
    const body = loginSchema.parse(req.body);
    const result = await login(body);
    res.json(result);
  } catch (e) {
    next(e);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await getUserById(req.user.sub);
    res.json({ user });
  } catch (e) {
    next(e);
  }
});

export default router;
