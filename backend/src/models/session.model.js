import mongoose from "mongoose";

const { Schema, model, models } = mongoose;

const sessionSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    tokenHash: {
      type: String,
      required: true,
      select: false,
    },

    createdAt: {
      type: Date,
      default: Date.now,
      required: true,
    },

    lastActivityAt: {
      type: Date,
      default: Date.now,
      required: true,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    absoluteExpiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    versionKey: false,
    strict: "throw",
  },
);

sessionSchema.index(
  { tokenHash: 1 },
  { unique: true, name: "session_token_hash_unique" },
);

sessionSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0, name: "session_ttl" },
);

sessionSchema.index(
  { userId: 1, expiresAt: 1 },
  { name: "session_user_expiry" },
);

const Session = models.Session || model("Session", sessionSchema);

export default Session;
