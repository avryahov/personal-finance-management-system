import User from '../models/user.model.js';
import { ensureIndex } from './helpers/index-migration.js';

export const id = '003-pfms-user-registration-indexes';

export const description = 'Create indexes for initial administrator and pending registrations';

export const up = async () => {
  await ensureIndex(
    User,
    { isInitialAdmin: 1 },
    {
      unique: true,
      partialFilterExpression: {
        isInitialAdmin: true,
      },
      name: 'user_initial_admin_unique',
    },
  );

  await ensureIndex(
    User,
    {
      status: 1,
      registrationExpiresAt: 1,
    },
    {
      name: 'user_pending_registration_expiry',
    },
  );
};
