import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requirePermission } from '../middleware/auth.js';
import { createLead, getLeadById, listLeads, updateLead } from '../services/lead.service.js';
import { LEAD_CONST } from '../models/Lead.js';

const router = Router();

router.use(requireAuth);

const createLeadSchema = z.object({
  customer: z.string().min(1, 'customer is required').max(200),
});

router.post('/', requirePermission('lead:create'), async (req, res, next) => {
  try {
    const body = createLeadSchema.parse(req.body);
    const lead = await createLead(body, req.user);
    res.status(201).json({ lead });
  } catch (e) {
    next(e);
  }
});

router.get('/', requirePermission('lead:read'), async (req, res, next) => {
  try {
    const leads = await listLeads(req.user);
    res.json({ leads });
  } catch (e) {
    next(e);
  }
});

router.get('/:id', requirePermission('lead:read'), async (req, res, next) => {
  try {
    const lead = await getLeadById(req.params.id, req.user);
    res.json({ lead });
  } catch (e) {
    next(e);
  }
});

const patchLeadSchema = z
  .object({
    customer: z.string().min(1).max(200).optional(),
    contactMobile: z.string().max(40).optional(),
    contactEmail: z.string().max(200).refine((v) => v === '' || /.+@.+\..+/.test(v), {
      message: 'invalid email',
    }).optional(),
    projectType: z.enum(LEAD_CONST.PROJECT_TYPES).optional(),
    location: z.string().max(200).optional(),
    capacity: z.union([z.number().nonnegative(), z.null()]).optional(),
    capacityUnit: z.string().optional(),
  })
  .strict();

router.patch('/:id', requirePermission('lead:update'), async (req, res, next) => {
  try {
    const body = patchLeadSchema.parse(req.body);
    const lead = await updateLead(req.params.id, body, req.user);
    res.json({ lead });
  } catch (e) {
    next(e);
  }
});

export default router;
