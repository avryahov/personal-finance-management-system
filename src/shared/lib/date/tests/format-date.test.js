import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  setRegionalLocale,
  setTimeZone,
} from "../../../config/formatting-preferences.js";
import { formatDate } from "../format-date.js";

describe("formatDate", () => {
  beforeEach(() => {
    localStorage.clear();
    setRegionalLocale("en-US");
    setTimeZone("UTC");
  });

  afterEach(() => {
    localStorage.clear();
  });

  it("formats a calendar date", () => {
    expect(formatDate("2026-12-11")).toBe("Dec 11, 2026");
  });

  it("uses the selected regional locale", () => {
    setRegionalLocale("de-DE");

    expect(formatDate("2026-12-11")).toBe("11. Dez. 2026");
  });

  it("does not shift the calendar date when the selected time zone changes", () => {
    setTimeZone("Pacific/Honolulu");

    expect(formatDate("2026-12-11")).toBe("Dec 11, 2026");
  });

  it("supports custom Intl formatting options", () => {
    expect(formatDate("2026-12-11", { month: "long" })).toBe(
      "December 11, 2026",
    );
  });

  it("formats a leap-year date", () => {
    expect(formatDate("2024-02-29")).toBe("Feb 29, 2024");
  });

  it("rejects a date that does not use the ISO calendar format", () => {
    expect(() => formatDate("11.12.2026")).toThrow(TypeError);
  });

  it("rejects a date-time string", () => {
    expect(() => formatDate("2026-12-11T21:30:00Z")).toThrow(TypeError);
  });

  it("rejects a numeric input", () => {
    expect(() => formatDate(1797024600000)).toThrow(TypeError);
  });

  it("rejects an impossible calendar date", () => {
    expect(() => formatDate("2026-02-29")).toThrow(RangeError);
  });

  it("rejects an invalid month", () => {
    expect(() => formatDate("2026-13-11")).toThrow(RangeError);
  });

  it("rejects an invalid day", () => {
    expect(() => formatDate("2026-12-32")).toThrow(RangeError);
  });
});
