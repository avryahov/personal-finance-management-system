import PinLoginAttempt from '../models/pin-login-attempt.model.js';
import { ensureIndex } from './helpers/index-migration.js';

export const id = '005-pfms-pin-login-attempt-indexes';

export const description = 'Create indexes for PIN login rate limiting';

export const up = async () => {
  await ensureIndex(
    PinLoginAttempt,
    { ipHash: 1 },
    {
      unique: true,
      name: 'pin_login_attempt_ip_unique',
    },
  );

  await ensureIndex(
    PinLoginAttempt,
    { expiresAt: 1 },
    {
      expireAfterSeconds: 0,
      name: 'pin_login_attempt_ttl',
    },
  );
};
