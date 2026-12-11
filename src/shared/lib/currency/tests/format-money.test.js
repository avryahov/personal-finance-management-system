import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { setRegionalLocale } from "../../../config/formatting-preferences.js";
import { formatMoney } from "../format-money.js";

const REGIONAL_LOCALE_KEY = "pfms.regionalLocale";

describe("formatMoney", () => {
  beforeEach(() => {
    localStorage.clear();
    setRegionalLocale("en-US");
  });

  afterEach(() => {
    localStorage.clear();
  });

  it("formats a positive amount", () => {
    expect(formatMoney("12345", "USD")).toBe("$123.45");
  });

  it("formats a negative amount", () => {
    expect(formatMoney("-12345", "USD")).toBe("-$123.45");
  });

  it("preserves a negative sign for an amount smaller than one major unit", () => {
    expect(formatMoney("-1", "USD")).toBe("-$0.01");
  });

  it("formats currencies without fraction digits", () => {
    expect(formatMoney("123", "JPY")).toBe("¥123");
  });

  it("formats currencies with three fraction digits", () => {
    expect(formatMoney("12345", "KWD")).toBe("KWD 12.345");
  });

  it("preserves precision for very large amounts", () => {
    expect(formatMoney("123456789012345678901", "USD")).toBe(
      "$1,234,567,890,123,456,789.01",
    );
  });

  it("uses the selected regional locale independently of UI language", () => {
    setRegionalLocale("de-DE");

    expect(formatMoney("12345", "EUR")).toBe("123,45 €");
  });

  it("rejects a numeric amount instead of converting it to Number", () => {
    expect(() => formatMoney(12345, "USD")).toThrow(TypeError);
  });

  it("rejects a decimal amount string", () => {
    expect(() => formatMoney("123.45", "USD")).toThrow(TypeError);
  });

  it("rejects an invalid currency code", () => {
    expect(() => formatMoney("12345", "US")).toThrow(RangeError);
  });

  it("rejects an empty currency code", () => {
    expect(() => formatMoney("12345", "")).toThrow(TypeError);
  });
});
