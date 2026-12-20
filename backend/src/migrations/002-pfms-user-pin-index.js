import User from '../models/user.model.js';
import { ensureIndex } from './helpers/index-migration.js';

export const id = '002-pfms-user-pin-index';

export const description = 'Create globally unique sparse HMAC PIN index';

export const up = async () => {
  await ensureIndex(
    User,
    { pinIndexHash: 1 },
    {
      unique: true,
      sparse: true,
      name: 'user_pin_index_hash_unique',
    },
  );
};
