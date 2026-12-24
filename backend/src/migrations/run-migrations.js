import mongoose from 'mongoose';

import { readDatabaseEnv } from '../config/env.js';

const run = async () => {
  mongoose.set('autoIndex', false);

  const env = readDatabaseEnv();

  try {
    await mongoose.connect(env.mongoUri);

    const { runMigrations } = await import('./runner.js');

    const result = await runMigrations();

    console.log(JSON.stringify(result, null, 2));
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

run().catch((error) => {
  console.error('Failed to run PFMS migrations', error);

  process.exitCode = 1;
});
