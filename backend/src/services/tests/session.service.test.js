import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import mongoose from 'mongoose';

const {
  sessionCreateMock,
  sessionFindOneMock,
  sessionUpdateOneMock,
  sessionDeleteOneMock,
  signTokenMock,
} = vi.hoisted(() => ({
  sessionCreateMock: vi.fn(),
  sessionFindOneMock: vi.fn(),
  sessionUpdateOneMock: vi.fn(),
  sessionDeleteOneMock: vi.fn(),
  signTokenMock: vi.fn(),
}));

vi.mock('../../models/session.model.js', () => ({
  default: {
    create: sessionCreateMock,
    findOne: sessionFindOneMock,
    updateOne: sessionUpdateOneMock,
    deleteOne: sessionDeleteOneMock,
  },
}));

vi.mock('../../utils/token.js', () => ({
  signToken: signTokenMock,
}));

import {
  createSession,
  findActiveSession,
  refreshSessionActivity,
  revokeSession,
} from '../session.service.js';

const USER_ID = '507f1f77bcf86cd799439011';
const SESSION_ID = '507f1f77bcf86cd799439012';
const JWT = 'test.jwt.token';

const hashToken = (token) => createHash('sha256').update(token).digest('hex');

describe('session.service', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    signTokenMock.mockReturnValue(JWT);

    sessionCreateMock.mockImplementation(async (data) => {
      if (Array.isArray(data)) {
        return data.map((item) => ({
          ...item,
          id: item._id.toString(),
        }));
      }

      return {
        ...data,
        id: data._id.toString(),
      };
    });
  });

  describe('createSession', () => {
    it('creates a session and stores only the JWT hash', async () => {
      const result = await createSession(USER_ID);

      expect(signTokenMock).toHaveBeenCalledWith({
        userId: USER_ID,
        sessionId: expect.any(String),
      });

      expect(result.token).toBe(JWT);

      const savedSession = sessionCreateMock.mock.calls[0][0];

      expect(savedSession.tokenHash).toBe(hashToken(JWT));
      expect(savedSession.tokenHash).not.toBe(JWT);
      expect(savedSession.userId).toBe(USER_ID);
      expect(savedSession.expiresAt).toBeInstanceOf(Date);
      expect(savedSession.absoluteExpiresAt).toBeInstanceOf(Date);
    });

    it('rejects an invalid user ID', async () => {
      await expect(createSession('invalid-id')).rejects.toThrow(TypeError);

      expect(sessionCreateMock).not.toHaveBeenCalled();
    });

    it('supports MongoDB transaction session', async () => {
      const mongoSession = { id: 'mongo-session' };

      await createSession(USER_ID, {
        mongoSession,
      });

      expect(sessionCreateMock).toHaveBeenCalledWith(
        [expect.objectContaining({ userId: USER_ID })],
        { session: mongoSession },
      );
    });
  });

  describe('findActiveSession', () => {
    it('returns a session when JWT hash matches', async () => {
      const document = {
        _id: new mongoose.Types.ObjectId(SESSION_ID),
        tokenHash: hashToken(JWT),
      };

      sessionFindOneMock.mockReturnValue({
        select: vi.fn().mockResolvedValue(document),
      });

      const result = await findActiveSession({
        sessionId: SESSION_ID,
        token: JWT,
      });

      expect(result).toBe(document);
      expect(sessionFindOneMock).toHaveBeenCalledWith({
        _id: SESSION_ID,
        expiresAt: { $gt: expect.any(Date) },
        absoluteExpiresAt: { $gt: expect.any(Date) },
      });
    });

    it('rejects a token with a different hash', async () => {
      sessionFindOneMock.mockReturnValue({
        select: vi.fn().mockResolvedValue({
          tokenHash: hashToken('another.jwt.token'),
        }),
      });

      const result = await findActiveSession({
        sessionId: SESSION_ID,
        token: JWT,
      });

      expect(result).toBeNull();
    });

    it('returns null when the session does not exist', async () => {
      sessionFindOneMock.mockReturnValue({
        select: vi.fn().mockResolvedValue(null),
      });

      const result = await findActiveSession({
        sessionId: SESSION_ID,
        token: JWT,
      });

      expect(result).toBeNull();
    });

    it('rejects an invalid session ID', async () => {
      const result = await findActiveSession({
        sessionId: 'invalid-id',
        token: JWT,
      });

      expect(result).toBeNull();
      expect(sessionFindOneMock).not.toHaveBeenCalled();
    });
  });

  describe('refreshSessionActivity', () => {
    it('updates activity for an active session', async () => {
      sessionUpdateOneMock.mockResolvedValue({
        matchedCount: 1,
      });

      const result = await refreshSessionActivity(SESSION_ID);

      expect(result).toBe(true);
      expect(sessionUpdateOneMock).toHaveBeenCalledWith(
        {
          _id: SESSION_ID,
          expiresAt: { $gt: expect.any(Date) },
          absoluteExpiresAt: { $gt: expect.any(Date) },
        },
        [
          {
            $set: {
              lastActivityAt: {
                $max: ['$lastActivityAt', expect.any(Date)],
              },
              expiresAt: {
                $min: [
                  {
                    $max: ['$expiresAt', expect.any(Date)],
                  },
                  '$absoluteExpiresAt',
                ],
              },
            },
          },
        ],
        {
          updatePipeline: true,
        },
      );
    });

    it('returns false when the session is no longer active', async () => {
      sessionUpdateOneMock.mockResolvedValue({
        matchedCount: 0,
      });

      const result = await refreshSessionActivity(SESSION_ID);

      expect(result).toBe(false);
    });

    it('rejects an invalid session ID', async () => {
      const result = await refreshSessionActivity('invalid-id');

      expect(result).toBe(false);
      expect(sessionUpdateOneMock).not.toHaveBeenCalled();
    });
  });

  describe('revokeSession', () => {
    it('deletes an existing session', async () => {
      sessionDeleteOneMock.mockResolvedValue({
        deletedCount: 1,
      });

      const result = await revokeSession(SESSION_ID);

      expect(result).toBe(true);
      expect(sessionDeleteOneMock).toHaveBeenCalledWith({
        _id: SESSION_ID,
      });
    });

    it('returns false when the session does not exist', async () => {
      sessionDeleteOneMock.mockResolvedValue({
        deletedCount: 0,
      });

      const result = await revokeSession(SESSION_ID);

      expect(result).toBe(false);
    });

    it('rejects an invalid session ID', async () => {
      const result = await revokeSession('invalid-id');

      expect(result).toBe(false);
      expect(sessionDeleteOneMock).not.toHaveBeenCalled();
    });
  });
});
