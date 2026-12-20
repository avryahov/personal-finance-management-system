import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../services/pin-login-rate-limit.service.js', () => ({
  getPinLoginRateLimit: vi.fn(),
}));

import { getPinLoginRateLimit } from '../../services/pin-login-rate-limit.service.js';
import { checkPinLoginRateLimit } from '../pin-login-rate-limit.js';

describe('PIN login rate limit middleware', () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    vi.clearAllMocks();

    req = {
      ip: '192.0.2.1',
    };

    res = {
      set: vi.fn(),
    };

    next = vi.fn();
  });

  it('passes the request when IP is not blocked', async () => {
    getPinLoginRateLimit.mockResolvedValue({
      lockedUntil: null,
    });

    await checkPinLoginRateLimit(req, res, next);

    expect(getPinLoginRateLimit).toHaveBeenCalledWith(req.ip);
    expect(next).toHaveBeenCalledOnce();
    expect(next).toHaveBeenCalledWith();
    expect(res.set).not.toHaveBeenCalled();
  });

  it('rejects the request when IP is blocked', async () => {
    getPinLoginRateLimit.mockResolvedValue({
      lockedUntil: new Date(Date.now() + 60_000),
    });

    await checkPinLoginRateLimit(req, res, next);

    expect(res.set).toHaveBeenCalledWith('Retry-After', expect.stringMatching(/^\d+$/));

    expect(next).toHaveBeenCalledOnce();

    const [error] = next.mock.calls[0];

    expect(error.statusCode).toBe(429);
    expect(error.message).toBe('Слишком много неудачных попыток. Повторите вход позже');
  });

  it('passes a storage error to the error handler', async () => {
    const storageError = new Error('MongoDB unavailable');

    getPinLoginRateLimit.mockRejectedValue(storageError);

    await checkPinLoginRateLimit(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(next).toHaveBeenCalledWith(storageError);
  });

  it('passes an error when client IP cannot be determined', async () => {
    req.ip = undefined;

    await checkPinLoginRateLimit(req, res, next);

    expect(getPinLoginRateLimit).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledOnce();

    const [error] = next.mock.calls[0];

    expect(error).toBeInstanceOf(Error);
    expect(error.message).toBe('Unable to determine client IP address');
  });
});
