import mongoose from 'mongoose';

const LEAD_SOURCES = ['inbound', 'partner', 'referral', 'telecaller', 'bd-created'];
const LEAD_STATUSES = ['pending', 'assigned', 'rejected'];
const LEAD_REVIEW_STATES = [null, 'pending', 'approved', 'discarded'];
const PROJECT_TYPES = ['', 'Ground Mount', 'Rooftop'];

const extraNoteSchema = new mongoose.Schema(
  {
    author: String,
    authorInitials: String,
    authorRole: String,
    when: { type: Date, default: Date.now },
    text: { type: String, required: true },
  },
  { _id: true },
);

const uploadSchema = new mongoose.Schema(
  {
    kind: String,
    name: String,
    size: String,
    src: String,
    when: { type: Date, default: Date.now },
  },
  { _id: true },
);

const mediaSchema = new mongoose.Schema(
  {
    kind: { type: String, default: 'image' },
    src: String,
    label: String,
    when: { type: Date, default: Date.now },
  },
  { _id: true },
);

const leadSchema = new mongoose.Schema(
  {
    customer: { type: String, required: true, trim: true },
    source: { type: String, enum: LEAD_SOURCES, default: 'bd-created' },
    status: { type: String, enum: LEAD_STATUSES, default: 'pending', index: true },

    // Two-axis lifecycle — see frontend CONTEXT.md §6
    reviewState: { type: String, enum: LEAD_REVIEW_STATES, default: null },
    reviewSubmittedAt: { type: Date, default: null },
    reviewSubmittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewDecisionAt: { type: Date, default: null },
    reviewDiscardNote: { type: String, default: null },
    reviewedAt: { type: Date, default: null },

    // Form fields filled on the Main tab
    contactMobile: { type: String, default: '', trim: true },
    contactEmail: { type: String, default: '', trim: true, lowercase: true },
    projectType: { type: String, default: '', enum: PROJECT_TYPES },
    location: { type: String, default: '', trim: true },
    capacity: { type: Number, default: null, min: 0 },
    capacityUnit: { type: String, default: 'MWp' },

    // Assignment
    assignedTo: { type: [mongoose.Schema.Types.ObjectId], ref: 'User', default: [] },
    assignedAt: { type: Date, default: null },

    // Conversion to proposal
    converted: { type: Boolean, default: false },
    convertedAt: { type: Date, default: null },

    // External CRM stub
    freshsalesLeadId: { type: String, default: '' },
    telecaller: { type: String, default: '' },
    telecallerNotes: { type: String, default: '' },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

    extraNotes: { type: [extraNoteSchema], default: [] },
    uploads: { type: [uploadSchema], default: [] },
    media: { type: [mediaSchema], default: [] },

    chatSeed: { type: String, default: null },
  },
  { timestamps: true },
);

leadSchema.methods.toPublic = function toPublic() {
  const o = this.toObject({ versionKey: false });
  o.id = o._id.toString();
  delete o._id;
  if (Array.isArray(o.assignedTo)) o.assignedTo = o.assignedTo.map((x) => x.toString());
  if (o.createdBy) o.createdBy = o.createdBy.toString();
  if (o.reviewSubmittedBy) o.reviewSubmittedBy = o.reviewSubmittedBy.toString();
  return o;
};

export const Lead = mongoose.model('Lead', leadSchema);
export const LEAD_CONST = { LEAD_SOURCES, LEAD_STATUSES, LEAD_REVIEW_STATES, PROJECT_TYPES };
