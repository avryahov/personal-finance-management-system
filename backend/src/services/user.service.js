import mongoose from 'mongoose';

import User from '../models/user.model.js';
import Session from '../models/session.model.js';

import { ERROR_MESSAGES, createHttpError } from '../utils/http-error.js';

const USER_ROLES = Object.freeze(['ADMIN', 'USER']);

const toPublicUser = (user) => {
  if (!user) {
    return null;
  }

  return {
    id: user.id,
    login: user.login,
    email: user.email,
    role: user.role,
    status: user.status,
    preferences: user.preferences,
    createdAt: user.createdAt,
  };
};

const ensureValidRole = (role) => {
  if (typeof role !== 'string' || !USER_ROLES.includes(role.toUpperCase())) {
    throw createHttpError(400, ERROR_MESSAGES.USER_ROLE_INVALID);
  }

  return role.toUpperCase();
};

const ensureUserExists = (user) => {
  if (!user) {
    throw createHttpError(404, ERROR_MESSAGES.USER_NOT_FOUND);
  }
};

const ensureNotLastAdmin = async (user, mongoSession) => {
  if (user.role !== 'ADMIN' || user.status !== 'ACTIVE') {
    return;
  }

  const activeAdminCount = await User.countDocuments({
    role: 'ADMIN',
    status: 'ACTIVE',
  }).session(mongoSession);

  if (activeAdminCount <= 1) {
    throw createHttpError(409, ERROR_MESSAGES.LAST_ADMIN_REQUIRED);
  }
};

export const getUsersList = async () => {
  const users = await User.find()
    .select('login email role status preferences createdAt')
    .sort({
      createdAt: -1,
      _id: -1,
    })
    .lean();

  return users.map((user) => ({
    id: user._id.toString(),
    login: user.login,
    email: user.email,
    role: user.role,
    status: user.status,
    preferences: user.preferences,
    createdAt: user.createdAt,
  }));
};

export const updateUserRoleById = async ({ userId, role }) => {
  const normalizedRole = ensureValidRole(role);

  if (!mongoose.isObjectIdOrHexString(userId)) {
    throw createHttpError(400, ERROR_MESSAGES.USER_ID_INVALID);
  }

  const mongoSession = await mongoose.startSession();

  try {
    let updatedUser = null;

    await mongoSession.withTransaction(async () => {
      const user = await User.findById(userId).session(mongoSession);

      ensureUserExists(user);

      if (user.role === normalizedRole) {
        updatedUser = toPublicUser(user);
        return;
      }

      if (user.role === 'ADMIN' && normalizedRole !== 'ADMIN') {
        await ensureNotLastAdmin(user, mongoSession);
      }

      const result = await User.findOneAndUpdate(
        {
          _id: userId,
          role: user.role,
        },
        {
          $set: {
            role: normalizedRole,
          },
        },
        {
          new: true,
          runValidators: true,
          session: mongoSession,
        },
      );

      ensureUserExists(result);

      updatedUser = toPublicUser(result);
    });

    return updatedUser;
  } finally {
    await mongoSession.endSession();
  }
};

export const deleteUserById = async (userId) => {
  if (!mongoose.isObjectIdOrHexString(userId)) {
    throw createHttpError(400, ERROR_MESSAGES.USER_ID_INVALID);
  }

  const mongoSession = await mongoose.startSession();

  try {
    await mongoSession.withTransaction(async () => {
      const user = await User.findById(userId).session(mongoSession);

      ensureUserExists(user);

      await ensureNotLastAdmin(user, mongoSession);

      await Session.deleteMany(
        {
          userId: user._id,
        },
        {
          session: mongoSession,
        },
      );

      const result = await User.deleteOne(
        {
          _id: user._id,
        },
        {
          session: mongoSession,
        },
      );

      if (result.deletedCount !== 1) {
        throw createHttpError(404, ERROR_MESSAGES.USER_NOT_FOUND);
      }
    });
  } finally {
    await mongoSession.endSession();
  }
};
