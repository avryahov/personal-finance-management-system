import mongoose from 'mongoose';

import User from '../models/user.model.js';
import { createSession } from './session.service.js';

import { hashPassword, hashPin, verifyPin } from '../utils/credentials.js';

import { createPinIndex } from '../utils/pin-index.js';

import { createRegistrationToken, verifyRegistrationToken } from '../utils/registration-token.js';

import { ERROR_MESSAGES, createHttpError } from '../utils/http-error.js';

const REGISTRATION_TTL_MS = 30 * 60 * 1000;

/**
 * Проверяет корректность ObjectId регистрации.
 */
const isValidRegistrationId = (registrationId) => {
  return typeof registrationId === 'string' && mongoose.isObjectIdOrHexString(registrationId);
};

/**
 * Распознаёт конфликт уникального индекса MongoDB.
 */
const isDuplicateFieldError = (error, field) => {
  if (error?.code !== 11000) {
    return false;
  }

  if (Object.prototype.hasOwnProperty.call(error.keyPattern ?? {}, field)) {
    return true;
  }

  if (Object.prototype.hasOwnProperty.call(error.keyValue ?? {}, field)) {
    return true;
  }

  return typeof error.message === 'string' && error.message.includes(field);
};

/**
 * Преобразует пользователя в публичный DTO.
 */
const toPublicUser = (user) => ({
  id: user.id,
  login: user.login,
  email: user.email,
  role: user.role,
  preferences: user.preferences,
  createdAt: user.createdAt,
});

/**
 * Находит незавершённую регистрацию и проверяет Registration Token.
 */
const findPendingRegistration = async ({ registrationId, registrationToken }) => {
  if (
    !isValidRegistrationId(registrationId) ||
    typeof registrationToken !== 'string' ||
    registrationToken.length !== 43
  ) {
    throw createHttpError(404, ERROR_MESSAGES.REGISTRATION_NOT_FOUND);
  }

  const user = await User.findOne({
    _id: registrationId,
    status: 'PENDING_PIN',
  }).select('+registrationTokenHash +pinHash');

  if (!user) {
    throw createHttpError(404, ERROR_MESSAGES.REGISTRATION_NOT_FOUND);
  }

  if (!user.registrationExpiresAt || user.registrationExpiresAt.getTime() <= Date.now()) {
    throw createHttpError(410, ERROR_MESSAGES.REGISTRATION_EXPIRED);
  }

  if (!verifyRegistrationToken(registrationToken, user.registrationTokenHash)) {
    throw createHttpError(404, ERROR_MESSAGES.REGISTRATION_NOT_FOUND);
  }

  return user;
};

/**
 * Начинает регистрацию пользователя.
 *
 * В MongoDB сохраняется только SHA-256-хеш Registration Token.
 */
export const startRegistration = async ({ login, email, password }) => {
  const normalizedLogin = login.trim().toLowerCase();
  const normalizedEmail = email.trim().toLowerCase();

  const existingLogin = await User.exists({
    login: normalizedLogin,
  });

  if (existingLogin) {
    throw createHttpError(409, ERROR_MESSAGES.LOGIN_ALREADY_EXISTS);
  }

  const existingEmail = await User.exists({
    email: normalizedEmail,
  });

  if (existingEmail) {
    throw createHttpError(409, ERROR_MESSAGES.EMAIL_ALREADY_EXISTS);
  }

  const passwordHash = await hashPassword(password);
  const { token, tokenHash } = createRegistrationToken();

  const registrationExpiresAt = new Date(Date.now() + REGISTRATION_TTL_MS);

  try {
    const user = await User.create({
      login: normalizedLogin,
      email: normalizedEmail,
      passwordHash,
      role: 'USER',
      isInitialAdmin: false,
      status: 'PENDING_PIN',
      registrationTokenHash: tokenHash,
      registrationExpiresAt,
    });

    return {
      registration: {
        id: user.id,
        expiresAt: registrationExpiresAt,
      },
      registrationToken: token,
    };
  } catch (error) {
    if (isDuplicateFieldError(error, 'login')) {
      throw createHttpError(409, ERROR_MESSAGES.LOGIN_ALREADY_EXISTS);
    }

    if (isDuplicateFieldError(error, 'email')) {
      throw createHttpError(409, ERROR_MESSAGES.EMAIL_ALREADY_EXISTS);
    }

    throw error;
  }
};

/**
 * Устанавливает PIN незавершённой регистрации.
 *
 * pinHash — Argon2id-хеш PIN.
 * pinIndexHash — детерминированный HMAC-индекс PIN.
 *
 * Оба значения записываются атомарно в один документ User.
 * Уникальный индекс MongoDB обеспечивает глобальную уникальность
 * PIN, в том числе при параллельных запросах.
 */
