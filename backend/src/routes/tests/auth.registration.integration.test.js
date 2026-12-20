import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { MongoDBContainer } from '@testcontainers/mongodb';
import mongoose from 'mongoose';

const TEST_DATABASE_NAME = 'pfms_integration_test';

const TEST_ENV = {
  PORT: '3001',
  CLIENT_ORIGIN: 'http://localhost:3000',
  JWT_SECRET: 'test-jwt-secret-for-integration-tests-only',
  PIN_INDEX_SECRET: 'pfms-test-pin-index-secret-at-least-32-bytes',
};

let mongoContainer;
let User;
let Session;
let revokeSession;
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

const registerAndConfirm = async ({ login, email, pin = '0000' }) => {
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

describe('Auth registration integration', () => {
  beforeAll(async () => {
    Object.assign(process.env, TEST_ENV);

    mongoContainer = await new MongoDBContainer('mongo:7').start();

    process.env.MONGO_URI =
      `${mongoContainer.getConnectionString()}/${TEST_DATABASE_NAME}` + '?directConnection=true';

    const [
      { default: UserModel },
      { default: SessionModel },
      { createApp },
      { revokeSession: revokeSessionService },
    ] = await Promise.all([
      import('../../models/user.model.js'),
      import('../../models/session.model.js'),
      import('../../app/create-app.js'),
      import('../../services/session.service.js'),
    ]);

    User = UserModel;
    Session = SessionModel;
    revokeSession = revokeSessionService;

    await mongoose.connect(process.env.MONGO_URI, {
      directConnection: true,
    });

    await User.init();
    await Session.init();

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

  it('creates a pending registration and stores only credential hashes', async () => {
    const { response, body } = await startRegistration({
      login: 'integration_user',
      email: 'integration@example.com',
    });

    expect(response.status).toBe(201);

    expect(body.registration.id).toBeDefined();
    expect(body.registrationToken).toMatch(/^[A-Za-z0-9_-]{43}$/);

    const user = await User.findById(body.registration.id).select(
      '+passwordHash +registrationTokenHash +pinHash +pinIndexHash',
    );

    expect(user).not.toBeNull();

    expect(user.login).toBe('integration_user');
    expect(user.email).toBe('integration@example.com');
    expect(user.status).toBe('PENDING_PIN');

    expect(user.passwordHash).not.toBe('Strong#123');
    expect(user.registrationTokenHash).not.toBe(body.registrationToken);

    expect(user.registrationTokenHash).toMatch(/^[a-f0-9]{64}$/);

    expect(user.pinHash).toBeUndefined();
    expect(user.pinIndexHash).toBeUndefined();
  });

  it('rejects registration with an already existing login', async () => {
    const first = await startRegistration({
      login: 'duplicate_login',
      email: 'first@example.com',
    });

    expect(first.response.status).toBe(201);

    const second = await startRegistration({
      login: 'duplicate_login',
      email: 'second@example.com',
    });

    expect(second.response.status).toBe(409);

    const usersCount = await User.countDocuments({
      login: 'duplicate_login',
    });

    expect(usersCount).toBe(1);
  });

  it('allows only one user to claim a globally unique PIN', async () => {
    const first = await startRegistration({
      login: 'first_user',
      email: 'first-pin@example.com',
    });

    const second = await startRegistration({
      login: 'second_user',
      email: 'second-pin@example.com',
    });

    expect(first.response.status).toBe(201);
    expect(second.response.status).toBe(201);

    const firstPinResponse = await setRegistrationPin({
      registrationId: first.body.registration.id,
      registrationToken: first.body.registrationToken,
      pin: '0000',
    });

    expect(firstPinResponse.status).toBe(200);

    const secondPinResponse = await setRegistrationPin({
      registrationId: second.body.registration.id,
      registrationToken: second.body.registrationToken,
      pin: '0000',
    });

    expect(secondPinResponse.status).toBe(409);

    const firstUser = await User.findById(first.body.registration.id).select(
      '+pinHash +pinIndexHash',
    );

    const secondUser = await User.findById(second.body.registration.id).select(
      '+pinHash +pinIndexHash',
    );

    expect(firstUser.pinHash).toBeDefined();
    expect(firstUser.pinIndexHash).toBeDefined();

    expect(secondUser.pinHash).toBeUndefined();
    expect(secondUser.pinIndexHash).toBeUndefined();
  });

  it('completes registration in a transaction and creates an authenticated session', async () => {
    const { response, body } = await registerAndConfirm({
      login: 'transaction_user',
      email: 'transaction@example.com',
    });

    expect(response.status).toBe(201);

    expect(body.token).toBeDefined();
    expect(body.user.login).toBe('transaction_user');
    expect(body.user.role).toBe('ADMIN');

    const user = await User.findOne({
      login: 'transaction_user',
    });

    expect(user).not.toBeNull();
    expect(user.status).toBe('ACTIVE');
    expect(user.pinConfirmedAt).toBeInstanceOf(Date);

    const session = await Session.findOne({
      userId: user._id,
    }).select('+tokenHash');

    expect(session).not.toBeNull();
    expect(session.tokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(session.tokenHash).not.toBe(body.token);

    const authResponse = await fetch(`${baseUrl}/api/v1/auth/session`, {
      headers: {
        Authorization: `Bearer ${body.token}`,
      },
    });

    const authBody = await authResponse.json();

    expect(authResponse.status).toBe(200);
    expect(authBody.user.login).toBe('transaction_user');
  });

  it('does not refresh session activity on an authenticated request', async () => {
    const { response, body } = await registerAndConfirm({
      login: 'activity_user',
      email: 'activity@example.com',
    });

    expect(response.status).toBe(201);

    const user = await User.findOne({
      login: 'activity_user',
    });

    const session = await Session.findOne({
      userId: user._id,
    });

    expect(session).not.toBeNull();

    const oldActivityAt = new Date(Date.now() - 60_000);
    const oldExpiresAt = new Date(Date.now() + 60_000);

    await Session.updateOne(
      { _id: session._id },
      {
        $set: {
          lastActivityAt: oldActivityAt,
          expiresAt: oldExpiresAt,
        },
      },
    );

    const authResponse = await fetch(`${baseUrl}/api/v1/auth/session`, {
      headers: {
        Authorization: `Bearer ${body.token}`,
      },
    });

    expect(authResponse.status).toBe(200);

    const unchangedSession = await Session.findById(session._id);

    expect(unchangedSession.lastActivityAt.getTime()).toBe(oldActivityAt.getTime());

    expect(unchangedSession.expiresAt.getTime()).toBe(oldExpiresAt.getTime());
  });

  it('rejects an authenticated request after session revocation', async () => {
    const { response, body } = await registerAndConfirm({
      login: 'revoked_user',
      email: 'revoked@example.com',
    });

    expect(response.status).toBe(201);

    const user = await User.findOne({
      login: 'revoked_user',
    });

    const session = await Session.findOne({
      userId: user._id,
    });

    expect(session).not.toBeNull();

    const revoked = await revokeSession(session._id.toString());

    expect(revoked).toBe(true);

    const authResponse = await fetch(`${baseUrl}/api/v1/auth/session`, {
      headers: {
        Authorization: `Bearer ${body.token}`,
      },
    });

    expect(authResponse.status).toBe(401);

    const remainingSession = await Session.findById(session._id);

    expect(remainingSession).toBeNull();
  });
});
