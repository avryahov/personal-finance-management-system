import { beforeEach, describe, expect, it, vi } from 'vitest';

const { readServerEnvMock } = vi.hoisted(() => ({
  readServerEnvMock: vi.fn(),
}));

vi.mock('../../config/env.js', () => ({
  readServerEnv: readServerEnvMock,
}));

import { signToken, verifyToken } from '../token.js';

describe('token', () => {
  beforeEach(() => {
    readServerEnvMock.mockReturnValue({
      jwtSecret: 'test-jwt-secret-with-sufficient-length',
    });
  });

  it('signs and verifies a JWT', () => {
    const payload = {
      userId: '507f1f77bcf86cd799439011',
      sessionId: '507f1f77bcf86cd799439012',
    };

    const token = signToken(payload);
    const decoded = verifyToken(token);

    expect(decoded.userId).toBe(payload.userId);
    expect(decoded.sessionId).toBe(payload.sessionId);
  });

  it('rejects a malformed JWT', () => {
    expect(() => verifyToken('invalid-token')).toThrow();
  });

  it('rejects a JWT signed with another secret', () => {
    const token = signToken({
      userId: '507f1f77bcf86cd799439011',
      sessionId: '507f1f77bcf86cd799439012',
    });

    readServerEnvMock.mockReturnValue({
      jwtSecret: 'another-test-secret-with-sufficient-length',
    });

    expect(() => verifyToken(token)).toThrow();
  });
});