export const setRegistrationPin = async ({ registrationId, registrationToken, pin }) => {
  const user = await findPendingRegistration({
    registrationId,
    registrationToken,
  });

  if (user.pinHash) {
    throw createHttpError(409, ERROR_MESSAGES.REGISTRATION_PIN_ALREADY_SET);
  }

  const pinHash = await hashPin(pin);
  const pinIndexHash = createPinIndex(pin);

  let result;

  try {
    result = await User.updateOne(
      {
        _id: user._id,
        status: 'PENDING_PIN',
        registrationTokenHash: user.registrationTokenHash,
        registrationExpiresAt: { $gt: new Date() },
        pinHash: { $exists: false },
        pinIndexHash: { $exists: false },
      },
      {
        $set: {
          pinHash,
          pinIndexHash,
        },
      },
    );
  } catch (error) {
    if (isDuplicateFieldError(error, 'pinIndexHash')) {
      throw createHttpError(409, ERROR_MESSAGES.PIN_ALREADY_ASSIGNED);
    }

    throw error;
  }

  if (result.modifiedCount !== 1) {
    const currentUser = await User.findOne({
      _id: user._id,
      status: 'PENDING_PIN',
    }).select('+pinHash');

    if (currentUser?.pinHash) {
      throw createHttpError(409, ERROR_MESSAGES.REGISTRATION_PIN_ALREADY_SET);
    }

    throw createHttpError(404, ERROR_MESSAGES.REGISTRATION_NOT_FOUND);
  }

  return {
    pinSet: true,
  };
};

/**
 * Завершает регистрацию, активирует User и создаёт Session.
 *
 * Первый успешно завершивший регистрацию пользователь получает ADMIN.
 * Все последующие пользователи получают USER.
 *
 * Активация пользователя и создание Session выполняются
 * в одной MongoDB-транзакции.
 *
 * Частичный уникальный индекс isInitialAdmin является последней
 * гарантией от назначения нескольких первоначальных администраторов.
 */
export const completeRegistration = async ({ registrationId, registrationToken, pin }) => {
  const user = await findPendingRegistration({
    registrationId,
    registrationToken,
  });

  if (!user.pinHash) {
    throw createHttpError(409, ERROR_MESSAGES.REGISTRATION_PIN_NOT_SET);
  }

  const isPinValid = await verifyPin(user.pinHash, pin);

  if (!isPinValid) {
    throw createHttpError(400, ERROR_MESSAGES.REGISTRATION_PIN_INVALID);
  }

  const mongoSession = await mongoose.startSession();

  try {
    /*
     * Первая попытка — назначить первоначального ADMIN.
     * Если параллельная транзакция уже заняла уникальный индекс,
     * повторяем операцию как обычный USER.
     */
    for (const allowInitialAdmin of [true, false]) {
      let result;

      try {
        await mongoSession.withTransaction(async () => {
          const now = new Date();

          const registration = await User.findOne({
            _id: user._id,
            status: 'PENDING_PIN',
            registrationTokenHash: user.registrationTokenHash,
            registrationExpiresAt: { $gt: now },
            pinHash: user.pinHash,
          }).session(mongoSession);

          if (!registration) {
            throw createHttpError(409, ERROR_MESSAGES.REGISTRATION_NOT_FOUND);
          }

          let isInitialAdmin = false;

          if (allowInitialAdmin) {
            const initialAdminExists = await User.exists({
              isInitialAdmin: true,
            }).session(mongoSession);

            isInitialAdmin = !initialAdminExists;
          }

          const activatedUser = await User.findOneAndUpdate(
            {
              _id: registration._id,
              status: 'PENDING_PIN',
              registrationTokenHash: user.registrationTokenHash,
              registrationExpiresAt: { $gt: now },
              pinHash: user.pinHash,
            },
            {
              $set: {
                status: 'ACTIVE',
                role: isInitialAdmin ? 'ADMIN' : 'USER',
                isInitialAdmin,
                pinConfirmedAt: now,
              },
              $unset: {
                registrationTokenHash: 1,
                registrationExpiresAt: 1,
              },
            },
            {
              returnDocument: 'after',
              runValidators: true,
              session: mongoSession,
            },
          );

          if (!activatedUser) {
            throw createHttpError(409, ERROR_MESSAGES.REGISTRATION_NOT_FOUND);
          }

          const sessionResult = await createSession(activatedUser._id, {
            mongoSession,
          });

          result = {
            token: sessionResult.token,
            user: toPublicUser(activatedUser),
          };
        });

        return result;
      } catch (error) {
        if (allowInitialAdmin && isDuplicateFieldError(error, 'isInitialAdmin')) {
          continue;
        }

        throw error;
      }
    }

    throw createHttpError(500, ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
  } finally {
    await mongoSession.endSession();
  }
};

/**
 * Выполняет вход пользователя по глобально уникальному PIN.
 *
 * Находит пользователя по HMAC-индексу PIN, проверяет Argon2id-хеш
 * и создаёт серверную Session с Bearer JWT.
 *
 * @param {{ pin: string }} params
 * @returns {Promise<{ token: string, user: object }>}
 */
export const loginWithPin = async ({ pin }) => {
  const pinIndexHash = createPinIndex(pin);

  const user = await User.findOne({
    pinIndexHash,
    status: 'ACTIVE',
  }).select('+pinHash');

  if (!user || !user.pinHash) {
    throw createHttpError(401, ERROR_MESSAGES.AUTH_REQUIRED);
  }

  const isPinValid = await verifyPin(user.pinHash, pin);

  if (!isPinValid) {
    throw createHttpError(401, ERROR_MESSAGES.AUTH_REQUIRED);
  }

  const sessionResult = await createSession(user._id);

  return {
    token: sessionResult.token,
    user: toPublicUser(user),
  };
};
