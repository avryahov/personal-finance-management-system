import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { setRegionalLocale } from "./../../../config/formatting-preferences.js";
import { formatNumber } from "./../format-number.js";

describe("formatNumber", () => {
  beforeEach(() => {
    localStorage.clear();
    setRegionalLocale("en-US");
  });

  afterEach(() => {
    localStorage.clear();
  });

  it("formats an integer with locale-specific grouping separators", () => {
    expect(formatNumber(1234567)).toBe("1,234,567");
  });

  it("formats a decimal number", () => {
    expect(formatNumber(1234.56)).toBe("1,234.56");
  });

  it("formats zero", () => {
    expect(formatNumber(0)).toBe("0");
  });

  it("formats negative numbers", () => {
    expect(formatNumber(-1234.56)).toBe("-1,234.56");
  });

  it("uses the configured regional locale", () => {
    setRegionalLocale("de-DE");

    expect(formatNumber(1234.56)).toBe("1.234,56");
  });

  it("applies minimum and maximum fraction digits", () => {
    expect(
      formatNumber(1234.5, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    ).toBe("1,234.50");
  });

  it("supports percent formatting options", () => {
    expect(
      formatNumber(0.125, {
        style: "percent",
        maximumFractionDigits: 1,
      }),
    ).toBe("12.5%");
  });

  it("supports compact notation", () => {
    expect(
      formatNumber(1234567, {
        notation: "compact",
        maximumFractionDigits: 1,
      }),
    ).toBe("1.2M");
  });

  it.each(["123", "", null, undefined, true, false, {}, []])(
    "throws TypeError for an invalid value: %s",
    (value) => {
      expect(() => formatNumber(value)).toThrow(TypeError);
    },
  );

  it.each([NaN, Infinity, -Infinity])(
    "throws RangeError for a non-finite value: %s",
    (value) => {
      expect(() => formatNumber(value)).toThrow(RangeError);
    },
  );

  it.each([null, "invalid", [], 123, true])(
    "throws TypeError for invalid formatting options: %s",
    (options) => {
      expect(() => formatNumber(123, options)).toThrow(TypeError);
    },
  );

  it("throws RangeError for invalid Intl formatting options", () => {
    expect(() =>
      formatNumber(123, {
        maximumFractionDigits: -1,
      }),
    ).toThrow(RangeError);
  });
});
