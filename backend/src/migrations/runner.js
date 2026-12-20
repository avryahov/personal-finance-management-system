import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';

import User from '../models/user.model.js';
import Session from '../models/session.model.js';
import PinLoginAttempt from '../models/pin-login-attempt.model.js';

mongoose.set('autoIndex', false);

const LOCK_ID = 'pfms-schema-migrations';

const LOCK_LEASE_MS = 5 * 60 * 1000;
const LOCK_HEARTBEAT_MS = 60 * 1000;

const MIGRATION_COLLECTION = 'schema_migrations';
const LOCK_COLLECTION = 'schema_migration_locks';

const loadMigrations = async () => {
  const migrationModules = await Promise.all([
    import('./001-pfms-user-identity-indexes.js'),
    import('./002-pfms-user-pin-index.js'),
    import('./003-pfms-user-registration-indexes.js'),
    import('./004-pfms-session-indexes.js'),
    import('./005-pfms-pin-login-attempt-indexes.js'),
    import('./006-pfms-verify-auth-indexes.js'),
  ]);

  const migrations = migrationModules.map((module) => module.default ?? module);

  for (const migration of migrations) {
    if (
      typeof migration.id !== 'string' ||
      typeof migration.description !== 'string' ||
      typeof migration.up !== 'function'
    ) {
      throw new Error('Invalid migration definition');
    }
  }

  const ids = migrations.map((migration) => migration.id);

  if (new Set(ids).size !== ids.length) {
    throw new Error('Duplicate migration IDs detected');
  }

  return migrations;
};

const getCollections = () => {
  const database = mongoose.connection.db;

  if (!database) {
    throw new Error('MongoDB connection is not ready');
  }

  return {
    migrations: database.collection(MIGRATION_COLLECTION),
    locks: database.collection(LOCK_COLLECTION),
  };
};

const ensureMigrationInfrastructure = async (collections) => {
  const indexes = await collections.migrations.listIndexes().toArray();

  const migrationKeyIndex = indexes.find(
    (index) => index.key?.key === 1 && Object.keys(index.key).length === 1,
  );

  if (migrationKeyIndex) {
    if (migrationKeyIndex.unique !== true) {
      throw new Error('Migration infrastructure index must be unique: schema_migrations.key');
    }

    return;
  }

  await collections.migrations.createIndex(
    { key: 1 },
    {
      unique: true,
      name: 'schema_migration_key_unique',
    },
  );
};

const acquireLock = async (locks, ownerId) => {
  const now = new Date();
  const leaseUntil = new Date(now.getTime() + LOCK_LEASE_MS);

  try {
    await locks.updateOne(
      {
        _id: LOCK_ID,
        $or: [{ leaseUntil: { $lte: now } }, { ownerId }],
      },
      {
        $set: {
          ownerId,
          leaseUntil,
          heartbeatAt: now,
        },
        $setOnInsert: {
          acquiredAt: now,
        },
      },
      {
        upsert: true,
      },
    );
  } catch (error) {
    if (error?.code === 11000) {
      throw new Error('Another migration process currently holds the lock');
    }

    throw error;
  }

  const lock = await locks.findOne({
    _id: LOCK_ID,
    ownerId,
    leaseUntil: { $gt: new Date() },
  });

  if (!lock) {
    throw new Error('Failed to acquire migration lock');
  }
};

