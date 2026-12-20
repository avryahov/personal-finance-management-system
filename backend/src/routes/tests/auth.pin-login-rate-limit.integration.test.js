import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { MongoDBContainer } from '@testcontainers/mongodb';
import mongoose from 'mongoose';

const TEST_DATABASE_NAME = 'pfms_pin_rate_limit_integration_test';

const TEST_ENV = {
  PORT: '3001',
  CLIENT_ORIGIN: 'http://localhost:3000',
  JWT_SECRET: 'test-jwt-secret-for-integration-tests-only',
  PIN_INDEX_SECRET: 'pfms-test-pin-index-secret-at-least-32-bytes',
};

const VALID_PIN = '1234';
const INVALID_PIN = '9999';

let mongoContainer;
let User;
let Session;
let PinLoginAttempt;
let recordFailedPinLogin;
let server;
let baseUrl;

const startRegistration = async ({ login, email, password = 'Strong#123' }) => {
  const response = await fetch(`${baseUrl}/api/v1/auth/registrations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      login,
      email,
      password,
    }),
  });

  return {
    response,
    body: await response.json(),
  };
};

const setRegistrationPin = async ({ registrationId, registrationToken, pin }) => {
  return fetch(`${baseUrl}/api/v1/auth/registrations/${registrationId}/pin`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'X-Registration-Token': registrationToken,
    },
    body: JSON.stringify({ pin }),
  });
};

const completeRegistration = async ({ registrationId, registrationToken, pin }) => {
  const response = await fetch(`${baseUrl}/api/v1/auth/registrations/${registrationId}/confirm`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Registration-Token': registrationToken,
    },
    body: JSON.stringify({ pin }),
  });

  return {
    response,
    body: await response.json(),
  };
};

const registerAndConfirm = async ({ login, email, pin = VALID_PIN }) => {
  const registration = await startRegistration({ login, email });

  expect(registration.response.status).toBe(201);

  const pinResponse = await setRegistrationPin({
    registrationId: registration.body.registration.id,
    registrationToken: registration.body.registrationToken,
    pin,
  });

  expect(pinResponse.status).toBe(200);

  return completeRegistration({
    registrationId: registration.body.registration.id,
    registrationToken: registration.body.registrationToken,
    pin,
  });
};

const loginWithPin = async (pin) => {
  const response = await fetch(`${baseUrl}/api/v1/auth/sessions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ pin }),
  });

  return {
    response,
    body: await response.json(),
  };
};

const createActiveUser = async (login, email) => {
  const result = await registerAndConfirm({
    login,
    email,
    pin: VALID_PIN,
  });

  expect(result.response.status).toBe(201);

  return result;
};

const getCurrentIpAttempt = async () => {
  const attempts = await PinLoginAttempt.find({}).lean();

  expect(attempts).toHaveLength(1);

  return attempts[0];
};

