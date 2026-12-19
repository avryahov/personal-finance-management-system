import { describe, expect, it } from 'vitest';

import { createRegistrationToken, verifyRegistrationToken } from '../registration-token.js';

describe('registration-token', () => {
  it('creates a token and its SHA-256 hash', () => {
    const { token, tokenHash } = createRegistrationToken();

    expect(token).toHaveLength(43);
    expect(tokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(tokenHash).not.toBe(token);
  });

  it('creates different tokens on subsequent calls', () => {
    const first = createRegistrationToken();
    const second = createRegistrationToken();

    expect(first.token).not.toBe(second.token);
    expect(first.tokenHash).not.toBe(second.tokenHash);
  });

  it('verifies the correct registration token', () => {
    const { token, tokenHash } = createRegistrationToken();

    expect(verifyRegistrationToken(token, tokenHash)).toBe(true);
  });

  it('rejects an incorrect registration token', () => {
    const first = createRegistrationToken();
    const second = createRegistrationToken();

    expect(verifyRegistrationToken(first.token, second.tokenHash)).toBe(false);
  });

  it.each([
    [null, 'a'.repeat(64)],
    ['', 'a'.repeat(64)],
    ['short', 'a'.repeat(64)],
    ['a'.repeat(43), 'invalid-hash'],
    ['a'.repeat(43), null],
  ])('rejects invalid token data', (token, tokenHash) => {
    expect(verifyRegistrationToken(token, tokenHash)).toBe(false);
  });
});