const createHeartbeat = (locks, ownerId) => {
  let timer = null;
  let heartbeatTask = null;
  let lockLostError = null;

  const renew = async () => {
    const now = new Date();
    const leaseUntil = new Date(now.getTime() + LOCK_LEASE_MS);

    const result = await locks.updateOne(
      {
        _id: LOCK_ID,
        ownerId,
        leaseUntil: { $gt: now },
      },
      {
        $set: {
          leaseUntil,
          heartbeatAt: now,
        },
      },
    );

    if (result.matchedCount !== 1) {
      throw new Error('Migration lock has been lost');
    }
  };

  const start = () => {
    timer = setInterval(() => {
      if (heartbeatTask || lockLostError) {
        return;
      }

      heartbeatTask = renew()
        .catch((error) => {
          lockLostError = error;
        })
        .finally(() => {
          heartbeatTask = null;
        });
    }, LOCK_HEARTBEAT_MS);

    timer.unref?.();
  };

  const assertLock = async () => {
    if (lockLostError) {
      throw lockLostError;
    }

    const currentLock = await locks.findOne({
      _id: LOCK_ID,
      ownerId,
      leaseUntil: { $gt: new Date() },
    });

    if (!currentLock) {
      throw new Error('Migration lock has been lost');
    }

    if (lockLostError) {
      throw lockLostError;
    }
  };

  const stop = async () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }

    if (heartbeatTask) {
      await heartbeatTask;
    }
  };

  return {
    start,
    stop,
    assertLock,
  };
};

const releaseLock = async (locks, ownerId) => {
  await locks.deleteOne({
    _id: LOCK_ID,
    ownerId,
  });
};

const markMigrationStarted = async (migrations, migration, order) => {
  const now = new Date();

  await migrations.updateOne(
    {
      key: migration.id,
    },
    {
      $set: {
        description: migration.description,
        order,
        status: 'RUNNING',
        startedAt: now,
        lastAttemptAt: now,
        lastError: null,
      },
      $setOnInsert: {
        key: migration.id,
        firstStartedAt: now,
      },
      $inc: {
        attempts: 1,
      },
    },
    {
      upsert: true,
    },
  );
};

const markMigrationCompleted = async (migrations, migration) => {
  const now = new Date();

  const result = await migrations.updateOne(
    {
      key: migration.id,
    },
    {
      $set: {
        description: migration.description,
        status: 'COMPLETED',
        completedAt: now,
        lastCompletedAt: now,
        lastError: null,
      },
    },
  );

  if (result.matchedCount !== 1) {
    throw new Error(`Migration state not found: ${migration.id}`);
  }
};

const markMigrationFailed = async (migrations, migration, error) => {
  const safeError = {
    name: error?.name ?? 'Error',
    code: error?.code ?? null,
  };

  await migrations.updateOne(
    {
      key: migration.id,
    },
    {
      $set: {
        status: 'FAILED',
        failedAt: new Date(),
        lastError: safeError,
      },
    },
  );
};

const getDatabaseSummary = async () => ({
  users: await User.countDocuments(),
  sessions: await Session.countDocuments(),
  pinLoginAttempts: await PinLoginAttempt.countDocuments(),
});

export const runMigrations = async () => {
  if (mongoose.connection.readyState !== 1) {
    throw new Error('MongoDB connection is not established');
  }

  const collections = getCollections();

  await ensureMigrationInfrastructure(collections);

  const migrations = await loadMigrations();

  const ownerId = randomUUID();

  await acquireLock(collections.locks, ownerId);

  const heartbeat = createHeartbeat(collections.locks, ownerId);

  const applied = [];
  const skipped = [];

  heartbeat.start();

  try {
    for (const [index, migration] of migrations.entries()) {
      await heartbeat.assertLock();

      const existingState = await collections.migrations.findOne({
        key: migration.id,
      });

      if (existingState?.status === 'COMPLETED') {
        skipped.push(migration.id);
        continue;
      }

      await markMigrationStarted(collections.migrations, migration, index + 1);

      try {
        await heartbeat.assertLock();

        await migration.up();

        await heartbeat.assertLock();

        await markMigrationCompleted(collections.migrations, migration);

        applied.push(migration.id);
      } catch (error) {
        try {
          await heartbeat.assertLock();

          await markMigrationFailed(collections.migrations, migration, error);
        } catch {
          // Migration state is not updated after losing the lock.
        }

        throw error;
      }
    }

    await heartbeat.assertLock();

    const summary = await getDatabaseSummary();

    await heartbeat.assertLock();

    return {
      applied,
      skipped,
      summary,
    };
  } finally {
    await heartbeat.stop();

    await releaseLock(collections.locks, ownerId);
  }
};