describe('PIN login rate limit integration', () => {
  beforeAll(async () => {
    Object.assign(process.env, TEST_ENV);

    mongoContainer = await new MongoDBContainer('mongo:7').start();

    process.env.MONGO_URI =
      `${mongoContainer.getConnectionString()}/${TEST_DATABASE_NAME}` + '?directConnection=true';

    const [
      { default: UserModel },
      { default: SessionModel },
      { default: PinLoginAttemptModel },
      { recordFailedPinLogin: recordFailedPinLoginService },
      { createApp },
    ] = await Promise.all([
      import('../../models/user.model.js'),
      import('../../models/session.model.js'),
      import('../../models/pin-login-attempt.model.js'),
      import('../../services/pin-login-rate-limit.service.js'),
      import('../../app/create-app.js'),
    ]);

    User = UserModel;
    Session = SessionModel;
    PinLoginAttempt = PinLoginAttemptModel;
    recordFailedPinLogin = recordFailedPinLoginService;

    await mongoose.connect(process.env.MONGO_URI, {
      directConnection: true,
    });

    await User.init();
    await Session.init();
    await PinLoginAttempt.init();

    const hello = await mongoose.connection.db.admin().command({
      hello: 1,
    });

    expect(hello.setName).toBe('rs0');
    expect(hello.isWritablePrimary).toBe(true);

    const app = createApp();

    server = app.listen(0);

    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.once('listening', resolve);
    });

    const address = server.address();

    baseUrl = `http://127.0.0.1:${address.port}`;
  }, 120_000);

  beforeEach(async () => {
    await Session.deleteMany({});
    await User.deleteMany({});
    await PinLoginAttempt.deleteMany({});
  });

  afterAll(async () => {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
            return;
          }

          resolve();
        });
      });
    }

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }

    if (mongoContainer) {
      await mongoContainer.stop();
    }
  }, 30_000);

  it('blocks an IP after three failed PIN attempts', async () => {
    await createActiveUser('rate_limit_user', 'rate-limit@example.com');

    const first = await loginWithPin(INVALID_PIN);
    const second = await loginWithPin(INVALID_PIN);
    const third = await loginWithPin(INVALID_PIN);

    expect(first.response.status).toBe(401);
    expect(second.response.status).toBe(401);
    expect(third.response.status).toBe(429);

    expect(first.body.error).toBe('Нужна авторизация');
    expect(second.body.error).toBe('Нужна авторизация');
    expect(third.body.error).toBe('Слишком много неудачных попыток. Повторите вход позже');

    expect(Number(third.response.headers.get('retry-after'))).toBeGreaterThan(0);

    const fourth = await loginWithPin(INVALID_PIN);

    expect(fourth.response.status).toBe(429);

    const attempt = await getCurrentIpAttempt();

    expect(attempt.failedAttempts).toBe(3);
    expect(attempt.lockedUntil).toBeInstanceOf(Date);
    expect(attempt.lockedUntil.getTime()).toBeGreaterThan(Date.now());
  });

  it('resets the failed attempts counter after successful login', async () => {
    await createActiveUser('reset_counter_user', 'reset-counter@example.com');

    const first = await loginWithPin(INVALID_PIN);
    const second = await loginWithPin(INVALID_PIN);

    expect(first.response.status).toBe(401);
    expect(second.response.status).toBe(401);

    const beforeSuccess = await getCurrentIpAttempt();

    expect(beforeSuccess.failedAttempts).toBe(2);

    const successfulLogin = await loginWithPin(VALID_PIN);

    expect(successfulLogin.response.status).toBe(200);
    expect(successfulLogin.body.token).toBeDefined();

    const afterSuccess = await getCurrentIpAttempt();

    expect(afterSuccess.failedAttempts).toBe(0);
    expect(afterSuccess.lockedUntil).toBeNull();

    const third = await loginWithPin(INVALID_PIN);
    const fourth = await loginWithPin(INVALID_PIN);
    const fifth = await loginWithPin(INVALID_PIN);

    expect(third.response.status).toBe(401);
    expect(fourth.response.status).toBe(401);
    expect(fifth.response.status).toBe(429);
  });

  it('does not count PIN validation errors as failed login attempts', async () => {
    await createActiveUser('validation_user', 'validation@example.com');

    const result = await loginWithPin('12');

    expect(result.response.status).toBe(400);
    expect(result.body.error).toBe('PIN должен содержать ровно 4 цифры');

    const attemptsCount = await PinLoginAttempt.countDocuments({});

    expect(attemptsCount).toBe(0);
  });

  it('resets an expired lock and allows a new sequence of attempts', async () => {
    await createActiveUser('expired_lock_user', 'expired-lock@example.com');

    const first = await loginWithPin(INVALID_PIN);
    const second = await loginWithPin(INVALID_PIN);

    expect(first.response.status).toBe(401);
    expect(second.response.status).toBe(401);

    const attempt = await getCurrentIpAttempt();

    const now = Date.now();

    await PinLoginAttempt.updateOne(
      { _id: attempt._id },
      {
        $set: {
          windowStartedAt: new Date(now - 16 * 60 * 1000),
          failedAttempts: 3,
          lockedUntil: new Date(now - 60 * 1000),
          expiresAt: new Date(now + 30 * 60 * 1000),
        },
      },
    );

    const afterExpiry = await loginWithPin(INVALID_PIN);

    expect(afterExpiry.response.status).toBe(401);

    const resetAttempt = await getCurrentIpAttempt();

    expect(resetAttempt.failedAttempts).toBe(1);
    expect(resetAttempt.lockedUntil).toBeNull();

    const nextAttempt = await loginWithPin(INVALID_PIN);
    const lockAttempt = await loginWithPin(INVALID_PIN);

    expect(nextAttempt.response.status).toBe(401);
    expect(lockAttempt.response.status).toBe(429);

    const finalAttempt = await getCurrentIpAttempt();

    expect(finalAttempt.failedAttempts).toBe(3);
    expect(finalAttempt.lockedUntil).toBeInstanceOf(Date);
    expect(finalAttempt.lockedUntil.getTime()).toBeGreaterThan(Date.now());
  });

  it('keeps rate limit counters independent for different IP addresses', async () => {
    const firstIp = '192.0.2.10';
    const secondIp = '192.0.2.20';

    const firstIpFirstAttempt = await recordFailedPinLogin(firstIp);
    const secondIpFirstAttempt = await recordFailedPinLogin(secondIp);
    const firstIpSecondAttempt = await recordFailedPinLogin(firstIp);

    expect(firstIpFirstAttempt.failedAttempts).toBe(1);
    expect(secondIpFirstAttempt.failedAttempts).toBe(1);
    expect(firstIpSecondAttempt.failedAttempts).toBe(2);

    const attempts = await PinLoginAttempt.find({}).lean();

    expect(attempts).toHaveLength(2);
    expect(attempts.map(({ failedAttempts }) => failedAttempts).sort()).toEqual([1, 2]);
  });

  it('does not extend an existing lock when another failed attempt is recorded', async () => {
    const ip = '192.0.2.30';

    await recordFailedPinLogin(ip);
    await recordFailedPinLogin(ip);

    const thirdAttempt = await recordFailedPinLogin(ip);

    expect(thirdAttempt.failedAttempts).toBe(3);
    expect(thirdAttempt.lockedUntil).toBeInstanceOf(Date);

    const originalLockedUntil = thirdAttempt.lockedUntil.getTime();

    const fourthAttempt = await recordFailedPinLogin(ip);

    expect(fourthAttempt.failedAttempts).toBe(4);
    expect(fourthAttempt.lockedUntil.getTime()).toBe(originalLockedUntil);
  });
});
