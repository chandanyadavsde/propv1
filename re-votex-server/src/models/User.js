import mongoose from 'mongoose';

const ROLES = ['admin', 'head', 'bd', 'technical', 'lead'];

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    initials: { type: String, trim: true, default: '' },
    role: { type: String, enum: ROLES, required: true },
    permissions: { type: [String], default: [] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

userSchema.methods.toPublic = function toPublic() {
  return {
    id: this._id.toString(),
    email: this.email,
    name: this.name,
    initials: this.initials,
    role: this.role,
    permissions: this.permissions,
    active: this.active,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const User = mongoose.model('User', userSchema);
export const USER_ROLES = ROLES;
