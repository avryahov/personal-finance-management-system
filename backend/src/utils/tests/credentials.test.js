import { describe, expect, it } from 'vitest';

import { hashPassword, verifyPassword, hashPin, verifyPin } from '../credentials.js';

describe('credentials', () => {
  describe('password', () => {
    it('hashes a password and verifies the correct value', async () => {
      const password = 'StrongPassword123!';
      const passwordHash = await hashPassword(password);

      expect(passwordHash).not.toBe(password);
      expect(await verifyPassword(passwordHash, password)).toBe(true);
    });

    it('rejects an incorrect password', async () => {
      const passwordHash = await hashPassword('StrongPassword123!');

      expect(await verifyPassword(passwordHash, 'WrongPassword123!')).toBe(false);
    });

    it('rejects invalid password input', async () => {
      await expect(hashPassword('')).rejects.toThrow(TypeError);

      expect(await verifyPassword('invalid-hash', '')).toBe(false);
      expect(await verifyPassword(null, 'password')).toBe(false);
    });
  });

  describe('PIN', () => {
    it('hashes and verifies a four-digit PIN', async () => {
      const pinHash = await hashPin('1234');

      expect(pinHash).not.toBe('1234');
      expect(await verifyPin(pinHash, '1234')).toBe(true);
    });

    it('supports PIN 0000', async () => {
      const pinHash = await hashPin('0000');

      expect(await verifyPin(pinHash, '0000')).toBe(true);
      expect(await verifyPin(pinHash, '0001')).toBe(false);
    });

    it.each(['', '123', '12345', '12a4', '-123', ' 123', '１２３４'])(
      'rejects invalid PIN: %s',
      async (pin) => {
        await expect(hashPin(pin)).rejects.toThrow(TypeError);
      },
    );

    it('rejects invalid PIN values during verification', async () => {
      const pinHash = await hashPin('1234');

      expect(await verifyPin(pinHash, '123')).toBe(false);
      expect(await verifyPin(pinHash, '12a4')).toBe(false);
      expect(await verifyPin(null, '1234')).toBe(false);
    });
  });
});
