import { describe, expect, it } from 'vitest';

import { validateRequired } from '../validate-required.js';

describe('validateRequired', () => {
  describe('nullish values', () => {
    it('returns false for null', () => {
      expect(validateRequired(null)).toBe(false);
    });

    it('returns false for undefined', () => {
      expect(validateRequired(undefined)).toBe(false);
    });
  });

  describe('strings', () => {
    it('returns false for an empty string', () => {
      expect(validateRequired('')).toBe(false);
    });

    it('returns false for a string containing spaces', () => {
      expect(validateRequired('   ')).toBe(false);
    });

    it('returns false for a string containing tabs and line breaks', () => {
      expect(validateRequired('\t\n\r')).toBe(false);
    });

    it('returns true for a non-empty string', () => {
      expect(validateRequired('value')).toBe(true);
    });

    it('returns true for a string with surrounding whitespace', () => {
      expect(validateRequired('  value  ')).toBe(true);
    });

    it('does not modify the original string', () => {
      const value = '  value  ';

      validateRequired(value);

      expect(value).toBe('  value  ');
    });
  });

  describe('arrays', () => {
    it('returns false for an empty array', () => {
      expect(validateRequired([])).toBe(false);
    });

    it('returns true for an array containing one item', () => {
      expect(validateRequired(['value'])).toBe(true);
    });

    it('returns true for an array containing null', () => {
      expect(validateRequired([null])).toBe(true);
    });

    it('returns true for an array containing undefined', () => {
      expect(validateRequired([undefined])).toBe(true);
    });

    it('returns true for an array containing false', () => {
      expect(validateRequired([false])).toBe(true);
    });
  });

  describe('primitive values', () => {
    it('returns true for zero', () => {
      expect(validateRequired(0)).toBe(true);
    });

    it('returns true for a negative number', () => {
      expect(validateRequired(-1)).toBe(true);
    });

    it('returns true for false', () => {
      expect(validateRequired(false)).toBe(true);
    });

    it('returns true for true', () => {
      expect(validateRequired(true)).toBe(true);
    });

    it('returns true for a non-zero number', () => {
      expect(validateRequired(42)).toBe(true);
    });

    it('returns true for a BigInt value', () => {
      expect(validateRequired(0n)).toBe(true);
    });

    it('returns true for a Symbol value', () => {
      expect(validateRequired(Symbol('value'))).toBe(true);
    });
  });

  describe('objects and other values', () => {
    it('returns true for an empty object', () => {
      expect(validateRequired({})).toBe(true);
    });

    it('returns true for a Date object', () => {
      expect(validateRequired(new Date())).toBe(true);
    });

    it('returns true for a function', () => {
      expect(validateRequired(() => {})).toBe(true);
    });
  });
});
