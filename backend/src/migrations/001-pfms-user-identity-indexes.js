import User from '../models/user.model.js';
import { ensureIndex } from './helpers/index-migration.js';

export const id = '001-pfms-user-identity-indexes';

export const description = 'Create unique indexes for PFMS user login and email';

export const up = async () => {
  await ensureIndex(
    User,
    { login: 1 },
    {
      unique: true,
      name: 'user_login_unique',
    },
  );

  await ensureIndex(
    User,
    { email: 1 },
    {
      unique: true,
      name: 'user_email_unique',
    },
  );
};
