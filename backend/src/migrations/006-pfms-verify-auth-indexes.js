import User from '../models/user.model.js';
import Session from '../models/session.model.js';
import PinLoginAttempt from '../models/pin-login-attempt.model.js';

import { assertIndex } from './helpers/index-migration.js';

export const id = '006-pfms-verify-auth-indexes';

export const description = 'Verify all required PFMS authentication indexes';

export const up = async () => {
  const checks = [
    [
      User,
      { login: 1 },
      {
        unique: true,
      },
    ],
    [
      User,
      { email: 1 },
      {
        unique: true,
      },
    ],
    [
      User,
      { pinIndexHash: 1 },
      {
        unique: true,
        sparse: true,
      },
    ],
    [
      User,
      { isInitialAdmin: 1 },
      {
        unique: true,
        partialFilterExpression: {
          isInitialAdmin: true,
        },
      },
    ],
    [
      User,
      {
        status: 1,
        registrationExpiresAt: 1,
      },
      {},
    ],
    [
      Session,
      { tokenHash: 1 },
      {
        unique: true,
      },
    ],
    [
      Session,
      { expiresAt: 1 },
      {
        expireAfterSeconds: 0,
      },
    ],
    [
      Session,
      {
        userId: 1,
        expiresAt: 1,
      },
      {},
    ],
    [
      PinLoginAttempt,
      { ipHash: 1 },
      {
        unique: true,
      },
    ],
    [
      PinLoginAttempt,
      { expiresAt: 1 },
      {
        expireAfterSeconds: 0,
      },
    ],
  ];

  for (const [model, keys, options] of checks) {
    await assertIndex(model, keys, options);
  }
};
