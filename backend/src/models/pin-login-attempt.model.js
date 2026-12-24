import mongoose from 'mongoose';

const { Schema, model, models } = mongoose;

const pinLoginAttemptSchema = new Schema(
  {
    ipHash: {
      type: String,
      required: true,
    },

    windowStartedAt: {
      type: Date,
      required: true,
    },

    failedAttempts: {
      type: Number,
      required: true,
      min: 0,
    },

    lockedUntil: {
      type: Date,
      default: null,
    },

    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    versionKey: false,
    strict: 'throw',
  },
);

pinLoginAttemptSchema.index({ ipHash: 1 }, { unique: true, name: 'pin_login_attempt_ip_unique' });

pinLoginAttemptSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0, name: 'pin_login_attempt_ttl' },
);

const PinLoginAttempt = models.PinLoginAttempt || model('PinLoginAttempt', pinLoginAttemptSchema);

export default PinLoginAttempt;
