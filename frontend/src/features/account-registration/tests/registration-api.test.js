import { beforeEach, describe, expect, it, vi } from 'vitest';

import { confirmRegistration, createRegistration, setRegistrationPin } from '../../../shared/api';

import { registerAccount } from '../api/registration-api.js';

vi.mock('../../../shared/api', () => ({
  createRegistration: vi.fn(),
  setRegistrationPin: vi.fn(),
  confirmRegistration: vi.fn(),
}));

describe('registerAccount', () => {
  const payload = {
    login: 'alexander_01',
    email: 'alex@example.com',
    password: 'Password123',
    pin: '0123',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('executes registration requests in the required order', async () => {
    const registrationResponse = {
      registration: {
        id: 'registration-123',
        expiresAt: '2026-12-20T18:00:00.000Z',
      },
      registrationToken: 'registration-token',
    };

    const confirmationResponse = {
      jwt: 'access-jwt',
      user: {
        id: 'user-123',
        login: 'alexander_01',
      },
    };

    createRegistration.mockResolvedValue(registrationResponse);
    setRegistrationPin.mockResolvedValue({ success: true });
    confirmRegistration.mockResolvedValue(confirmationResponse);

    const result = await registerAccount(payload);

    expect(createRegistration).toHaveBeenCalledOnce();
    expect(createRegistration).toHaveBeenCalledWith({
      login: payload.login,
      email: payload.email,
      password: payload.password,
    });

    expect(setRegistrationPin).toHaveBeenCalledOnce();
    expect(setRegistrationPin).toHaveBeenCalledWith({
      registrationId: 'registration-123',
      pin: payload.pin,
      registrationToken: 'registration-token',
    });

    expect(confirmRegistration).toHaveBeenCalledOnce();
    expect(confirmRegistration).toHaveBeenCalledWith({
      registrationId: 'registration-123',
      pin: payload.pin,
      registrationToken: 'registration-token',
    });

    expect(result).toBe(confirmationResponse);
  });

  it('does not continue when registration response has no ID', async () => {
    createRegistration.mockResolvedValue({
      registration: {},
      registrationToken: 'registration-token',
    });

    await expect(registerAccount(payload)).rejects.toThrow(
      'Invalid registration response from API.',
    );

    expect(setRegistrationPin).not.toHaveBeenCalled();
    expect(confirmRegistration).not.toHaveBeenCalled();
  });

  it('does not continue when registration response has no token', async () => {
    createRegistration.mockResolvedValue({
      registration: {
        id: 'registration-123',
      },
    });

    await expect(registerAccount(payload)).rejects.toThrow(
      'Invalid registration response from API.',
    );

    expect(setRegistrationPin).not.toHaveBeenCalled();
    expect(confirmRegistration).not.toHaveBeenCalled();
  });

  it('does not confirm registration when setting PIN fails', async () => {
    createRegistration.mockResolvedValue({
      registration: {
        id: 'registration-123',
      },
      registrationToken: 'registration-token',
    });

    setRegistrationPin.mockRejectedValue(new Error('PIN setup failed'));

    await expect(registerAccount(payload)).rejects.toThrow('PIN setup failed');

    expect(confirmRegistration).not.toHaveBeenCalled();
  });

  it('does not confirm registration when PIN setup request fails', async () => {
    createRegistration.mockResolvedValue({
      registration: {
        id: 'registration-123',
      },
      registrationToken: 'registration-token',
    });

    setRegistrationPin.mockRejectedValue(new Error('Network error'));

    await expect(registerAccount(payload)).rejects.toThrow('Network error');

    expect(confirmRegistration).not.toHaveBeenCalled();
  });
});
