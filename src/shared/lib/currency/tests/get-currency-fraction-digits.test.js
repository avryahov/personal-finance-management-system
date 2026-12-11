import { describe, expect, it } from "vitest";

import { getCurrencyFractionDigits } from "../get-currency-fraction-digits.js";

describe("getCurrencyFractionDigits", () => {
  it("returns two fraction digits for USD", () => {
    expect(getCurrencyFractionDigits("USD")).toBe(2);
  });

  it("returns zero fraction digits for JPY", () => {
    expect(getCurrencyFractionDigits("JPY")).toBe(0);
  });

  it("returns three fraction digits for KWD", () => {
    expect(getCurrencyFractionDigits("KWD")).toBe(3);
  });

  it("accepts lowercase currency codes", () => {
    expect(getCurrencyFractionDigits("usd")).toBe(2);
  });

  it("rejects an empty currency code", () => {
    expect(() => getCurrencyFractionDigits("")).toThrow(TypeError);
  });

  it("rejects a malformed currency code", () => {
    expect(() => getCurrencyFractionDigits("US")).toThrow(RangeError);
  });
});
