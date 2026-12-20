import { beforeEach, describe, expect, it, vi } from 'vitest';

import { httpClient } from '../../http/http-client.js';

import {
  confirmRegistration,
  createRegistration,
  getCurrentSession,
  loginWithPin,
  setRegistrationPin,
} from '../auth-api.js';

vi.mock('../../http/http-client.js', () => ({
  httpClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
  },
}));

describe('auth API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a registration', async () => {
    const responseData = {
      registration: {
        id: 'registration-123',
        expiresAt: '2026-12-20T18:00:00.000Z',
      },
      registrationToken: 'registration-token',
    };

    httpClient.post.mockResolvedValue({ data: responseData });

    const payload = {
      login: 'alexander_01',
      email: 'alex@example.com',
      password: 'Password123',
    };

    const result = await createRegistration(payload);

    expect(httpClient.post).toHaveBeenCalledWith('/api/v1/auth/registrations', payload, {
      signal: undefined,
    });

    expect(result).toBe(responseData);
  });

  it('sets registration PIN and sends Registration Token in the header', async () => {
    const responseData = { success: true };

    httpClient.put.mockResolvedValue({ data: responseData });

    const result = await setRegistrationPin({
      registrationId: 'registration-123',
      pin: '0123',
      registrationToken: 'registration-token',
    });

    expect(httpClient.put).toHaveBeenCalledWith(
      '/api/v1/auth/registrations/registration-123/pin',
      { pin: '0123' },
      {
        signal: undefined,
        headers: {
          'X-Registration-Token': 'registration-token',
        },
      },
    );

    expect(result).toBe(responseData);
  });

  it('encodes registration ID in the PIN endpoint URL', async () => {
    httpClient.put.mockResolvedValue({ data: {} });

    await setRegistrationPin({
      registrationId: 'registration/id',
      pin: '0123',
      registrationToken: 'registration-token',
    });

    expect(httpClient.put).toHaveBeenCalledWith(
      '/api/v1/auth/registrations/registration%2Fid/pin',
      { pin: '0123' },
      expect.any(Object),
    );
  });

  it('confirms registration and sends Registration Token in the header', async () => {
    const responseData = {
      jwt: 'access-jwt',
      user: { id: 'user-123' },
    };

    httpClient.post.mockResolvedValue({ data: responseData });

    const result = await confirmRegistration({
      registrationId: 'registration-123',
      pin: '0123',
      registrationToken: 'registration-token',
    });

    expect(httpClient.post).toHaveBeenCalledWith(
      '/api/v1/auth/registrations/registration-123/confirm',
      { pin: '0123' },
      {
        signal: undefined,
        headers: {
          'X-Registration-Token': 'registration-token',
        },
      },
    );

    expect(result).toBe(responseData);
  });

  it('logs in using PIN', async () => {
    const responseData = {
      jwt: 'access-jwt',
      user: { id: 'user-123' },
    };

    httpClient.post.mockResolvedValue({ data: responseData });

    const result = await loginWithPin({ pin: '0123' });

    expect(httpClient.post).toHaveBeenCalledWith(
      '/api/v1/auth/sessions',
      { pin: '0123' },
      { signal: undefined },
    );

    expect(result).toBe(responseData);
  });

  it('gets current session using Bearer JWT', async () => {
    const responseData = {
      id: 'user-123',
      login: 'alexander_01',
    };

    httpClient.get.mockResolvedValue({ data: responseData });

    const result = await getCurrentSession('access-jwt');

    expect(httpClient.get).toHaveBeenCalledWith('/api/v1/auth/session', {
      signal: undefined,
      headers: {
        Authorization: 'Bearer access-jwt',
      },
    });

    expect(result).toBe(responseData);
  });

  it('does not send current-session request without Access JWT', async () => {
    await expect(getCurrentSession('')).rejects.toThrow(
      'Access JWT is required to get the current session.',
    );

    expect(httpClient.get).not.toHaveBeenCalled();
  });

  it('passes AbortSignal to HTTP requests', async () => {
    const controller = new AbortController();

    httpClient.post.mockResolvedValue({ data: {} });

    await createRegistration(
      {
        login: 'alexander_01',
        email: 'alex@example.com',
        password: 'Password123',
      },
      { signal: controller.signal },
    );

    expect(httpClient.post).toHaveBeenCalledWith(
      '/api/v1/auth/registrations',
      {
        login: 'alexander_01',
        email: 'alex@example.com',
        password: 'Password123',
      },
      { signal: controller.signal },
    );
  });
});
