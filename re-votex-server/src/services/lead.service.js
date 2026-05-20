import mongoose from 'mongoose';
import { Lead } from '../models/Lead.js';
import { HttpError } from '../middleware/error.js';

// Head sees every lead. Everyone else sees leads they created or are assigned
// to. Per CLAUDE.md the right long-term gate is a capability like
// `lead:read:all`; keeping role-based for now to avoid premature abstraction.
function visibilityFilterFor(user) {
  if (user.role === 'head' || user.role === 'admin') return {};
  const userId = new mongoose.Types.ObjectId(user.sub);
  return { $or: [{ createdBy: userId }, { assignedTo: userId }] };
}

export async function createLead({ customer }, currentUser) {
  const doc = await Lead.create({
    customer: customer.trim(),
    source: 'bd-created',
    status: 'pending',
    reviewState: null,
    createdBy: currentUser.sub,
  });
  return doc.toPublic();
}

export async function listLeads(currentUser) {
  const filter = visibilityFilterFor(currentUser);
  const docs = await Lead.find(filter).sort({ createdAt: -1 }).limit(200);
  return docs.map((d) => d.toPublic());
}

export async function getLeadById(id, currentUser) {
  const doc = await loadVisibleLeadDoc(id, currentUser);
  return doc.toPublic();
}

// Editable subset of fields. Status, review*, createdBy, assignedTo,
// extraNotes, uploads, media — all server-managed or have dedicated routes.
const EDITABLE_FIELDS = [
  'customer',
  'contactMobile',
  'contactEmail',
  'projectType',
  'location',
  'capacity',
  'capacityUnit',
];

export async function updateLead(id, partial, currentUser) {
  const doc = await loadVisibleLeadDoc(id, currentUser);
  for (const key of Object.keys(partial)) {
    if (!EDITABLE_FIELDS.includes(key)) continue;
    doc[key] = partial[key];
  }
  await doc.save();
  return doc.toPublic();
}

async function loadVisibleLeadDoc(id, currentUser) {
  if (!mongoose.isValidObjectId(id)) {
    throw new HttpError(400, 'invalid_id');
  }
  const doc = await Lead.findById(id);
  if (!doc) throw new HttpError(404, 'lead_not_found');
  if (currentUser.role !== 'head' && currentUser.role !== 'admin') {
    const me = currentUser.sub;
    const owns = doc.createdBy?.toString() === me;
    const assigned = (doc.assignedTo || []).some((x) => x.toString() === me);
    if (!owns && !assigned) throw new HttpError(403, 'forbidden');
  }
  return doc;
}
