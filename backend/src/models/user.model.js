import mongoose from 'mongoose';

const { Schema, model, models } = mongoose;

const userSchema = new Schema(
  {
    login: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 30,
      match: /^[a-z0-9_]+$/,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },

    passwordHash: {
      type: String,
      required: true,
      select: false,
    },

    pinHash: {
      type: String,
      default: undefined,
      select: false,
    },

    pinIndexHash: {
      type: String,
      default: undefined,
      select: false,
    },

    registrationTokenHash: {
      type: String,
      default: undefined,
      select: false,
    },

    role: {
      type: String,
      enum: ['ADMIN', 'USER'],
      default: 'USER',
      required: true,
    },

    isInitialAdmin: {
      type: Boolean,
      default: false,
      select: false,
    },

    status: {
      type: String,
      enum: ['PENDING_PIN', 'ACTIVE', 'DISABLED'],
      default: 'PENDING_PIN',
      required: true,
    },

    registrationExpiresAt: {
      type: Date,
      default: undefined,
    },

    pinFailedAttempts: {
      type: Number,
      default: 0,
      min: 0,
    },

    pinLockedUntil: {
      type: Date,
      default: undefined,
    },

    pinConfirmedAt: {
      type: Date,
      default: undefined,
    },

    preferences: {
      theme: {
        type: String,
        default: 'system',
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
    strict: 'throw',
  },
);

userSchema.index(
  { login: 1 },
  {
    unique: true,
    name: 'user_login_unique',
  },
);

userSchema.index(
  { email: 1 },
  {
    unique: true,
    name: 'user_email_unique',
  },
);

userSchema.index(
  { pinIndexHash: 1 },
  {
    unique: true,
    sparse: true,
    name: 'user_pin_index_hash_unique',
  },
);

userSchema.index(
  { isInitialAdmin: 1 },
  {
    unique: true,
    partialFilterExpression: {
      isInitialAdmin: true,
    },
    name: 'user_initial_admin_unique',
  },
);

userSchema.index(
  { status: 1, registrationExpiresAt: 1 },
  {
    name: 'user_pending_registration_expiry',
  },
);

const User = models.User || model('User', userSchema);

export default User;
