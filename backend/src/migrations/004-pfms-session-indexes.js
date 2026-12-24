import Session from '../models/session.model.js';
import { ensureIndex } from './helpers/index-migration.js';

export const id = '004-pfms-session-indexes';

export const description = 'Create indexes for MongoDB authentication sessions';

export const up = async () => {
  await ensureIndex(
    Session,
    { tokenHash: 1 },
    {
      unique: true,
      name: 'session_token_hash_unique',
    },
  );

  await ensureIndex(
    Session,
    { expiresAt: 1 },
    {
      expireAfterSeconds: 0,
      name: 'session_ttl',
    },
  );

  await ensureIndex(
    Session,
    {
      userId: 1,
      expiresAt: 1,
    },
    {
      name: 'session_user_expiry',
    },
  );
};
